const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#0A0F1E] px-4">
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#1F2937] bg-[#111827]/80 px-8 py-8 shadow-[0_20px_60px_rgba(2,6,23,0.32)]">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#3B82F6] border-t-transparent" />
      <div className="text-center">
        <p className="font-semibold text-white">Loading</p>
        <p className="text-sm text-[#9CA3AF]">Preparing your workspace...</p>
      </div>
    </div>
  </div>
);

export default PageLoader;
