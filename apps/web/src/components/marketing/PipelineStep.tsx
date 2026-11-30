import { type PipelineStep } from './PipelineSteps';
import styles from './PipelineStep.module.css';

type PipelineStepProps = {
  step: PipelineStep;
  index: number;
  view: 'stateStack' | 'rail' | 'log' | 'track';
};

export function PipelineStep({ step, index, view }: PipelineStepProps) {
  const style = { '--i': index } as React.CSSProperties;

  switch (view) {
    case 'stateStack':
      return (
        <span key={step.code} className={styles.stateText} style={style}>
          {step.code}
        </span>
      );

    case 'rail':
      return (
        <span key={step.code} className={styles.tick} style={style}>
          <i className={styles.tickFill} />
        </span>
      );

    case 'log':
      return (
        <p key={step.code} className={styles.logLine} style={style}>
          <span className={styles.logMark}>›</span>
          {step.log}
        </p>
      );

    case 'track':
      return (
        <li
          key={step.code}
          className={styles.step}
          style={style}
          tabIndex={0}
          role="listitem"
          aria-label={`${step.title}: ${step.body}`}
        >
          <span className={styles.stepMarker} aria-hidden="true" />
          <div className={styles.stepTop}>
            <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
            <code className={styles.code}>{step.code}</code>
          </div>
          <div className={styles.stepLine} aria-hidden="true" />
          <h3 className={styles.title}>{step.title}</h3>
          <p className={styles.body}>{step.body}</p>
        </li>
      );

    default:
      return null;
  }
}