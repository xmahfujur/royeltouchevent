export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-9 h-9 rounded-full border-2 border-[#064E3B]/20 border-t-[#064E3B] animate-spin" />
      <p className="text-sm text-neutral-600">{label}</p>
    </div>
  );
}
