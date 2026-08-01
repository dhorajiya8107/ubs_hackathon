'use client';

const STAGES = [
  { id: 1, title: 'Select data', caption: 'Choose data areas' },
  { id: 2, title: 'Source file', caption: 'Upload or template' },
  { id: 3, title: 'Map columns', caption: 'Match fields' },
  { id: 4, title: 'Validate', caption: 'Resolve issues' },
  { id: 5, title: 'Import', caption: 'Send in order' },
];

export default function ImportJourney({ step, selectedCount, file, mapping = [], issueCount = 0, status = {}, result }) {
  const jobs = Object.values(status);
  const completedJobs = jobs.filter((value) => value === 'done').length;
  const runningJobs = jobs.filter((value) => value === 'run').length;
  const importFraction = jobs.length ? (completedJobs + runningJobs * 0.45) / jobs.length : 0;
  const progress = result ? 100 : Math.round(Math.min(100, (step - 1) * 20 + (step === 5 ? importFraction * 20 : 0)));
  const mapped = mapping.filter((column) => column.field && !column.ignored).length;

  const detailFor = (id) => ({
    1: `${selectedCount} area${selectedCount === 1 ? '' : 's'} selected`,
    2: file ? file.fileName : 'Waiting for a file',
    3: file ? `${mapped}/${file.headers.length} mapped` : 'Automatic matching',
    4: step >= 4 ? (issueCount ? `${issueCount} issue group${issueCount === 1 ? '' : 's'}` : 'Ready to import') : 'Checks every row',
    5: result ? 'Import complete' : step === 5 ? `${completedJobs}/${jobs.length} areas complete` : 'Dependency-safe dispatch',
  }[id]);

  return (
    <section className="u_import-journey" aria-label="Live import progress">
      <div className="u_import-journey__head">
        <div><span>Live import journey</span><strong>{progress}% complete</strong></div>
        <small>{step === 5 && !result ? 'Import running — keep this page open' : STAGES[step - 1].caption}</small>
      </div>
      <div className="u_import-journey__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
        <i style={{ width: `${progress}%` }} />
      </div>
      <ol className="u_import-journey__steps">
        {STAGES.map((stage) => {
          const complete = stage.id < step || (stage.id === 5 && result);
          const active = stage.id === step && !result;
          return (
            <li key={stage.id} className={complete ? 'is-complete' : active ? 'is-active' : ''}>
              <span className="u_import-journey__node">
                {complete ? '✓' : stage.id}
                {active && <i aria-hidden="true" />}
              </span>
              <span className="u_import-journey__copy"><b>{stage.title}</b><small>{detailFor(stage.id)}</small></span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
