import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-gray-600">404</h1>
        <h2 className="text-2xl font-bold text-gray-900 mt-4">Page Not Found</h2>
        <p className="text-gray-600 mt-2 max-w-md mx-auto">
          This link may be outdated. Search by club name or city to find a current listing.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/search"
            className="px-6 py-3 bg-amber-500 text-gray-950 font-semibold rounded-lg hover:bg-amber-600 transition"
          >
            Search clubs
          </Link>
          <Link
            href="/states"
            className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition"
          >
            Browse States
          </Link>
        </div>
        <p className="mt-6 max-w-md text-gray-600">
          Following an old claim link? We’ve retired the claim form. You can still{' '}
          <Link className="text-amber-800 underline" href="/contact">suggest a listing correction</Link>.
        </p>
      </div>
    </div>
  );
}
