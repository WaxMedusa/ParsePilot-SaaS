import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import styles from './page.module.css';

interface ChangelogEntry {
  version: string;
  date: string;
  sections: Record<string, string[]>;
}

function parseChangelog(content: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  const versionRegex = /^##\s+\[(.+?)\]\s*-\s*(.+)$/gm;
  let match;

  const matches: Array<{ version: string; date: string; start: number; end: number }> = [];

  while ((match = versionRegex.exec(content)) !== null) {
    matches.push({
      version: match[1],
      date: match[2],
      start: match.index,
      end: versionRegex.lastIndex,
    });
  }

  for (let i = 0; i < matches.length; i++) {
    const current = matches[i];
    const nextStart = matches[i + 1]?.start ?? content.length;
    const sectionContent = content.slice(current.end, nextStart);

    const sections: Record<string, string[]> = {};
    const sectionRegex = /^###\s+(.+)$/gm;
    let sectionMatch;

    const sectionMatches: Array<{ title: string; start: number; end: number }> = [];

    while ((sectionMatch = sectionRegex.exec(sectionContent)) !== null) {
      sectionMatches.push({
        title: sectionMatch[1].trim(),
        start: sectionMatch.index,
        end: sectionRegex.lastIndex,
      });
    }

    for (let j = 0; j < sectionMatches.length; j++) {
      const sec = sectionMatches[j];
      const nextSecStart = sectionMatches[j + 1]?.start ?? sectionContent.length;
      const itemsContent = sectionContent.slice(sec.end, nextSecStart).trim();

      const items = itemsContent
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.startsWith('- '))
        .map((line) => line.slice(2).trim())
        .filter(Boolean);

      if (items.length > 0) {
        sections[sec.title] = items;
      }
    }

    entries.push({
      version: current.version,
      date: current.date,
      sections,
    });
  }

  return entries;
}

function formatVersion(version: string): string {
  if (version.startsWith('v')) return version;
  return `v${version}`;
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function ChangelogPage() {
  const changelogPath = join(process.cwd(), 'CHANGELOG.md');
  let entries: ChangelogEntry[] = [];

  try {
    const content = readFileSync(changelogPath, 'utf8');
    entries = parseChangelog(content);
  } catch {
    entries = [];
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Changelog</h1>
        <p className={styles.subtitle}>
          All notable changes to ParsePilot. Based on{' '}
          <a href="https://keepachangelog.com/en/1.0.0/" target="_blank" rel="noopener noreferrer">
            Keep a Changelog
          </a>{' '}
          and{' '}
          <a href="https://semver.org/spec/v2.0.0.html" target="_blank" rel="noopener noreferrer">
            Semantic Versioning
          </a>.
        </p>
      </header>

      <main className={styles.main}>
        {entries.length === 0 ? (
          <div className={styles.empty}>
            <p>No changelog entries found.</p>
            <p className={styles.emptyNote}>
              Expected at <code>CHANGELOG.md</code> in the repository root.
            </p>
          </div>
        ) : (
          <div className={styles.entries}>
            {entries.map((entry) => (
              <article key={entry.version} className={styles.entry}>
                <header className={styles.entryHeader}>
                  <h2 className={styles.version}>
                    <span className={styles.versionTag}>{formatVersion(entry.version)}</span>
                    <time className={styles.date} dateTime={entry.date}>
                      {formatDate(entry.date)}
                    </time>
                  </h2>
                  <Link
                    href={`https://github.com/WaxMedusa/ParsePilot-SaaS/releases/tag/${formatVersion(entry.version)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.githubLink}
                  >
                    View on GitHub
                  </Link>
                </header>

                <div className={styles.sections}>
                  {Object.entries(entry.sections).map(([section, items]) => (
                    <section key={section} className={styles.section}>
                      <h3 className={styles.sectionTitle}>{section}</h3>
                      <ul className={styles.list}>
                        {items.map((item, idx) => (
                          <li key={idx} className={styles.item}>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <p>
          <Link href="/">← Back to ParsePilot</Link>
        </p>
      </footer>
    </div>
  );
}