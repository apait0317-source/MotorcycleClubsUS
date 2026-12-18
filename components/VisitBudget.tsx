'use client';

import { measure } from '@/lib/measurement';
import { useRef, useState } from 'react';
import { estimateYear, type VisitPlan } from '@/lib/visit-plan';

const fields = [
  ['fixed', 'Dues and one-time fees ($)'],
  ['visits', 'Visits this year'],
  ['perVisit', 'Entry and travel per visit ($)'],
  ['hours', 'Hours per visit including travel'],
] as const;
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const empty: VisitPlan = { fixed: '', visits: '', perVisit: '', hours: '' };

export default function VisitBudget({ name }: { name: string }) {
  const [plan, setPlan] = useState(empty);
  const [notes, setNotes] = useState('');
  const started = useRef(false);
  const totals = estimateYear(plan);
  return (
    <fieldset className="mt-5 min-w-0 border-t border-gray-300 pt-3">
      <legend className="pr-3 font-bold">Your estimate<span className="sr-only"> for {name}</span></legend>
      {fields.map(([key, label]) => (
        <label key={key} className="flex items-center justify-between gap-2 mb-3 text-sm">
          {label}
          <input type="number" inputMode={key === 'visits' ? 'numeric' : 'decimal'}
            min={key === 'visits' ? 1 : key === 'hours' ? 0.01 : 0}
            max={key === 'visits' ? 9999 : key === 'hours' ? 9999.99 : 9999999.99}
            step={key === 'visits' ? 1 : 0.01} value={plan[key]}
            onChange={event => {
              setPlan({ ...plan, [key]: event.target.value });
              if (!started.current && event.target.value) {
                started.current = true;
                measure('worksheet_started', { surface: 'compare' });
              }
            }}
            className="w-28 shrink-0 rounded border border-gray-400 bg-white px-2 py-2 invalid:border-red-700" />
        </label>
      ))}
      <div aria-live="polite" className="mb-4 rounded bg-asphalt px-4 py-3 text-white print:bg-white print:text-black">
        <p>Yearly cost · <strong>{totals.dollars === undefined ? 'Incomplete' : currency.format(totals.dollars)}</strong></p>
        <p>Yearly time · <strong>{totals.hours === undefined ? 'Incomplete' : totals.hours + ' hours'}</strong></p>
      </div>
      <label className="block text-sm font-semibold">
        Who confirmed what, when, and what’s still open?
        <textarea rows={4} value={notes} onChange={event => setNotes(event.target.value)}
          className="block w-full rounded mt-2 p-3 border border-gray-400 bg-white font-normal print:hidden" />
      </label>
      <p className="hidden print:block whitespace-pre-wrap break-words">{notes}</p>
      <button type="button" onClick={() => { setPlan(empty); setNotes(''); }}
        className="mt-2 py-2 text-sm text-amber-800 underline print:hidden">Clear my entries for {name}</button>
    </fieldset>
  );
}

export function PrintPlan() {
  return <button type="button" className="home-link print:hidden" onClick={() => window.print()}>Print or save as PDF</button>;
}
