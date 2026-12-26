import { Mic, CheckCircle2, XCircle } from "lucide-react";

export default function HomePage() {
  const supabaseReady = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );

  const livekitReady = Boolean(
    process.env.LIVEKIT_URL &&
      process.env.LIVEKIT_API_KEY &&
      process.env.LIVEKIT_API_SECRET
  );

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-11 w-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Mic className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              Kanpur Mehfil
            </h1>
            <p className="text-xs text-zinc-400">
              Audio-only Open Mic • Phase 0 Check
            </p>
          </div>
        </div>

        <p className="text-sm text-zinc-300 mb-6">
          Environment readiness check before building Auth and Live Rooms:
        </p>

        <div className="space-y-3">
          <StatusRow label="Supabase Keys" ready={supabaseReady} />
          <StatusRow label="LiveKit Cloud Keys" ready={livekitReady} />
        </div>
      </div>
    </main>
  );
}

function StatusRow({ label, ready }: { label: string; ready: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3">
      <span className="text-sm font-medium text-zinc-200">{label}</span>
      {ready ? (
        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          Connected
        </span>
      ) : (
        <span className="flex items-center gap-1.5 text-xs font-medium text-rose-400">
          <XCircle className="h-4 w-4" />
          Missing
        </span>
      )}
    </div>
  );
}