import { LoaderCircle } from 'lucide-react';

export default function LoadingOverlay() {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="flex flex-col items-center">
        <LoaderCircle className="animate-spin text-amber-400" size={48} />
        <p className="mt-4 text-lg text-white">Generating the next part of your adventure...</p>
      </div>
    </div>
  );
}
