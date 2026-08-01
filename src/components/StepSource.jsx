'use client';

import { useMemo, useRef, useState } from 'react';
import { Button, Card, Alert, Tag } from './ui';
import { FIXTURES, FIXTURE_NOTES } from '@/lib/fixtures';
import { TYPES, SCHEMA } from '@/lib/schema';
import { downloadTemplate, downloadSingleTemplate, templateFields, optionCount } from '@/lib/template';

export default function StepSource({ onLoadFixture, onLoadFile, busy, selectedTypes = [], onToast, createdValues = {} }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [openNote, setOpenNote] = useState('legacy');

  const handleFile = (file) => { if (file) onLoadFile(file); };

  const unified = useMemo(() => templateFields(selectedTypes).length, [selectedTypes]);
  const separate = useMemo(
    () => selectedTypes.reduce((a, t) => a + (SCHEMA[t]?.length ?? 0), 0),
    [selectedTypes]
  );

  // Blank by default. An example row helps whoever fills the sheet, but it is
  // also a row that gets imported as a real employee if nobody deletes it — so
  // it is opt-in rather than a silent default.
  const [withSample, setWithSample] = useState(false);

  const addedOptions = useMemo(
    () => optionCount(selectedTypes, createdValues),
    [selectedTypes, createdValues]
  );

  const getTemplate = () => {
    const { columns, dropdowns } = downloadTemplate(selectedTypes, {
      includeSample: withSample,
      extraValues: createdValues,
    });
    onToast?.(
      `Template downloaded — ${columns} columns, ${dropdowns} dropdowns` +
        (addedOptions ? `, including ${addedOptions} value${addedOptions > 1 ? 's' : ''} you created` : '')
    );
  };

  return (
    <div className="u_p-20 space-y-5">
      <Alert tone="info">
        <span className="font-black">ⓘ</span>
        <div>
          Drop in whatever the client sent — <b>.xlsx, .xls, .csv</b>, or an HTML table saved as
          .xls. The format is detected from the file&apos;s leading bytes, not its extension.
        </div>
      </Alert>

      {/* Template download — for clients who would rather fill our sheet than
          send their own export. Generated from the live schema, so it can never
          drift from what the importer actually accepts. */}
      <Card className="p-5">
        <div className="flex items-start justify-between gap-5 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-[16px] leading-[18px] font-bold text-sw-title">
                Don&apos;t have a file? Download our template
              </h3>
              <Tag tone="info">.xlsx</Tag>
            </div>
            <p className="text-[13px] mt-1.5">
              One sheet covering{' '}
              <b className="text-sw-title">
                {selectedTypes.map((t) => TYPES[t]?.label).filter(Boolean).join(', ')}
              </b>{' '}
              — <span className="line-through text-sw-lightfont">{separate} columns</span>{' '}
              <b className="text-sw-blue">{unified} columns</b>, with a filled example row, the
              accepted values for every dropdown, and instructions.
            </p>
          </div>
          <Button onClick={getTemplate} disabled={!selectedTypes.length}>
            Download .xlsx
          </Button>
        </div>

        <label className="mt-3 flex items-center gap-2 cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={withSample}
            onChange={(e) => setWithSample(e.target.checked)}
            className="w-[15px] h-[15px] accent-[#007aff]"
          />
          <span className="text-[12px] font-semibold text-sw-font">
            Include a filled example row{' '}
            <span className="font-normal">— off by default, so the sheet arrives blank</span>
          </span>
        </label>

        <div className="mt-4 pt-4 border-t border-sw-border flex items-center gap-2.5 flex-wrap">
          <span className="text-[12px] font-semibold text-sw-font">Or one template at a time:</span>
          {selectedTypes.map((t) => (
            <Button
              key={t}
              variant="white"
              onClick={() => {
                downloadSingleTemplate(t, { includeSample: withSample, extraValues: createdValues });
                onToast?.(`${TYPES[t].label} template downloaded — ${SCHEMA[t].length} columns`);
              }}
            >
              {TYPES[t]?.label} · {SCHEMA[t]?.length} cols
            </Button>
          ))}
        </div>
      </Card>

      <div className="u_row">
        <div className="u_col-6">
        <Card className="p-6">
          <h3 className="text-base mb-1">Upload a client file</h3>
          <p className="text-xs mb-4">Nothing is committed until you have reviewed the mapping.</p>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={
              'rounded-lg border-[1.5px] border-dashed px-6 py-10 text-center cursor-pointer transition ' +
              (drag ? 'border-sw-blue bg-sw-lightblue' : 'border-sw-darkborder bg-sw-lightblue/60 hover:border-sw-blue')
            }
          >
            <div className="text-sw-blue font-bold text-sm">Browse or drop a file</div>
            <div className="text-xs mt-1">.xlsx · .xls · .csv · HTML table</div>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv,.txt,.html,.htm"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </Card>
        </div>

        <div className="u_col-6">
        <Card className="p-6">
          <h3 className="text-base mb-1">Or try a sample export</h3>
          <p className="text-xs mb-4">Dummy data with planted defects — no real customer data.</p>

          <div className="space-y-2">
            {FIXTURES.map((f) => (
              <div key={f.id} className="border border-sw-border rounded-lg overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sw-title text-sm">{f.label}</div>
                    <div className="text-xs truncate">{f.note}</div>
                  </div>
                  <button
                    onClick={() => setOpenNote(openNote === f.id ? null : f.id)}
                    className="text-xs font-bold text-sw-blue hover:underline"
                  >
                    {openNote === f.id ? 'hide' : 'what’s in it'}
                  </button>
                  <Button size="filter" disabled={busy} onClick={() => onLoadFixture(f)}>
                    Load
                  </Button>
                </div>
                {openNote === f.id && (
                  <ul className="bg-sw-bg border-t border-sw-border px-4 py-3 text-xs space-y-1 list-disc list-inside">
                    {(FIXTURE_NOTES[f.id] || []).map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </Card>
        </div>
      </div>
    </div>
  );
}
