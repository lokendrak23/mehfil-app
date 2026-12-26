"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Mic } from "lucide-react";

function RoomContent() {
  const params = useParams();

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 text-center">
      <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
        <Mic className="h-6 w-6" />
      </div>
      <h1 className="text-lg font-semibold mb-1">Live Audio Stage Ready</h1>
      <p className="text-xs text-zinc-400 mb-5 break-all">
        Room ID: {String(params.id)} — We will wire LiveKit audio here in Phase
        2.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Lobby
      </Link>
    </div>
  );
}

export default function RoomPlaceholderPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
      <Suspense
        fallback={
          <div className="text-sm text-zinc-400">Loading room...</div>
        }
      >
        <RoomContent />
      </Suspense>
    </main>
  );
}