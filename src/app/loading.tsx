export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFFDF8] px-6">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#F1ECFF] opacity-80" />
        <span className="absolute inset-2 animate-spin rounded-full border-2 border-[#E5DCFF] border-t-[#8061A8]" />
        <span className="font-serif text-xl italic text-[#35243D]">KB</span>
      </div>
      <p className="mt-5 text-sm font-medium tracking-wide text-[#8061A8]">
        Preparing portfolio…
      </p>
    </div>
  );
}
