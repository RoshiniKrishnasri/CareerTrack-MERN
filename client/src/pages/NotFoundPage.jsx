import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-violet-100 bg-white px-6 py-16 text-center shadow-xs">
    <p className="text-sm font-semibold uppercase tracking-wider text-violet-600">404</p>
    <h1 className="mt-2 text-2xl font-bold text-slate-900">Page not found</h1>
    <p className="mt-1 max-w-md text-sm text-slate-500">
      The requested CareerTrack route does not exist.
    </p>
    <Link
      to="/"
      className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
    >
      <ArrowLeft className="h-4 w-4" />
      Return to Dashboard
    </Link>
  </div>
);

export default NotFoundPage;
