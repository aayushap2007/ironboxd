import React, { useMemo, useState } from 'react';
import {
  Pencil,
  Check,
  X,
  Flame,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { UserProfile, Workout } from '../types';
import { MUSCLE_BY_ID, POSTER_THEMES } from '../data/muscles';
import {
  buildCalendarDays,
  computeStreaks,
  getTodayISO,
} from '../utils/dates';

interface ProfileViewProps {
  workouts: Workout[];
  profile: UserProfile | null;
  userDisplayName: string;
  userPhotoURL: string | null;
  isPreview: boolean;
  onSaveProfile: (patch: Pick<UserProfile, 'displayName' | 'handle' | 'bio'>) => Promise<void>;
  onSelectWorkout: (w: Workout) => void;
  onOpenLogForDate: (dateISO: string) => void;
}

export function sanitizeHandle(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40);
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  workouts,
  profile,
  userDisplayName,
  userPhotoURL,
  isPreview,
  onSaveProfile,
  onSelectWorkout,
  onOpenLogForDate,
}) => {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile?.displayName || userDisplayName || 'athlete');
  const [draftHandle, setDraftHandle] = useState(sanitizeHandle(profile?.handle || 'athlete'));
  const [draftBio, setDraftBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);

  // Percentage toggle states for This Year / This Month / This Week counters
  const [showYearPct, setShowYearPct] = useState(false);
  const [showMonthPct, setShowMonthPct] = useState(false);
  const [showWeekPct, setShowWeekPct] = useState(false);

  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const todayISO = getTodayISO();
  const [selectedIso, setSelectedIso] = useState<string>(todayISO);

  const summary = useMemo(() => {
    const streaks = computeStreaks(workouts.map((w) => w.date));
    const uniqueDates = new Set(workouts.map((w) => w.date));

    const currentYear = now.getFullYear();
    const currentYearStr = `${currentYear}-`;
    const totalDaysInYear = isLeapYear(currentYear) ? 366 : 365;
    const yearDaysLogged = Array.from(uniqueDates).filter((d) =>
      d.startsWith(currentYearStr)
    ).length;
    const yearPct = Math.round((yearDaysLogged / totalDaysInYear) * 100);

    const currentMonthStr = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}-`;
    const totalDaysInMonth = new Date(currentYear, now.getMonth() + 1, 0).getDate();
    const monthDaysLogged = Array.from(uniqueDates).filter((d) =>
      d.startsWith(currentMonthStr)
    ).length;
    const monthPct = Math.round((monthDaysLogged / totalDaysInMonth) * 100);

    // Current calendar week (Mon–Sun)
    const todayNoon = new Date(currentYear, now.getMonth(), now.getDate(), 12, 0, 0);
    const dow = todayNoon.getDay(); // 0=Sun..6=Sat
    const diffFromMon = dow === 0 ? -6 : 1 - dow;
    const weekDates: string[] = [];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(todayNoon);
      dt.setDate(todayNoon.getDate() + diffFromMon + i);
      weekDates.push(
        `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
          dt.getDate()
        ).padStart(2, '0')}`
      );
    }
    const weekDaysLogged = weekDates.filter((d) => uniqueDates.has(d)).length;
    const weekPct = Math.round((weekDaysLogged / 7) * 100);

    return {
      streaks,
      yearDaysLogged,
      totalDaysInYear,
      yearPct,
      monthDaysLogged,
      totalDaysInMonth,
      monthPct,
      weekDaysLogged,
      weekPct,
    };
  }, [workouts, now.getFullYear(), now.getMonth(), now.getDate()]);

  const workoutsByDate = useMemo(() => {
    const m = new Map<string, Workout[]>();
    for (const w of workouts) {
      if (!m.has(w.date)) m.set(w.date, []);
      m.get(w.date)!.push(w);
    }
    return m;
  }, [workouts]);

  const calendarDays = useMemo(() => buildCalendarDays(calYear, calMonth), [calYear, calMonth]);
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    const dt = new Date(calYear, calMonth + delta, 1);
    setCalYear(dt.getFullYear());
    setCalMonth(dt.getMonth());
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveProfile({
        displayName: draftName.trim().slice(0, 80) || 'athlete',
        handle: sanitizeHandle(draftHandle),
        bio: draftBio.trim().slice(0, 240),
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const shownName = profile?.displayName || userDisplayName || 'sample athlete';
  const shownHandle = sanitizeHandle(profile?.handle || 'sample.athlete');
  const shownBio = profile?.bio || 'keeping a clean log of every session.';

  return (
    <div className="space-y-5 max-w-[920px] mx-auto">
      {/* Radiant Glass Profile Header */}
      <div className="glass-panel-warm rounded-[32px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex items-start gap-4 min-w-0">
          {userPhotoURL ? (
            <img
              src={userPhotoURL}
              alt={shownName}
              className="h-16 w-16 rounded-full border-2 border-white/25 object-cover shrink-0 shadow-xl"
            />
          ) : (
            <div className="glass-subcard flex h-16 w-16 shrink-0 items-center justify-center rounded-full font-display text-2xl font-bold text-white">
              {shownName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            {editing ? (
              <div className="space-y-2.5 max-w-sm animate-expand">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Display name"
                  maxLength={80}
                  className="w-full rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-sm text-white focus:border-orange-300 focus:outline-none backdrop-blur-md"
                />
                <div>
                  <div className="flex items-center rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 focus-within:border-orange-300 backdrop-blur-md">
                    <span className="text-sm text-white/50 mr-0.5">@</span>
                    <input
                      type="text"
                      value={draftHandle}
                      onChange={(e) => setDraftHandle(sanitizeHandle(e.target.value))}
                      placeholder="username"
                      maxLength={40}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      className="w-full bg-transparent text-sm text-white lowercase focus:outline-none"
                    />
                  </div>
                  <p className="mt-1 pl-2 text-[10px] text-white/65">
                    lowercase letters, numbers, . _ - only
                  </p>
                </div>
                <textarea
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  rows={2}
                  maxLength={240}
                  placeholder="Short bio (optional)"
                  className="w-full resize-none rounded-2xl border border-white/20 bg-black/45 px-3.5 py-2 text-xs text-white focus:border-orange-300 focus:outline-none backdrop-blur-md"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="btn-glass-white inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-bold"
                  >
                    <Check className="h-3.5 w-3.5" /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="btn-glass-smoke inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs"
                  >
                    <X className="h-3.5 w-3.5" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {shownName}
                  </h2>
                  {shownHandle && (
                    <span className="rounded-full bg-black/30 border border-white/15 px-2.5 py-0.5 text-[11px] font-medium text-orange-100 lowercase">
                      @{shownHandle}
                    </span>
                  )}
                  {!isPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftName(shownName);
                        setDraftHandle(shownHandle);
                        setDraftBio(profile?.bio || '');
                        setEditing(true);
                      }}
                      className="btn-glass-smoke rounded-full p-1.5"
                      aria-label="Edit profile"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-white/75 max-w-md">{shownBio}</p>
              </>
            )}
          </div>
        </div>

        {/* Streak Pill (no Likes counter!) */}
        <div className="glass-subcard rounded-[24px] px-5 py-3 text-center w-full sm:w-auto self-stretch sm:self-center shrink-0">
          <div className="font-display text-2xl font-bold text-emerald-300 tabular-nums inline-flex items-center gap-1.5">
            <Flame className="h-5 w-5 text-emerald-400" />
            {summary.streaks.current}
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-widest text-white/60">
            Streak · Best {summary.streaks.longest}d
          </div>
        </div>
      </div>

      {/* Interactive Toggle Counters: This Year / This Month / This Week (tap to toggle %!) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => setShowYearPct((v) => !v)}
          className="glass-panel interactive-3d group rounded-[28px] p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
          title="Tap to toggle percentage"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              This Year
            </span>
            <span className="rounded-full bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-dim group-hover:text-orange-300 transition-colors">
              {showYearPct ? 'days' : '%'}
            </span>
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-white tabular-nums transition-all">
            {showYearPct ? (
              <span className="text-orange-300">{summary.yearPct}%</span>
            ) : (
              <>
                {summary.yearDaysLogged}
                <span className="text-lg font-medium text-dim">
                  /{summary.totalDaysInYear}
                </span>
              </>
            )}
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all duration-500"
              style={{ width: `${Math.max(summary.yearPct > 0 ? 4 : 0, summary.yearPct)}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowMonthPct((v) => !v)}
          className="glass-panel interactive-3d group rounded-[28px] p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
          title="Tap to toggle percentage"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              This Month
            </span>
            <span className="rounded-full bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-dim group-hover:text-orange-300 transition-colors">
              {showMonthPct ? 'days' : '%'}
            </span>
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-white tabular-nums transition-all">
            {showMonthPct ? (
              <span className="text-orange-300">{summary.monthPct}%</span>
            ) : (
              <>
                {summary.monthDaysLogged}
                <span className="text-lg font-medium text-dim">
                  /{summary.totalDaysInMonth}
                </span>
              </>
            )}
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-300 transition-all duration-500"
              style={{ width: `${Math.max(summary.monthPct > 0 ? 4 : 0, summary.monthPct)}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowWeekPct((v) => !v)}
          className="glass-panel interactive-3d group rounded-[28px] p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
          title="Tap to toggle percentage"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              This Week
            </span>
            <span className="rounded-full bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-dim group-hover:text-emerald-300 transition-colors">
              {showWeekPct ? 'days' : '%'}
            </span>
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-white tabular-nums transition-all">
            {showWeekPct ? (
              <span className="text-emerald-300">{summary.weekPct}%</span>
            ) : (
              <>
                {summary.weekDaysLogged}
                <span className="text-lg font-medium text-dim">/7</span>
              </>
            )}
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-500"
              style={{ width: `${Math.max(summary.weekPct > 0 ? 4 : 0, summary.weekPct)}%` }}
            />
          </div>
        </button>
      </div>

      {/* Brought Back: Rounded Interactive Month Calendar (replaces 16-week grid!) */}
      <div className="glass-panel rounded-[32px] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h3 className="font-display text-base font-bold text-white">{monthLabel}</h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCalYear(now.getFullYear());
                setCalMonth(now.getMonth());
              }}
              className="btn-glass-smoke rounded-full px-3.5 py-1 text-xs font-medium"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="btn-glass-smoke rounded-full p-1.5"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="btn-glass-smoke rounded-full p-1.5"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-white/8 bg-black/25 text-center text-[10px] font-semibold uppercase tracking-widest text-dim">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-2.5">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-white/[0.06]">
          {calendarDays.map((cell) => {
            const items = workoutsByDate.get(cell.iso) || [];
            const isToday = cell.iso === todayISO;
            const isSelected = cell.iso === selectedIso;
            return (
              <div
                key={cell.iso}
                onClick={() => setSelectedIso(cell.iso)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedIso(cell.iso);
                  }
                }}
                className={`group min-h-[56px] sm:min-h-[96px] p-1.5 sm:p-2 transition-colors flex flex-col cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-orange-300 ${
                  cell.inMonth ? 'hover:bg-white/[0.04]' : 'opacity-30'
                } ${
                  isToday
                    ? 'bg-orange-500/[0.12] ring-1 ring-inset ring-orange-400/55'
                    : isSelected
                    ? 'sm:bg-transparent bg-white/[0.07] sm:ring-0 ring-1 ring-inset ring-white/25'
                    : ''
                }`}
              >
                <div className="flex items-center justify-center sm:justify-between">
                  <span
                    className={`text-[11px] font-semibold tabular-nums ${
                      isToday ? 'text-orange-300' : isSelected ? 'text-white' : 'text-muted'
                    }`}
                  >
                    {cell.day}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenLogForDate(cell.iso);
                    }}
                    className="hidden sm:inline-flex rounded-full p-0.5 text-dim opacity-0 group-hover:opacity-100 hover:bg-orange-500/20 hover:text-orange-300 transition"
                    title={`Log on ${cell.iso}`}
                    aria-label={`Log on ${cell.iso}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Mobile: crisp glowing tinted dots — zero mid-word clipping */}
                {items.length > 0 && (
                  <div className="mt-auto pt-1 flex sm:hidden items-center justify-center flex-wrap gap-1">
                    {items.slice(0, 3).map((w) => {
                      const theme = POSTER_THEMES[w.posterTheme] || POSTER_THEMES.ember;
                      return (
                        <span
                          key={w.id}
                          className="h-2 w-2 rounded-full ring-1 ring-white/20"
                          style={{
                            backgroundColor: theme.accent,
                            boxShadow: `0 0 8px ${theme.accent}aa`,
                          }}
                          title={w.title}
                        />
                      );
                    })}
                    {items.length > 3 && (
                      <span className="text-[8px] font-bold text-orange-200 leading-none">
                        +{items.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {/* Desktop: full readable workout pills */}
                <div className="hidden sm:block mt-1 space-y-1 flex-1">
                  {items.map((w) => {
                    const theme = POSTER_THEMES[w.posterTheme] || POSTER_THEMES.ember;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectWorkout(w);
                        }}
                        className="w-full rounded-xl px-2 py-1 text-left transition-all border border-white/12 hover:border-orange-400/70 backdrop-blur-sm"
                        style={{ background: `${theme.accent}24` }}
                      >
                        <span className="line-clamp-2 text-[10px] font-semibold leading-tight text-white">
                          {w.title}
                        </span>
                        <div className="mt-1 flex flex-wrap gap-0.5">
                          {w.muscles.slice(0, 4).map((m) => (
                            <span
                              key={m}
                              className="h-1.5 w-1.5 rounded-full bg-orange-400"
                              title={MUSCLE_BY_ID[m]?.label}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Selected Day Details Drawer (tapping any day reveals full titles cleanly) */}
        <div className="sm:hidden border-t border-white/10 bg-black/35 px-4 py-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-white">
              {new Date(`${selectedIso}T12:00:00`).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
              {selectedIso === todayISO && (
                <span className="ml-2 rounded-full bg-orange-500/20 border border-orange-400/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-orange-200">
                  Today
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => onOpenLogForDate(selectedIso)}
              className="btn-glass-smoke inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
            >
              <Plus className="h-3 w-3" /> Log
            </button>
          </div>
          {(workoutsByDate.get(selectedIso) || []).length === 0 ? (
            <p className="text-xs text-dim">No workouts logged on this day.</p>
          ) : (
            <div className="space-y-2">
              {(workoutsByDate.get(selectedIso) || []).map((w) => {
                const theme = POSTER_THEMES[w.posterTheme] || POSTER_THEMES.ember;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onSelectWorkout(w)}
                    className="w-full flex items-center justify-between gap-3 rounded-2xl border border-white/12 px-3.5 py-2.5 text-left transition hover:border-orange-400/60"
                    style={{ background: `${theme.accent}20` }}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-white truncate">
                        {w.title}
                      </p>
                      <p className="text-[11px] text-white/70 truncate">
                        {w.muscles.map((m) => MUSCLE_BY_ID[m]?.label || m).join(' · ')}
                      </p>
                    </div>
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: theme.accent }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
