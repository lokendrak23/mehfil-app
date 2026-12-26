"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Mic,
  Plus,
  Share2,
  LogOut,
  LogIn,
  Clock,
  Radio,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Room = {
  id: string;
  title: string;
  category: string;
  host_id: string;
  host_name: string;
  status: "scheduled" | "live" | "ended";
  scheduled_at: string;
};

type UserProfile = {
  id: string;
  stage_name: string;
};

const CATEGORIES = [
  "Shayari & Poetry",
  "Singing & Acoustic",
  "Kavi Sammelan",
  "Mixed Open Mic",
];

export default function LobbyClient() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  // Create room form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [startNow, setStartNow] = useState(true);
  const [scheduledTime, setScheduledTime] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const supabase = createClient();

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (authUser) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, stage_name")
        .eq("id", authUser.id)
        .maybeSingle();

      if (profile) {
        setUser(profile);
      } else {
        setUser({
          id: authUser.id,
          stage_name:
            (authUser.user_metadata?.stage_name as string) || "Artist",
        });
      }
    } else {
      setUser(null);
    }

    const { data: roomRows, error: roomsError } = await supabase
      .from("rooms")
      .select("id, title, category, host_id, host_name, status, scheduled_at")
      .neq("status", "ended")
      .order("status", { ascending: true })
      .order("scheduled_at", { ascending: true });

    if (roomsError) {
      console.error("Failed to load rooms:", roomsError);
    }

    setRooms((roomRows as Room[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !title.trim()) return;

    setCreating(true);
    setCreateError(null);
    const supabase = createClient();

    // Ensure profile row exists before inserting room
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        stage_name: user.stage_name,
      },
      { onConflict: "id" }
    );

    if (profileError) {
      console.error("Profile upsert failed:", profileError);
      setCreateError(`Profile error: ${profileError.message}`);
      setCreating(false);
      return;
    }

    const scheduledIso =
      !startNow && scheduledTime
        ? new Date(scheduledTime).toISOString()
        : new Date().toISOString();

    const { error } = await supabase.from("rooms").insert({
      title: title.trim(),
      category,
      host_id: user.id,
      host_name: user.stage_name,
      status: startNow ? "live" : "scheduled",
      scheduled_at: scheduledIso,
    });

    setCreating(false);

    if (error) {
      console.error("Create room failed:", error);
      setCreateError(error.message);
      return;
    }

    setTitle("");
    setShowCreate(false);
    await loadData();
  }

  async function handleUpdateStatus(
    roomId: string,
    newStatus: "live" | "ended"
  ) {
    const supabase = createClient();
    await supabase
      .from("rooms")
      .update({ status: newStatus })
      .eq("id", roomId);
    await loadData();
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
  }

  function handleShareWhatsApp(room: Room) {
    const url = `${window.location.origin}/room/${room.id}`;
    const text = `Join "${room.title}" (${room.category}) hosted by ${room.host_name} on Kanpur Mehfil! Open Mic Audio Room: ${url}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 pb-20">
      {/* Top Navbar */}
      <header className="sticky top-0 z-10 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur px-4 py-3.5">
        <div className="mx-auto max-w-xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Mic className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">
                Kanpur Mehfil
              </h1>
              <p className="text-[11px] text-zinc-400">Audio-Only Open Mic</p>
            </div>
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full max-w-[120px] truncate">
                {user.stage_name}
              </span>
              <button
                onClick={handleSignOut}
                title="Sign out"
                className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-zinc-200"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-xl px-4 pt-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold">Open Mic Sessions</h2>
            <p className="text-xs text-zinc-400">
              Tap a live room to listen or join the mic queue
            </p>
          </div>

          {user ? (
            <button
              onClick={() => {
                setCreateError(null);
                setShowCreate(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition"
            >
              <Plus className="h-4 w-4" />
              Host Room
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-200 hover:border-amber-500/50"
            >
              Sign in to Host
            </Link>
          )}
        </div>

        {/* Rooms List */}
        {loading ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center text-sm text-zinc-400">
            Loading Kanpur sessions...
          </div>
        ) : rooms.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center">
            <p className="text-sm font-medium text-zinc-200 mb-1">
              No active open mics right now
            </p>
            <p className="text-xs text-zinc-400 mb-4">
              Start tonight&apos;s 10 PM Mehfil and share the link in your group.
            </p>
            {user && (
              <button
                onClick={() => {
                  setCreateError(null);
                  setShowCreate(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950"
              >
                <Plus className="h-4 w-4" />
                Create First Session
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {rooms.map((room) => {
              const isLive = room.status === "live";
              const isHost = user?.id === room.host_id;

              return (
                <div
                  key={room.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 shadow-md"
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    {isLive ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                        <Radio className="h-3 w-3 animate-pulse" />
                        LIVE NOW
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                        <Clock className="h-3 w-3" />
                        {formatTime(room.scheduled_at)}
                      </span>
                    )}
                    <span className="text-[11px] text-zinc-400">
                      {room.category}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-zinc-100 mb-1">
                    {room.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mb-4">
                    Hosted by{" "}
                    <span className="text-zinc-200 font-medium">
                      {room.host_name}
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/room/${room.id}`}
                      className={`flex-1 text-center rounded-xl py-2.5 px-4 text-xs font-semibold transition ${
                        isLive
                          ? "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                          : "bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
                      }`}
                    >
                      {isLive ? "Join Live Room" : "Open Room"}
                    </Link>

                    <button
                      onClick={() => handleShareWhatsApp(room)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-xs font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-400 transition"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      WhatsApp
                    </button>

                    {isHost && !isLive && (
                      <button
                        onClick={() => handleUpdateStatus(room.id, "live")}
                        className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20"
                      >
                        Go Live
                      </button>
                    )}

                    {isHost && isLive && (
                      <button
                        onClick={() => handleUpdateStatus(room.id, "ended")}
                        className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
                      >
                        End
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Room Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Host an Open Mic</h3>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1 text-zinc-400 hover:text-zinc-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Session Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 10 PM Kanpur Shayari Mehfil"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStartNow(true)}
                  className={`flex-1 rounded-xl py-2 text-xs font-semibold border transition ${
                    startNow
                      ? "border-amber-500 bg-amber-500/15 text-amber-300"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400"
                  }`}
                >
                  Start Live Now
                </button>
                <button
                  type="button"
                  onClick={() => setStartNow(false)}
                  className={`flex-1 rounded-xl py-2 text-xs font-semibold border transition ${
                    !startNow
                      ? "border-amber-500 bg-amber-500/15 text-amber-300"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400"
                  }`}
                >
                  Schedule Later
                </button>
              </div>

              {!startNow && (
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              )}

              {createError && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {createError}
                </p>
              )}

              <button
                type="submit"
                disabled={creating}
                className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create Session"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}