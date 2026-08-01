'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Alert, toast } from '@/components/ui';
import { TopBar, SideNav, ContentHeader, ContentBody } from '@/components/Shell';
import StepSelect from '@/components/StepSelect';
import StepSource from '@/components/StepSource';
import StepMapping from '@/components/StepMapping';
import StepValidate from '@/components/StepValidate';
import StepImport from '@/components/StepImport';
import ImportJourney from '@/components/ImportJourney';

import { parseWorkbook } from '@/lib/parse';
import { buildMapping, applyOverride, activeTypes } from '@/lib/mapping';
import { buildRecords, groupErrors, splitByType } from '@/lib/validate';
import { dispatchOrder, TYPES, applyRemoteSchema, setSelectValuesLocal } from '@/lib/schema';
import { BUILT_IN_PROFILES, profileFromMapping } from '@/lib/profiles';
import { matchBatch } from '@/lib/identity';
import {
  listProfiles, saveProfile, saveRun, saveEmployees, getMode,
  seedSchema, subscribeSchemas, saveMasterValue, subscribeMasterValues,
  listEmployees,
} from '@/lib/db';

const ALL_TYPES = Object.keys(TYPES).map(Number);

export default function Page() {
  const [step, setStep] = useState(1);
  const [chosenTypes, setChosenTypes] = useState(ALL_TYPES);
  const [schemas, setSchemas] = useState(null);
  const [schemaRemote, setSchemaRemote] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const [file, setFile] = useState(null);            // { fileName, format, headers, rows }
  const [detection, setDetection] = useState(null);
  const [mapping, setMapping] = useState([]);
  const [savedProfiles, setSavedProfiles] = useState([]);

  const [records, setRecords] = useState([]);
  const [groups, setGroups] = useState([]);
  const [createdValues, setCreatedValues] = useState({});
  const [overrides, setOverrides] = useState({});
  const [droppedRows, setDroppedRows] = useState([]);
  const [existingEmployees, setExistingEmployees] = useState([]);
  const [duplicateAction, setDuplicateAction] = useState('skip');

  const [status, setStatus] = useState({});
  const [result, setResult] = useState(null);
  const [elapsed, setElapsed] = useState(null);
  const [startedAt, setStartedAt] = useState(null);
  // getMode() reads only module-level flags derived from build-time env, so it
  // returns the same value on server and client — safe as a lazy initialiser,
  // and avoids a cascading render on mount.
  const [mode, setMode] = useState(getMode);

  useEffect(() => {
    let alive = true;
    listProfiles()
      .then((p) => { if (alive) setSavedProfiles(p); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  // Push the template definitions up, then stream them back. Once the schema
  // lives in Firestore, adding a column to a template is a data change rather
  // than a deploy, and every open client sees it immediately.
  useEffect(() => {
    let unsub = () => {};
    let alive = true;
    seedSchema()
      .catch(() => {})
      .finally(() => {
        if (!alive) return;
        unsub = subscribeSchemas((rows) => {
          // Adopt Firestore as the live definition, then bump state so every
          // consumer re-reads it. The schema objects are mutated in place, so
          // without this the UI would keep rendering the previous shape.
          const adopted = applyRemoteSchema(rows);
          setSchemas(rows);
          setSchemaRemote(adopted);
          setMode(getMode());
        });
      });
    return () => { alive = false; unsub(); };
  }, []);

  // Everything already imported, so a re-run can tell a new employee from one we
  // already hold. Without this, importing the same file twice duplicates the
  // entire workforce and reports success.
  useEffect(() => {
    let alive = true;
    listEmployees(1000)
      .then((rows) => { if (alive) setExistingEmployees(rows || []); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  // Values created inline in the validation step persist as master data, so the
  // next import of the same file no longer raises the same error.
  useEffect(() => {
    const unsub = subscribeMasterValues((map) => setCreatedValues(map || {}));
    return () => unsub();
  }, []);

  // Built-ins first: detectProfile breaks exact ties on provenance, and this
  // keeps array order from mattering at all.
  const allProfiles = useMemo(() => [...BUILT_IN_PROFILES, ...savedProfiles], [savedProfiles]);
  const selectedTypes = useMemo(() => activeTypes(mapping), [mapping]);
  const order = useMemo(
    () => (selectedTypes.length ? dispatchOrder(selectedTypes) : []),
    [selectedTypes]
  );

  const duplicates = useMemo(
    () => matchBatch({
      records,
      existing: existingEmployees,
      source: detection?.profile.source || 'custom',
    }),
    [records, existingEmployees, detection]
  );

  const flash = (msg) => toast.success(msg);

  /* --------------------------------------------------------------- load */

  const ingest = useCallback((parsed, { ignoreProfiles = false } = {}) => {
    if (!parsed.headers?.length || !parsed.rows?.length) {
      setError('That file has no readable header row, or no data rows below it.');
      return;
    }
    const { detection: det, mapping: map } = buildMapping({
      headers: parsed.headers,
      rows: parsed.rows,
      profiles: allProfiles,
      selectedTypes: chosenTypes,
      ignoreProfiles,
    });
    setFile(parsed);
    setDetection(det);
    setMapping(map);
    setOverrides({});
    // createdValues is NOT reset here — it is persisted master data now, not
    // per-import state. Clearing it would re-raise every category the user has
    // already created, which is exactly what persisting them was meant to stop.
    setDroppedRows([]);
    setResult(null);
    setError(null);
    setStartedAt(Date.now());
    setStep(3);
  }, [allProfiles, chosenTypes]);

  const onLoadFile = useCallback(async (f) => {
    setBusy(true);
    setError(null);
    try {
      const buf = await f.arrayBuffer();
      const parsed = parseWorkbook(buf, f.name);
      setSelectValuesLocal('countryName', parsed.referenceData?.imp_countryname);
      setSelectValuesLocal('bankName', parsed.referenceData?.imp_bankname);
      ingest({ ...parsed, fileName: f.name });
    } catch (err) {
      setError(`Could not read that file: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }, [ingest]);

  /* ------------------------------------------------------------ mapping */

  const onChangeMapping = (index, value) => setMapping((m) => applyOverride(m, index, value));

  /** Re-run mapping on the same file with no profile — the fix when one is wrong. */
  const onRemapWithoutProfile = () => {
    if (!file) return;
    ingest(file, { ignoreProfiles: true });
    flash('Re-mapped by inference — no stored profile used');
  };

  const onSaveProfile = async () => {
    if (!file) return;
    const name = window.prompt(
      'Name this mapping profile',
      detection ? `${detection.profile.source} — custom` : `${file.fileName} mapping`
    );
    if (!name) return;
    const profile = profileFromMapping({
      name,
      source: detection?.profile.source || 'Custom',
      headers: file.headers,
      mapping,
    });
    const saved = await saveProfile(profile);
    setSavedProfiles((p) => [saved, ...p]);
    setMode(getMode());
    flash('Profile saved — the next file of this shape will map itself');
  };

  /* ----------------------------------------------------------- validate */

  const revalidate = useCallback(
    (opts = {}) => {
      if (!file) return [];
      const nextOverrides = opts.overrides ?? overrides;
      const nextCreated = opts.createdValues ?? createdValues;
      const nextDropped = opts.droppedRows ?? droppedRows;

      // keep original row numbers stable so error groups stay meaningful
      const kept = file.rows
        .map((r, i) => ({ r, rowNo: i + 2 }))
        .filter(({ rowNo }) => !nextDropped.includes(rowNo));

      const recs = buildRecords({
        rows: kept.map((k) => k.r),
        mapping,
        selectedTypes,
        overrides: nextOverrides,
        createdValues: nextCreated,
      });
      recs.forEach((rec, i) => { rec.__row = kept[i].rowNo; });

      setRecords(recs);
      setGroups(groupErrors(recs));
      return recs;
    },
    [file, mapping, selectedTypes, overrides, createdValues, droppedRows]
  );

  const goValidate = () => { revalidate(); setStep(4); };

  const onFix = (group, action, arg) => {
    if (action === 'dropRow') {
      // One employee, by row number. The group-wide drop is all-or-nothing, and
      // there is always a case for removing just one person from a batch.
      const next = [...droppedRows, arg];
      setDroppedRows(next);
      revalidate({ droppedRows: next });
      flash(`Row ${arg} removed from this import`);
      return;
    }
    if (action === 'create') {
      const next = {
        ...createdValues,
        [group.field]: [...(createdValues[group.field] || []), group.value],
      };
      setCreatedValues(next);
      revalidate({ createdValues: next });
      // fire-and-forget: the live subscription reconciles the authoritative list
      saveMasterValue(group.field, group.value)
        .then(() => setMode(getMode()))
        .catch(() => {});
      flash(`Created “${group.value}” in ${group.label} — saved to master data`);
      return;
    }
    if (action === 'fillAll') {
      const next = { ...overrides };
      group.rows.forEach((rowNo) => {
        next[rowNo] = { ...(next[rowNo] || {}), [group.field]: arg };
      });
      setOverrides(next);
      revalidate({ overrides: next });
      flash(`${group.rows.length} rows set to “${arg}”`);
      return;
    }
    if (action === 'map') {
      const next = { ...overrides };
      group.rows.forEach((rowNo) => {
        next[rowNo] = { ...(next[rowNo] || {}), [group.field]: arg };
      });
      setOverrides(next);
      revalidate({ overrides: next });
      flash(`${group.rows.length} rows mapped to “${arg}”`);
      return;
    }
    if (action === 'dropRows') {
      // For duplicates the group already contains only the offending rows —
      // validation records the first occurrence and flags every one after it.
      // So "keep first, drop the rest" means dropping the whole group; slicing
      // it again leaves a single-row group unresolvable and deadlocks the step.
      const toDrop = group.rows;
      const next = [...droppedRows, ...toDrop];
      setDroppedRows(next);
      revalidate({ droppedRows: next });
      flash(`${toDrop.length} row${toDrop.length > 1 ? 's' : ''} dropped`);
    }
  };

  const onEditCell = (rowNo, field, value) => {
    const next = { ...overrides, [rowNo]: { ...(overrides[rowNo] || {}), [field]: value } };
    setOverrides(next);
    revalidate({ overrides: next });
  };

  /* ------------------------------------------------------------- import */

  const runImport = async () => {
    setStep(5);
    setResult(null);
    const seq = dispatchOrder(selectedTypes);
    const init = {};
    seq.forEach((t) => { init[t] = 'wait'; });
    setStatus(init);

    const parts = splitByType({ records, selectedTypes });
    const t0 = Date.now();

    for (const type of seq) {
      setStatus((s) => ({ ...s, [type]: 'run' }));
      await new Promise((r) => setTimeout(r, 550));

      if (type === 22) {
        const part = parts.find((p) => p.type === 22);
        await saveEmployees(part.payload, {
          source: detection?.profile.source || 'custom',
        });
      }
      setStatus((s) => ({ ...s, [type]: 'done' }));
    }

    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    const total = ((Date.now() - startedAt) / 1000).toFixed(1);

    await saveRun({
      fileName: file.fileName,
      format: file.format,
      source: detection?.profile.source || 'Unknown',
      profileName: detection?.profile.name || null,
      matchRate: detection?.matchRate ?? null,
      columns: file.headers.length,
      rows: records.length,
      dropped: droppedRows.length,
      types: seq,
      elapsedSeconds: Number(total),
      mapping: mapping.map((m) => ({
        header: m.header, type: m.type ?? null, field: m.field ?? null,
        confidence: m.confidence, via: m.via, ignored: !!m.ignored,
      })),
    });

    setMode(getMode());
    setElapsed(secs);
    setResult({ rows: records.length, types: seq.length });
  };

  const restart = () => {
    setFile(null); setDetection(null); setMapping([]); setRecords([]);
    // Master values are persisted org configuration, not state belonging to one
    // import run. Clearing them here makes a category created during validation
    // fail again immediately after "Start over" until the live store emits.
    setGroups([]); setOverrides({}); setDroppedRows([]);
    setResult(null); setStatus({}); setStep(1); setError(null);
  };

  /* --------------------------------------------------------------- view */

  const headerFor = {
    1: { count: chosenTypes.length, noun: 'Import templates', sub: 'Pick what this file feeds — one sheet can cover all of them.' },
    2: { count: null, noun: 'Source file', sub: 'Detect the source, map the columns, fix the rows — before anything is committed.' },
    3: { count: file?.headers.length, noun: 'Columns to map', sub: file ? `${file.fileName} · ${String(file.format).toUpperCase()} · ${file.rows.length} rows` : '' },
    4: { count: records.length, noun: `Row${records.length === 1 ? '' : 's'} to validate`, sub: droppedRows.length ? `${droppedRows.length} dropped` : 'Grouped by reason, not by row' },
    5: { count: order.length, noun: 'Import templates', sub: 'Dispatched in dependency order' },
  }[step];

  const toggleType = (code) => {
    // `deps` is an ORDERING rule, not a selection rule. Compensation and
    // Statutory reference an employee, but that employee usually already exists
    // in the system — importing compensation on its own is the normal case, and
    // is exactly what the standalone importCompensation template is for.
    // Forcing Employee into the selection made "Compensation only" unreachable.
    const next = chosenTypes.includes(code)
      ? chosenTypes.filter((c) => c !== code)
      : [...chosenTypes, code];
    if (!next.length) {
      flash('Pick at least one template');
      return;
    }
    setChosenTypes(next.sort((a, b) => a - b));
  };

  return (
    <>
      <TopBar />

      <div className="sw-shell">
        <SideNav
          step={step}
          hasFile={!!file}
          onGoStep={(n) => { if (n === 1) restart(); else if (n <= step) setStep(n); }}
        />

        <div className="sw-content">
          <ContentHeader count={headerFor.count} noun={headerFor.noun} sub={headerFor.sub}>
            {step > 1 && (
              <Button variant="white" size="filter" onClick={restart}>Start over</Button>
            )}
          </ContentHeader>

          <ImportJourney
            step={step}
            selectedCount={chosenTypes.length}
            file={file}
            mapping={mapping}
            issueCount={groups.length}
            status={status}
            result={result}
          />

          <ContentBody padded={false}>
            <div key={step} className="sw-rise u_import-step-view">
              {error && (
                <div className="p-5 pb-0">
                <Alert tone="error">
                  <span className="font-black">✕</span>
                  <div>{error}</div>
                </Alert>
                </div>
              )}

              {step === 1 && (
                <StepSelect
                  selected={chosenTypes}
                  onToggle={toggleType}
                  onSelectAll={() => setChosenTypes(ALL_TYPES)}
                  onEmployeeOnly={() => setChosenTypes([22])}
                  onNext={() => setStep(2)}
                  schemas={schemas}
                  schemaLive={Array.isArray(schemas) && schemas.length > 0}
                  schemaRemote={schemaRemote}
                />
              )}

              {step === 2 && (
                <StepSource
                  onLoadFile={onLoadFile}
                  selectedTypes={chosenTypes}
                  onToast={flash}
                  createdValues={createdValues}
                />
              )}

              {step === 3 && file && (
                <StepMapping
                  file={file}
                  detection={detection}
                  mapping={mapping}
                  onChange={onChangeMapping}
                  onBack={() => setStep(2)}
                  onNext={goValidate}
                  onSaveProfile={onSaveProfile}
                  onRemapWithoutProfile={onRemapWithoutProfile}
                />
              )}

              {step === 4 && (
                <StepValidate
                  records={records}
                  groups={groups}
                  selectedTypes={selectedTypes}
                  createdValues={createdValues}
                  duplicates={duplicates}
                  duplicateAction={duplicateAction}
                  onDuplicateAction={setDuplicateAction}
                  onFix={onFix}
                  onEditCell={onEditCell}
                  onBack={() => setStep(3)}
                  onImport={runImport}
                />
              )}

              {step === 5 && (
                <StepImport
                  order={order}
                  status={status}
                  result={result}
                  elapsed={elapsed}
                  mode={mode}
                  onRestart={restart}
                />
              )}
            </div>
          </ContentBody>
        </div>
      </div>

    </>
  );
}
