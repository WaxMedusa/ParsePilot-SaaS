import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rate-limit';
import { ApiError } from '@/lib/http/errors';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    // Rate limit per IP
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    const { allowed, remaining, reset } = await rateLimit(`waitlist:${ip}`, 5, 60 * 60 * 1000); // 5 per hour
    if (!allowed) {
      return NextResponse.json(
        { ok: false, message: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil((reset - Date.now()) / 1000)) } },
      );
    }

    const body = await request.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const planCode = typeof body?.planCode === 'string' ? body.planCode : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, message: 'A valid email address is required' }, { status: 400 });
    }

    const validPlans = ['starter', 'growth', 'enterprise'];
    if (!validPlans.includes(planCode)) {
      return NextResponse.json({ ok: false, message: 'Invalid plan' }, { status: 400 });
    }

    // Upsert waitlist entry
    await prisma.waitlistEntry.upsert({
      where: { email_planCode: { email, planCode } },
      create: { email, planCode, source: 'pricing_teaser' },
      update: { updatedAt: new Date(), source: 'pricing_teaser' },
    });

    logger.info('waitlist_entry_created', { email, planCode, ip });

    return NextResponse.json({
      ok: true,
      message: `You're on the waitlist for ${planCode}! We'll email you when paid plans open.`,
    });
  } catch (error) {
    logger.error('waitlist_error', { message: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, message: 'Something went wrong' }, { status: 500 });
  }
}