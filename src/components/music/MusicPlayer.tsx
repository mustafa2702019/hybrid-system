import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Repeat, Plus, Timer, Upload } from 'lucide-react';
import { db } from '../../lib/db';
import { useSystemStore } from '../../store/systemStore';
import type { Track, Playlist } from '../../types';

type PomodoroPhase = 'idle' | 'focus' | 'break';
type PomodoroPreset = { focus: number; breakTime: number; label: string };

const PRESETS: PomodoroPreset[] = [
  { focus: 25, breakTime: 5, label: '25/5' },
  { focus: 50, breakTime: 10, label: '50/10' },
  { focus: 90, breakTime: 20, label: '90/20' },
];

const generateId = () => Math.random().toString(36).slice(2);

const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  delay: Math.random() * 4,
  duration: 3 + Math.random() * 4,
  size: 1 + Math.random() * 2,
  color: ['#00d4ff', '#9d4edd', '#39ff14'][Math.floor(Math.random() * 3)],
}));

export default function MusicPlayer() {
  const { awardXP } = useSystemStore();

  // Playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  // Pomodoro state
  const [pomTab, setPomTab] = useState<'player' | 'pomodoro'>('player');
  const [preset, setPreset] = useState<PomodoroPreset>(PRESETS[0]);
  const [phase, setPhase] = useState<PomodoroPhase>('idle');
  const [timeLeft, setTimeLeft] = useState(PRESETS[0].focus * 60);
  const [sessions, setSessions] = useState(0);
  const pomIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Visualizer bars
  const [bars, setBars] = useState(() => Array.from({ length: 20 }, () => Math.random() * 40 + 10));

  useEffect(() => {
    db.playlists.toCollection().first().then(pl => {
      if (pl?.tracks?.length) setTracks(pl.tracks);
    });
  }, []);

  // Animate visualizer when playing
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setBars(prev => prev.map(b => {
        const delta = (Math.random() - 0.5) * 20;
        return Math.max(5, Math.min(80, b + delta));
      }));
    }, 150);
    return () => clearInterval(id);
  }, [playing]);

  // Audio events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setProgress(audio.currentTime);
    const onDuration = () => setDuration(audio.duration);
    const onEnded = () => {
      if (loop) { audio.play(); return; }
      if (currentIdx < tracks.length - 1) next();
      else setPlaying(false);
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onDuration);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onDuration);
      audio.removeEventListener('ended', onEnded);
    };
  }, [currentIdx, loop, tracks.length]);

  const loadTrack = useCallback((idx: number, autoplay = false) => {
    const t = tracks[idx];
    if (!t || !audioRef.current) return;
    if (t.dataUrl) audioRef.current.src = t.dataUrl;
    setCurrentIdx(idx);
    setProgress(0);
    if (autoplay) {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  }, [tracks]);

  const togglePlay = () => {
    if (!audioRef.current || tracks.length === 0) return;
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const next = () => {
    const idx = (currentIdx + 1) % tracks.length;
    loadTrack(idx, true);
  };

  const prev = () => {
    const idx = (currentIdx - 1 + tracks.length) % tracks.length;
    loadTrack(idx, true);
  };

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    if (audioRef.current) audioRef.current.currentTime = t;
    setProgress(t);
  };

  const changeVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const newTracks: Track[] = await Promise.all(files.map(f => new Promise<Track>((res) => {
      const reader = new FileReader();
      reader.onload = ev => res({ id: generateId(), name: f.name.replace(/\.[^.]+$/, ''), dataUrl: ev.target?.result as string });
      reader.readAsDataURL(f);
    })));
    const merged = [...tracks, ...newTracks];
    setTracks(merged);
    const pl: Playlist = { name: 'My Playlist', tracks: merged, createdAt: new Date().toISOString() };
    const existing = await db.playlists.toCollection().first();
    if (existing?.id) await db.playlists.update(existing.id, pl);
    else await db.playlists.add(pl);
    if (tracks.length === 0) loadTrack(0, false);
  };

  // Pomodoro
  const startPomodoro = () => {
    setPhase('focus');
    setTimeLeft(preset.focus * 60);
    pomIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (phase === 'focus') {
            setPhase('break');
            setSessions(s => s + 1);
            awardXP(50);
            return preset.breakTime * 60;
          } else {
            setPhase('idle');
            clearInterval(pomIntervalRef.current!);
            return preset.focus * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopPomodoro = () => {
    setPhase('idle');
    setTimeLeft(preset.focus * 60);
    if (pomIntervalRef.current) clearInterval(pomIntervalRef.current);
  };

  useEffect(() => () => { if (pomIntervalRef.current) clearInterval(pomIntervalRef.current); }, []);

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const currentTrack = tracks[currentIdx];

  const phaseColor = phase === 'focus' ? '#00d4ff' : phase === 'break' ? '#39ff14' : '#9d4edd';
  const pomProgress = phase === 'focus'
    ? 1 - timeLeft / (preset.focus * 60)
    : phase === 'break'
    ? 1 - timeLeft / (preset.breakTime * 60)
    : 0;

  return (
    <div className={`min-h-full pb-6 relative transition-all duration-500 ${focusMode ? 'opacity-80' : ''}`}>
      <audio ref={audioRef} />

      {/* Aura particle background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {playing && PARTICLES.map(p => (
          <motion.div
            key={p.id}
            className="particle"
            style={{
              left: `${p.x}%`,
              bottom: 0,
              width: p.size,
              height: p.size,
              background: p.color,
              boxShadow: `0 0 4px ${p.color}`,
            }}
            animate={{ y: [0, -window.innerHeight - 100], opacity: [0, 0.8, 0] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}

        {/* Shifting gradient aura */}
        {playing && (
          <motion.div
            className="absolute inset-0"
            animate={{
              background: [
                'radial-gradient(ellipse at 30% 80%, #00d4ff08 0%, transparent 60%)',
                'radial-gradient(ellipse at 70% 80%, #9d4edd08 0%, transparent 60%)',
                'radial-gradient(ellipse at 50% 80%, #39ff1408 0%, transparent 60%)',
                'radial-gradient(ellipse at 30% 80%, #00d4ff08 0%, transparent 60%)',
              ]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="px-4 pt-6 pb-3 border-b border-system-border flex items-center justify-between">
          <div>
            <div className="system-font text-system-neon/60 text-xs tracking-widest mb-1">AUDIO SYSTEM</div>
            <h1 className="system-font text-white text-xl font-bold">SHADOW PLAYER</h1>
          </div>
          <button onClick={() => setFocusMode(f => !f)}
            className={`btn-system text-xs py-2 px-3 ${focusMode ? 'border-purple-400 text-purple-400' : ''}`}>
            {focusMode ? 'EXIT FOCUS' : 'FOCUS MODE'}
          </button>
        </div>

        {/* Tab toggle */}
        <div className="flex px-4 mt-4 gap-2">
          {(['player', 'pomodoro'] as const).map(t => (
            <button key={t} onClick={() => setPomTab(t)}
              className={`flex-1 py-2 system-font text-xs rounded border transition-all uppercase ${
                pomTab === t ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'
              }`}>{t}</button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {pomTab === 'player' && (
            <motion.div key="player" className="px-4 mt-4 space-y-4"
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>

              {/* Now playing */}
              <div className="system-panel p-6 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10"
                  style={{ background: 'radial-gradient(ellipse at center, #9d4edd, transparent 70%)' }} />

                {/* Visualizer */}
                <div className="flex items-end justify-center gap-0.5 h-16 mb-6 relative z-10">
                  {bars.map((h, i) => (
                    <motion.div key={i}
                      className="w-2 rounded-sm"
                      style={{
                        height: playing ? h : 4,
                        background: `linear-gradient(to top, #9d4edd, #00d4ff)`,
                        opacity: playing ? 0.8 : 0.2,
                      }}
                      transition={{ duration: 0.15 }}
                    />
                  ))}
                </div>

                {/* Track info */}
                <div className="relative z-10">
                  {currentTrack ? (
                    <>
                      <div className="system-font text-white font-bold text-lg mb-1 truncate px-4">
                        {currentTrack.name}
                      </div>
                      <div className="mono-font text-white/30 text-xs">
                        Track {currentIdx + 1} of {tracks.length}
                      </div>
                    </>
                  ) : (
                    <div className="text-white/20 system-font text-sm">NO TRACK LOADED</div>
                  )}
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-1">
                <input type="range" min="0" max={duration || 1} step="0.1"
                  value={progress} onChange={seek} className="w-full" style={{ accentColor: '#00d4ff' }} />
                <div className="flex justify-between mono-font text-white/30 text-xs">
                  <span>{fmtTime(Math.floor(progress))}</span>
                  <span>{fmtTime(Math.floor(duration))}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between px-4">
                <button onClick={prev} className="p-3 text-white/40 hover:text-white transition-colors">
                  <SkipBack size={22} />
                </button>
                <motion.button
                  onClick={togglePlay}
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #00d4ff, #9d4edd)',
                    boxShadow: playing ? '0 0 30px #00d4ff44, 0 0 60px #9d4edd22' : '0 0 10px #00d4ff22',
                  }}
                  whileTap={{ scale: 0.92 }}
                  animate={playing ? { boxShadow: ['0 0 20px #00d4ff44', '0 0 40px #9d4edd66', '0 0 20px #00d4ff44'] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {playing ? <Pause size={26} className="text-black" /> : <Play size={26} className="text-black ml-1" />}
                </motion.button>
                <button onClick={next} className="p-3 text-white/40 hover:text-white transition-colors">
                  <SkipForward size={22} />
                </button>
              </div>

              {/* Volume + Loop */}
              <div className="flex items-center gap-3">
                <button onClick={() => setMuted(m => !m)} className="text-white/40 hover:text-white transition-colors">
                  {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <input type="range" min="0" max="1" step="0.01"
                  value={muted ? 0 : volume} onChange={changeVolume}
                  className="flex-1" style={{ accentColor: '#9d4edd' }} />
                <button onClick={() => setLoop(l => !l)}
                  className={`p-1.5 rounded transition-colors ${loop ? 'text-system-neon' : 'text-white/30'}`}>
                  <Repeat size={16} />
                </button>
              </div>

              {/* Upload */}
              <label className="w-full btn-system py-3 flex items-center justify-center gap-2 cursor-pointer">
                <Upload size={14} />
                <span>UPLOAD TRACKS</span>
                <input type="file" accept="audio/*" multiple className="hidden" onChange={handleUpload} />
              </label>

              {/* Playlist */}
              {tracks.length > 0 && (
                <div className="system-panel overflow-hidden">
                  <div className="system-font text-xs text-white/40 tracking-widest px-4 py-3 border-b border-system-border">
                    PLAYLIST — {tracks.length} TRACKS
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {tracks.map((t, i) => (
                      <button key={t.id} onClick={() => loadTrack(i, true)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-system-border/50 transition-all ${
                          i === currentIdx ? 'bg-system-neon/5' : 'hover:bg-white/3'
                        }`}>
                        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                          i === currentIdx && playing ? 'bg-system-neon' : 'bg-white/10'
                        }`} style={i === currentIdx && playing ? { boxShadow: '0 0 4px #00d4ff' } : {}} />
                        <span className={`text-sm truncate ${i === currentIdx ? 'text-system-neon' : 'text-white/50'}`}>
                          {t.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {pomTab === 'pomodoro' && (
            <motion.div key="pomodoro" className="px-4 mt-4 space-y-4"
              initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>

              {/* Timer display */}
              <div className="system-panel p-8 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-5" style={{ background: `radial-gradient(ellipse at center, ${phaseColor}, transparent)` }} />

                {/* Circular progress */}
                <div className="relative w-40 h-40 mx-auto mb-6">
                  <svg className="progress-ring w-full h-full" viewBox="0 0 160 160">
                    <circle cx="80" cy="80" r="70" fill="none" stroke="#1a1a3e" strokeWidth="6" />
                    <motion.circle
                      cx="80" cy="80" r="70" fill="none"
                      stroke={phaseColor} strokeWidth="6" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 70}`}
                      strokeDashoffset={2 * Math.PI * 70 * (1 - pomProgress)}
                      transition={{ duration: 0.5 }}
                      style={{ filter: `drop-shadow(0 0 8px ${phaseColor})` }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="system-font text-4xl font-black text-white">{fmtTime(timeLeft)}</div>
                    <div className="system-font text-xs mt-1" style={{ color: phaseColor }}>
                      {phase === 'idle' ? 'READY' : phase === 'focus' ? 'FOCUS' : 'BREAK'}
                    </div>
                  </div>
                </div>

                <div className="mono-font text-white/30 text-sm">Sessions completed: <span className="text-system-neon">{sessions}</span></div>
                <div className="mono-font text-white/20 text-xs mt-1">+50 XP per focus session</div>
              </div>

              {/* Presets */}
              <div className="flex gap-2">
                {PRESETS.map(p => (
                  <button key={p.label} onClick={() => { setPreset(p); setTimeLeft(p.focus * 60); stopPomodoro(); }}
                    className={`flex-1 py-3 system-font text-xs rounded border transition-all ${
                      preset.label === p.label ? 'border-system-neon text-system-neon bg-system-neon/10' : 'border-system-border text-white/30'
                    }`}>{p.label}</button>
                ))}
              </div>

              {/* Controls */}
              {phase === 'idle' ? (
                <button onClick={startPomodoro}
                  className="w-full py-4 system-font text-sm tracking-widest rounded transition-all active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #00d4ff22, #9d4edd22)', border: '1px solid #00d4ff44', color: '#00d4ff' }}>
                  INITIATE FOCUS SESSION →
                </button>
              ) : (
                <button onClick={stopPomodoro} className="w-full btn-system-danger btn-system py-4">
                  ABORT SESSION
                </button>
              )}

              {/* Phase indicator */}
              <div className="grid grid-cols-2 gap-3">
                <div className="stat-card text-center">
                  <div className="mono-font text-white/30 text-xs mb-1">FOCUS</div>
                  <div className="system-font text-white font-bold">{preset.focus}m</div>
                </div>
                <div className="stat-card text-center">
                  <div className="mono-font text-white/30 text-xs mb-1">BREAK</div>
                  <div className="system-font text-system-green font-bold">{preset.breakTime}m</div>
                </div>
              </div>

              <div className="system-panel p-4">
                <div className="system-font text-xs text-white/40 tracking-widest mb-3">SYSTEM PROTOCOL</div>
                <div className="space-y-2 text-sm text-white/40">
                  <div className="flex gap-2"><span style={{ color: '#00d4ff' }}>▸</span> Focus block = full concentration, zero distractions</div>
                  <div className="flex gap-2"><span style={{ color: '#39ff14' }}>▸</span> Break = physical reset, no screens</div>
                  <div className="flex gap-2"><span style={{ color: '#ffd700' }}>▸</span> Each session awards 50 XP to your profile</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
