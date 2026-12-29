import { getSiteData } from "@/lib/data";
import { displayName } from "@/lib/site-dynamic";

export default async function Loading() {
  const data = await getSiteData();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050914] font-mono text-sm tracking-[0.3em] text-[#c8f542] uppercase" role="status" aria-label="Loading portfolio">
      {displayName(data)}.
    </div>
  );
}
