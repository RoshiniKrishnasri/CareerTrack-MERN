import { useEffect } from 'react';
import { X } from 'lucide-react';
import JobForm from './JobForm';

const ApplicationFormModal = ({
  open,
  initialData = null,
  isSubmitting = false,
  serverError = '',
  onSubmit,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open) return null;

  const isEditing = Boolean(initialData?._id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-modal-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-violet-100 bg-violet-50/40 px-6 py-4">
          <div>
            <h2
              id="application-modal-title"
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              {isEditing ? 'Edit Job Application' : 'Add New Job Application'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditing
                ? `Updating ${initialData.jobRole} at ${initialData.companyName}`
                : 'Fill in the role details below to save directly to MongoDB'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close application form"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-100 hover:text-violet-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">
          <JobForm
            key={initialData?._id || 'create-application'}
            initialData={initialData}
            onSubmit={onSubmit}
            onCancel={onClose}
            submitLabel={isEditing ? 'Save Changes' : 'Create Application'}
            isSubmitting={isSubmitting}
            serverError={serverError}
            embedded
          />
        </div>
      </div>
    </div>
  );
};

export default ApplicationFormModal;
