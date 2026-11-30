import { ScrollScene } from '@/components/motion/ScrollScene';
import { PIPELINE_STEPS, type PipelineStep } from './PipelineSteps';
import { PipelineStep as PipelineStepComponent } from './PipelineStep';
import styles from './Pipeline.module.css';

export function Pipeline() {
  return (
    <section className={styles.section} id="pipeline">
      <div className="container">
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <p className={`kicker ${styles.kicker}`}>04 / Processing pipeline</p>
            <span className={styles.headerNote}>Observable by default</span>
          </div>
          <div className={styles.headerGrid}>
            <h2 className={styles.heading}>
              Six stages.
              <br />
              <span className={styles.emphasis}>Every one observable.</span>
            </h2>
            <p className={styles.lede}>
              Status strings are shared by the web application, the worker and the API. That means the timeline your
              team sees is the actual job state, not a progress animation.
            </p>
          </div>
        </header>
      </div>

      <div className="container">
        <ScrollScene height="200vh" className={styles.scene}>
          <div className={styles.instrument}>
            <div className={styles.instrumentHead}>
              <div className={styles.instrumentId}>
                <span className={styles.instrumentLabel}>Job / 9f3c…a41e</span>
              </div>
              <div className={styles.stateStack} aria-hidden="true">
                {PIPELINE_STEPS.map((step, index) => (
                  <PipelineStepComponent key={step.code} step={step} index={index} view="stateStack" />
                ))}
              </div>
            </div>

            <div className={styles.rail} aria-hidden="true">
              {PIPELINE_STEPS.map((step, index) => (
                <PipelineStepComponent key={step.code} step={step} index={index} view="rail" />
              ))}
            </div>

            <div className={styles.log} aria-hidden="true">
              {PIPELINE_STEPS.map((step, index) => (
                <PipelineStepComponent key={step.code} step={step} index={index} view="log" />
              ))}
            </div>
          </div>

          <ol className={styles.track}>
            {PIPELINE_STEPS.map((step, index) => (
              <PipelineStepComponent key={step.code} step={step} index={index} view="track" />
            ))}
          </ol>
        </ScrollScene>
      </div>

      <div className="container">
        <div className={styles.footnote}>
          <span className={styles.footnoteLabel}>Failure policy</span>
          <p>
            Transient, provider, timeout and quota failures retry with exponential backoff up to the configured attempt
            limit. Permanent failures stop immediately. Exhausted jobs move to a dead-letter record and can be replayed
            from the dashboard without creating a second charge for the same job.
          </p>
        </div>
      </div>
    </section>
  );
}