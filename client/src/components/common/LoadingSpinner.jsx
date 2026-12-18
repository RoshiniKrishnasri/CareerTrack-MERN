import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ label = 'Loading data from MongoDB...' }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-violet-100 bg-white py-16 text-slate-500 shadow-xs">
    <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
    <p className="mt-3 text-sm font-medium">{label}</p>
  </div>
);

export default LoadingSpinner;
