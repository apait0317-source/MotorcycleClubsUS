'use client';

import { useSyncExternalStore, type FormEventHandler, type ReactNode } from 'react';

// The API accepts JSON. Wait for the handler before allowing input. Keep the
// native method POST as well so private fields cannot turn into query strings.
const subscribe = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

export default function PrivateForm({ onSubmit, children }: {
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}) {
  const ready = useSyncExternalStore(subscribe, inBrowser, onServer);
  return (
    <form method="post" action="/api/contact" onSubmit={onSubmit}>
      {!ready && (
        <p className="mb-4 text-sm text-gray-700" role="status">
          This email form needs JavaScript. If the fields stay disabled, check your browser settings and reload.
          Keep private information out of the public report.
        </p>
      )}
      <fieldset disabled={!ready} className="min-w-0 space-y-6">
        {children}
      </fieldset>
    </form>
  );
}
