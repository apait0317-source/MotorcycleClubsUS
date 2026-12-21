export default function FormDeliveryError({ error }: { error: string }) {
  return (
    <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">
      <p className="font-semibold">{error}</p>
      <p className="mt-1">Your entries are still here. Copy them before leaving if you plan to try again later.</p>
      <p className="mt-1">
        For public listing changes only, you can <a href="#public-report" className="underline">use GitHub</a>.
        Keep personal information and private removal requests out of public reports.
      </p>
    </div>
  );
}
