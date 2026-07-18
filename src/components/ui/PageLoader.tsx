const PageLoader = () => (
  <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 border-2 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
      <p className="text-[#9CA3AF] text-sm font-medium">Loading...</p>
    </div>
  </div>
);

export default PageLoader;
