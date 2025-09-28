"use client";
import { useRef, useState, useEffect } from "react";

type Track = {
  id: string;
  title: string;
  artist: string;
  album?: string;
  cover: string;
  src: string;
  duration?: string;
};

const TRACKS: Track[] = [
  {
    id: "1",
    title: "Midnight Drive",
    artist: "Nova Sound",
    album: "Night Moves",
    cover: "night.jpg",
    src: "a.jpg",
    duration: "3:45",
  },
  {
    id: "2",
    title: "Sunrise Echo",
    artist: "Nova Sound",
    album: "Dawn",
    cover: "b.jpg",
    src: "b.jpg",
    duration: "4:02",
  },
  {
    id: "3",
    title: "City Pulse",
    artist: "Nova Sound",
    album: "Urban Tales",
    cover: "morning.jpg",
    src: "morning.jpg",
    duration: "3:30",
  },
];

export default function MusicStreaming() {
  const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({});
  const [queue] = useState<Track[]>(TRACKS);
  const [current, setCurrent] = useState<Track | null>(TRACKS[0]);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0-100
  const [query, setQuery] = useState("");
  const [volume, setVolume] = useState(0.8);

  useEffect(() => {
    // ensure audio element volume set
    if (current && audioRefs.current[current.id]) {
      audioRefs.current[current.id]!.volume = volume;
    }
  }, [volume, current]);

  useEffect(() => {
    const id = setInterval(() => {
      if (current) {
        const aud = audioRefs.current[current.id];
        if (aud && aud.duration && !isNaN(aud.duration)) {
          setProgress((aud.currentTime / aud.duration) * 100);
        }
      }
    }, 500);
    return () => clearInterval(id);
  }, [current]);

  function playTrack(t: Track) {
    // pause all
    Object.values(audioRefs.current).forEach((a) => {
      if (a) {
        a.pause();
        a.currentTime = 0;
      }
    });

    setCurrent(t);
    setTimeout(() => {
      const aud = audioRefs.current[t.id];
      if (aud) {
        aud.volume = volume;
        aud.play();
        setPlaying(true);
      }
    }, 50);
  }

  function togglePlayPause() {
    if (!current) return;
    const aud = audioRefs.current[current.id];
    if (!aud) return;
    if (aud.paused) {
      aud.play();
      setPlaying(true);
    } else {
      aud.pause();
      setPlaying(false);
    }
  }

  function nextTrack() {
    if (!current) return;
    const idx = queue.findIndex((q) => q.id === current.id);
    const next = queue[(idx + 1) % queue.length];
    playTrack(next);
  }

  function prevTrack() {
    if (!current) return;
    const idx = queue.findIndex((q) => q.id === current.id);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    playTrack(prev);
  }

  function onSeek(e: React.ChangeEvent<HTMLInputElement>) {
    if (!current) return;
    const aud = audioRefs.current[current.id];
    if (!aud || !aud.duration) return;
    const pct = Number(e.target.value);
    aud.currentTime = (pct / 100) * aud.duration;
    setProgress(pct);
  }

  const filtered = queue.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.artist.toLowerCase().includes(query.toLowerCase()) ||
      (t.album || "").toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-gray-100 pb-28">
      {/* Single Banner */}
      <header className="relative h-72">
        <img
          src="pic.jpg"
          alt="Channel Banner"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-black/50 flex items-center">
          <div className="max-w-6xl mx-auto px-6 flex items-center justify-between w-full">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold">StreamWave</h1>
              <p className="mt-2 text-slate-300">
                Curated playlists • Smooth streaming • Discover new sounds
              </p>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tracks, artists, albums..."
                className="px-4 py-2 rounded-full bg-black/40 placeholder:text-slate-300 outline-none"
              />
              <button className="px-4 py-2 bg-emerald-500 text-black rounded-full font-semibold hover:brightness-110 transition">
                Search
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        <section className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar / Playlist */}
          <aside className="lg:col-span-1 bg-slate-800/40 rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-4">Playlists</h2>
            <div className="space-y-3">
              <div className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-md overflow-hidden">
                    <img src={TRACKS[0].cover} alt="pl" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="font-semibold">Chill Nights</div>
                    <div className="text-xs text-slate-400">12 tracks</div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-md overflow-hidden">
                    <img src={TRACKS[1].cover} alt="pl2" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="font-semibold">Morning Drive</div>
                    <div className="text-xs text-slate-400">8 tracks</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm text-slate-400 mb-2">Volume</h3>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </aside>

          {/* Track list */}
          <section className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Tracks</h2>
              <div className="md:hidden flex items-center gap-2">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search..."
                  className="px-3 py-2 rounded-full bg-slate-800/40 outline-none text-sm"
                />
              </div>
            </div>

            <div className="bg-slate-800/40 rounded-2xl p-4">
              <div className="grid md:grid-cols-3 gap-4">
                {filtered.map((t) => (
                  <div key={t.id} className="flex items-center gap-4 p-3 bg-slate-900 rounded-lg hover:bg-slate-800 transition">
                    <div className="w-16 h-16 rounded-md overflow-hidden">
                      <img src={t.cover} alt={t.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">{t.title}</div>
                          <div className="text-xs text-slate-400">{t.artist} • {t.album}</div>
                        </div>
                        <div className="text-sm text-slate-400">{t.duration}</div>
                      </div>

                      <div className="mt-3 flex items-center gap-3">
                        <button
                          onClick={() => playTrack(t)}
                          className="px-3 py-1 bg-emerald-500 text-black rounded-full font-semibold hover:brightness-110"
                        >
                          Play
                        </button>
                        <button
                          onClick={() => {
                            // simple add to queue simulation
                            alert(`Added "${t.title}" to queue`);
                          }}
                          className="px-3 py-1 border border-slate-700 rounded-full text-sm"
                        >
                          +Queue
                        </button>
                      </div>

                      {/* hidden audio */}
                      <audio
                        ref={(el) => (audioRefs.current[t.id] = el)}
                        src={t.src}
                        onEnded={() => {
                          setPlaying(false);
                          // auto next
                          const idx = queue.findIndex((q) => q.id === t.id);
                          const next = queue[(idx + 1) % queue.length];
                          if (next) playTrack(next);
                        }}
                        preload="none"
                      />
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="col-span-full text-center text-slate-400 p-6">
                    No tracks found.
                  </div>
                )}
              </div>
            </div>
          </section>
        </section>
      </main>

      {/* Fixed Mini Player */}
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 w-[95%] max-w-3xl bg-slate-800/60 backdrop-blur-md rounded-full shadow-lg p-3 flex items-center gap-4 z-50">
        <div className="w-14 h-14 rounded-md overflow-hidden flex-shrink-0">
          <img src={current?.cover} alt="now playing" className="w-full h-full object-cover" />
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold">{current?.title}</div>
              <div className="text-xs text-slate-300">{current?.artist}</div>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={prevTrack} className="p-2 rounded-full hover:bg-slate-700/40">
                ⏮
              </button>
              <button
                onClick={togglePlayPause}
                className="px-4 py-2 bg-emerald-500 text-black rounded-full font-semibold"
              >
                {playing ? "Pause" : "Play"}
              </button>
              <button onClick={nextTrack} className="p-2 rounded-full hover:bg-slate-700/40">
                ⏭
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress)}
              onChange={onSeek}
              className="w-full"
            />
            <div className="text-xs text-slate-300 w-12 text-right">
              {current && audioRefs.current[current.id] && audioRefs.current[current.id]!.duration
                ? formatTime(audioRefs.current[current.id]!.currentTime) +
                  " / " +
                  formatTime(audioRefs.current[current.id]!.duration)
                : current?.duration ?? "0:00"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// small helper
function formatTime(sec?: number) {
  if (!sec || isNaN(sec)) return "0:00";
  const s = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  const m = Math.floor(sec / 60).toString();
  return `${m}:${s}`;
}
