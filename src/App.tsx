import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Unsubscribe,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Plus,
  BookOpen,
  Dumbbell,
  User as UserIcon,
  LogOut,
  LogIn,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  X,
  Calendar,
} from 'lucide-react';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './firebase';
import {
  ActiveTab,
  MuscleId,
  PlannedExercise,
  UserProfile,
  WeekdayKey,
  Workout,
} from './types';
import {
  WEEKDAYS,
  WEEKDAY_LABEL,
  buildEmptyPlanDays,
  buildSamplePlanDays,
  buildSamplePreviewWorkouts,
  getWeekdayKeyFromISO,
  inferCategoriesFromMuscles,
} from './data/muscles';
import { getTodayISO } from './utils/dates';
import { BrandLogo } from './components/BrandLogo';
import { DiaryView } from './components/DiaryView';
import { WorkoutPlanView } from './components/WorkoutPlanView';
import { ProfileView, sanitizeHandle } from './components/ProfileView';
import { LogWorkoutModal } from './components/LogWorkoutModal';
import { WorkoutDetailModal } from './components/WorkoutDetailModal';
import { SlidingPillTabs } from './components/SlidingPillTabs';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
  { id: 'workout', label: 'Workout', icon: <Dumbbell className="h-[18px] w-[18px]" /> },
  { id: 'diary', label: 'Diary', icon: <BookOpen className="h-[18px] w-[18px]" /> },
  { id: 'profile', label: 'Profile', icon: <UserIcon className="h-[18px] w-[18px]" /> },
];

function getNextDateForWeekday(targetKey: WeekdayKey): string {
  const map: Record<WeekdayKey, number> = {
    sun: 0,
    mon: 1,
    tue: 2,
    wed: 3,
    thu: 4,
    fri: 5,
    sat: 6,
  };
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  const targetDow = map[targetKey];
  const diff = targetDow - now.getDay();
  const delta = diff > 0 ? diff - 7 : diff;
  now.setDate(now.getDate() + delta);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeWorkoutDoc(id: string, raw: Record<string, unknown>): Workout {
  const muscles = Array.isArray(raw.muscles) ? (raw.muscles as MuscleId[]) : [];
  const rawCats = Array.isArray(raw.categories) ? raw.categories : null;
  const rawTheme = String(raw.posterTheme || 'ember');
  const legacyThemeMap: Record<string, Workout['posterTheme']> = {
    violet: 'ember',
    coral: 'lava',
    sky: 'copper',
    emerald: 'bronze',
    indigo: 'obsidian',
    rose: 'crimson',
    cobalt: 'copper',
    teal: 'bronze',
    slate: 'graphite',
    gold: 'amber',
  };
  const validThemes = new Set([
    'ember',
    'amber',
    'copper',
    'lava',
    'graphite',
    'bronze',
    'crimson',
    'obsidian',
  ]);
  const mappedTheme = validThemes.has(rawTheme)
    ? (rawTheme as Workout['posterTheme'])
    : legacyThemeMap[rawTheme] || 'ember';

  const cardioMins =
    typeof raw.cardioMinutes === 'number' && raw.cardioMinutes > 0
      ? raw.cardioMinutes
      : null;

  return {
    id,
    ownerId: String(raw.ownerId || ''),
    date: String(raw.date || getTodayISO()),
    title: String(raw.title || 'Workout'),
    categories: rawCats?.length
      ? (rawCats as Workout['categories'])
      : inferCategoriesFromMuscles(muscles),
    muscles,
    cardioMinutes: cardioMins,
    liked: Boolean(raw.liked),
    notes:
      typeof raw.notes === 'string'
        ? raw.notes
        : typeof raw.review === 'string'
        ? raw.review
        : '',
    posterTheme: mappedTheme,
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

function normalizePlanDays(
  raw: Record<string, unknown> | undefined
): Record<WeekdayKey, PlannedExercise[]> {
  const empty = buildEmptyPlanDays();
  if (!raw || typeof raw !== 'object') return empty;
  for (const w of WEEKDAYS) {
    const arr = raw[w.key];
    if (Array.isArray(arr)) {
      empty[w.key] = arr
        .filter((x): x is PlannedExercise => Boolean(x && typeof x === 'object' && 'name' in x && 'muscle' in x))
        .slice(0, 30);
    }
  }
  return empty;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [userPlanDays, setUserPlanDays] = useState<Record<WeekdayKey, PlannedExercise[]>>(
    buildEmptyPlanDays()
  );
  const [dataLoading, setDataLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>('workout');
  const [tabDir, setTabDir] = useState<number>(1);
  const [muscleFilter, setMuscleFilter] = useState<MuscleId | 'all'>('all');

  const [logOpen, setLogOpen] = useState(false);
  const [logInitialDate, setLogInitialDate] = useState<string>(getTodayISO());
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [repeatTemplate, setRepeatTemplate] = useState<Workout | null>(null);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null);

  const [bannerError, setBannerError] = useState<string | null>(null);
  const [showBrowserSignInLink, setShowBrowserSignInLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const standaloneUrl = useMemo(() => {
    try {
      const u = new URL(window.location.href);
      if (u.hostname === '127.0.0.1') u.hostname = 'localhost';
      return u.toString();
    } catch {
      return '';
    }
  }, []);

  const isEmbedded = useMemo(() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  const switchTab = (tab: ActiveTab) => {
    if (tab === activeTab) return;
    const prevIdx = NAV_ITEMS.findIndex((i) => i.id === activeTab);
    const nextIdx = NAV_ITEMS.findIndex((i) => i.id === tab);
    setTabDir(nextIdx >= prevIdx ? 1 : -1);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.hostname === '127.0.0.1') {
      url.hostname = 'localhost';
      window.location.replace(url.toString());
    }
  }, []);

  useEffect(() => {
    let unsubWorkouts: Unsubscribe | null = null;
    let unsubProfile: Unsubscribe | null = null;
    let unsubPlan: Unsubscribe | null = null;

    const cleanupListeners = () => {
      unsubWorkouts?.();
      unsubWorkouts = null;
      unsubProfile?.();
      unsubProfile = null;
      unsubPlan?.();
      unsubPlan = null;
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanupListeners();
      setUser(nextUser);
      setAuthReady(true);
      setBannerError(null);

      if (!nextUser) {
        setWorkouts([]);
        setProfile(null);
        setUserPlanDays(buildEmptyPlanDays());
        setDataLoading(false);
        return;
      }

      setDataLoading(true);
      const workoutsQuery = query(
        collection(db, 'workouts'),
        where('ownerId', '==', nextUser.uid)
      );

      unsubWorkouts = onSnapshot(
        workoutsQuery,
        (snap) => {
          const list: Workout[] = snap.docs.map((d) =>
            normalizeWorkoutDoc(d.id, d.data() as Record<string, unknown>)
          );
          list.sort((a, b) =>
            a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt.localeCompare(a.createdAt)
          );
          setWorkouts(list);
          setDataLoading(false);
        },
        (err) => {
          setDataLoading(false);
          try {
            handleFirestoreError(err, OperationType.LIST, 'workouts');
          } catch (formatted) {
            setBannerError(err.message || 'Unable to load your workouts right now.');
            console.error(formatted);
          }
        }
      );

      unsubProfile = onSnapshot(
        doc(db, 'profiles', nextUser.uid),
        (snap) => {
          if (snap.exists()) {
            const raw = snap.data() as Partial<UserProfile>;
            setProfile({
              ownerId: nextUser.uid,
              displayName: raw.displayName || nextUser.displayName || 'athlete',
              handle: sanitizeHandle(raw.handle || ''),
              bio: raw.bio || '',
              favoriteWorkoutIds: Array.isArray(raw.favoriteWorkoutIds)
                ? raw.favoriteWorkoutIds.slice(0, 4)
                : [],
              updatedAt: raw.updatedAt || new Date().toISOString(),
            });
          } else {
            setProfile(null);
          }
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.GET, `profiles/${nextUser.uid}`);
          } catch (formatted) {
            console.error(formatted);
          }
        }
      );

      unsubPlan = onSnapshot(
        doc(db, 'workoutPlans', nextUser.uid),
        (snap) => {
          if (snap.exists()) {
            const raw = snap.data() as { days?: Record<string, unknown> };
            setUserPlanDays(normalizePlanDays(raw.days));
          } else {
            setUserPlanDays(buildEmptyPlanDays());
          }
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.GET, `workoutPlans/${nextUser.uid}`);
          } catch (formatted) {
            console.error(formatted);
          }
        }
      );
    });

    return () => {
      cleanupListeners();
      unsubAuth();
    };
  }, []);

  const ensureSignedIn = async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    try {
      setBannerError(null);
      setShowBrowserSignInLink(false);
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(`welcome, ${(cred.user.displayName?.split(' ')[0] || 'athlete').toLowerCase()}`);
      return cred.user;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        setShowBrowserSignInLink(true);
        setBannerError(
          isEmbedded
            ? 'Google Sign-In popup was blocked inside the preview frame. Open ironboxd in a browser tab to sign in.'
            : 'Sign-in popup could not complete. Try again or open the app in a browser tab.'
        );
      } else {
        setBannerError(err instanceof Error ? err.message : 'Sign-in failed.');
      }
      return null;
    }
  };

  const sampleWorkouts = useMemo(() => buildSamplePreviewWorkouts(), []);
  const samplePlanDays = useMemo(() => buildSamplePlanDays(), []);
  const isPreview = !user;
  const displayWorkouts = isPreview ? sampleWorkouts : workouts;
  const activePlanDays = isPreview ? samplePlanDays : userPlanDays;

  const selectedWorkout = useMemo(
    () => displayWorkouts.find((w) => w.id === selectedWorkoutId) || null,
    [displayWorkouts, selectedWorkoutId]
  );

  const openLogModal = (opts?: {
    date?: string;
    edit?: Workout | null;
    repeat?: Workout | null;
  }) => {
    setEditingWorkout(opts?.edit || null);
    setRepeatTemplate(opts?.repeat || null);
    setLogInitialDate(opts?.date || getTodayISO());
    setLogOpen(true);
  };

  const handleUpdatePlanDay = async (day: WeekdayKey, exercises: PlannedExercise[]) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const nextDays = {
      ...userPlanDays,
      [day]: exercises.slice(0, 30),
    };
    try {
      await setDoc(doc(db, 'workoutPlans', activeUser.uid), {
        ownerId: activeUser.uid,
        days: nextDays,
        updatedAt: new Date().toISOString(),
      });
      showToast('workout plan saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `workoutPlans/${activeUser.uid}`);
    }
  };

  const handleSaveWorkout = async (
    data: Omit<Workout, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser) {
      throw new Error('Sign in with Google to save your workout.');
    }

    const now = new Date().toISOString();
    const payload = {
      ownerId: activeUser.uid,
      date: data.date,
      title: data.title,
      categories: data.categories,
      muscles: data.muscles,
      cardioMinutes:
        typeof data.cardioMinutes === 'number' && data.cardioMinutes > 0
          ? data.cardioMinutes
          : null,
      liked: data.liked,
      notes: data.notes || '',
      posterTheme: data.posterTheme,
      updatedAt: now,
    };

    if (editingId) {
      try {
        await updateDoc(doc(db, 'workouts', editingId), payload);
        showToast('updated');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `workouts/${editingId}`);
      }
    } else {
      try {
        await addDoc(collection(db, 'workouts'), {
          ...payload,
          createdAt: now,
        });
        showToast('logged to diary');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'workouts');
      }
    }
  };

  const handleDeleteWorkout = async (w: Workout) => {
    if (isPreview) {
      await ensureSignedIn();
      return;
    }
    if (!window.confirm(`Delete "${w.title}" from ${w.date}?`)) return;
    try {
      await deleteDoc(doc(db, 'workouts', w.id));
      if (selectedWorkoutId === w.id) setSelectedWorkoutId(null);
      showToast('deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `workouts/${w.id}`);
    }
  };

  const handleSaveProfile = async (
    patch: Pick<UserProfile, 'displayName' | 'handle' | 'bio'>
  ) => {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return;
    const next: UserProfile = {
      ownerId: activeUser.uid,
      displayName: patch.displayName,
      handle: sanitizeHandle(patch.handle),
      bio: patch.bio,
      favoriteWorkoutIds: profile?.favoriteWorkoutIds || [],
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'profiles', activeUser.uid), next);
      showToast('profile updated');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `profiles/${activeUser.uid}`);
    }
  };

  const todayISO = getTodayISO();
  const todayLabel = WEEKDAY_LABEL[getWeekdayKeyFromISO(todayISO)];
  const shownDisplayName = profile?.displayName || user?.displayName || 'sample athlete';
  const shownHandle = sanitizeHandle(profile?.handle || (user ? '' : 'sample.athlete'));

  const isStaticWorkout = activeTab === 'workout';

  return (
    <div
      className={`relative flex overflow-x-clip ${
        isStaticWorkout ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Floating warm ambient orbs behind glassmorphism panels */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div
          className="animate-orb absolute -top-24 right-[-6%] h-[480px] w-[480px] rounded-full blur-[120px] opacity-40"
          style={{ background: 'radial-gradient(circle, #ff7a18 0%, #8a3406 55%, transparent 78%)' }}
        />
        <div
          className="animate-orb absolute bottom-[-10%] left-[8%] h-[420px] w-[420px] rounded-full blur-[130px] opacity-30"
          style={{
            animationDelay: '-6s',
            background: 'radial-gradient(circle, #e06110 0%, #5c2205 60%, transparent 80%)',
          }}
        />
        <div
          className="absolute top-[42%] left-[44%] h-[280px] w-[280px] rounded-full blur-[110px] opacity-15"
          style={{ background: 'radial-gradient(circle, #22e58b 0%, transparent 75%)' }}
        />
      </div>

      {/* DESKTOP LEFT VERTICAL GLASS ICON SIDEBAR RAIL (signature reference layout) */}
      <aside className="hidden md:flex fixed left-4 top-4 bottom-4 z-40 w-[68px] glass-panel rounded-[32px] flex-col items-center justify-between py-4">
        <button
          type="button"
          onClick={() => switchTab('workout')}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 rounded-2xl"
          title="ironboxd"
        >
          <BrandLogo compact />
        </button>

        <nav className="flex flex-col items-center gap-2.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                title={item.label}
                aria-label={item.label}
                className={`relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${
                  active
                    ? 'btn-3d-orange'
                    : 'text-muted hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {item.icon}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2">
          {user && (
            <button
              type="button"
              onClick={() => {
                signOut(auth);
                setSelectedWorkoutId(null);
                showToast('signed out');
              }}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-dim hover:bg-white/[0.08] hover:text-white transition"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </aside>

      {/* MAIN SHELL */}
      <div
        className={`flex-1 flex flex-col min-w-0 md:pl-[100px] ${
          isStaticWorkout ? 'min-h-0 h-full overflow-hidden' : ''
        }`}
      >
        {/* Top Frosted Glass Header with seamless opaque mobile backing */}
        <header className="sticky top-0 shrink-0 z-30 bg-[#090604] md:bg-transparent md:bg-gradient-to-b md:from-[#090604] md:via-[#090604]/92 md:to-transparent md:backdrop-blur-md px-4 pt-3 pb-2 sm:px-6 md:pt-3 md:pb-2 shadow-[0_12px_24px_-14px_rgba(9,6,4,0.98)] md:shadow-none">
          <div className="mx-auto max-w-[1140px] rounded-full border border-white/[0.12] bg-[#140e0b] md:bg-[#120d0a]/90 md:backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,238,220,0.14),0_16px_38px_-18px_rgba(0,0,0,0.92)] px-4 sm:px-5 py-2 flex items-center justify-between gap-3">
            {/* Left: Mobile logo OR desktop weekday pill */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => switchTab('workout')}
                className="md:hidden focus:outline-none shrink-0"
              >
                <BrandLogo />
              </button>
              <div className="hidden md:flex items-center gap-2.5">
                <span className="font-display text-lg font-bold tracking-tight text-white lowercase">
                  iron<span className="text-orange-400">boxd</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 text-[11px] font-medium text-muted">
                  <Calendar className="h-3 w-3 text-orange-400" />
                  {todayLabel}
                </span>
              </div>
            </div>

            {/* Right: Profile pill + + Log */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => switchTab('profile')}
                className="hidden sm:flex items-center gap-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 pl-1.5 pr-3.5 py-1 transition"
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={shownDisplayName}
                    className="h-7 w-7 rounded-full border border-white/20 object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500/25 border border-orange-400/40 text-xs font-bold text-orange-200">
                    {shownDisplayName.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="text-left leading-tight">
                  <span className="block text-xs font-semibold text-white max-w-[120px] truncate">
                    {shownDisplayName}
                  </span>
                  {shownHandle && (
                    <span className="block text-[10px] text-dim lowercase">@{shownHandle}</span>
                  )}
                </span>
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={ensureSignedIn}
                  aria-label="Sign In"
                  className="sm:hidden btn-glass-smoke inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                >
                  <LogIn className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => openLogModal({ date: todayISO })}
                className="btn-3d-orange inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Log
              </button>
            </div>
          </div>

          {/* Mobile 3-tab liquid-glass sliding pill bar */}
          <nav className="md:hidden mt-2" aria-label="Primary navigation">
            <SlidingPillTabs
              items={NAV_ITEMS.map((item) => ({
                id: item.id,
                ariaLabel: item.label,
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    {item.icon}
                    {item.label}
                  </span>
                ),
              }))}
              activeId={activeTab}
              onChange={(id) => switchTab(id as ActiveTab)}
              ariaLabel="Main tabs"
              className="w-full border border-white/[0.12] bg-[#140e0b] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.95)]"
              itemClassName="py-2 text-[11px] font-semibold"
            />
          </nav>
        </header>

        {/* Main Content */}
        <main
          className={`mx-auto w-full max-w-[1140px] flex-1 px-4 sm:px-6 ${
            isStaticWorkout
              ? 'min-h-0 flex flex-col pt-2 pb-2 sm:pt-3 sm:pb-3 overflow-hidden'
              : 'py-3 sm:py-4'
          }`}
        >
          {bannerError && (
            <div
              role="alert"
              className="animate-expand mb-3 shrink-0 flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-rose-500/40 bg-rose-500/12 backdrop-blur-md px-4 py-2.5 text-sm text-rose-100"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                <span>{bannerError}</span>
              </div>
              <div className="flex items-center gap-2">
                {showBrowserSignInLink && standaloneUrl && (
                  <a
                    href={standaloneUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass-white inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                  >
                    Open in Browser to Sign In <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setBannerError(null)}
                  className="text-rose-200 hover:text-white"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {authReady && !user && (
            <div className="animate-expand mb-2.5 shrink-0 glass-panel rounded-[26px] px-4 py-1.5 sm:px-5 sm:py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <p className="text-[11px] sm:text-sm text-ink leading-snug">
                <span className="font-semibold text-orange-300">sample preview</span>
                <span className="text-muted">
                  {' '}
                  — sign in with Google to save your own weekly plan and diary.
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {isEmbedded && standaloneUrl && (
                  <a
                    href={standaloneUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass-smoke inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium"
                  >
                    Open in Browser to Sign In <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={ensureSignedIn}
                  className="btn-glass-white rounded-full px-3.5 py-1 text-[11px] sm:text-xs font-bold"
                >
                  Sign in with Google
                </button>
              </div>
            </div>
          )}

          {dataLoading ? (
            <div className="py-24 text-center text-sm text-muted">loading your workouts…</div>
          ) : (
            <div
              key={activeTab}
              className={`${tabDir >= 0 ? 'animate-tab-right' : 'animate-tab-left'} ${
                isStaticWorkout ? 'flex-1 min-h-0 flex flex-col overflow-hidden' : ''
              }`}
            >
              {activeTab === 'diary' ? (
                <DiaryView
                  workouts={displayWorkouts}
                  isPreview={isPreview}
                  onSelectWorkout={(w) => setSelectedWorkoutId(w.id)}
                  onOpenLogForDate={(dateISO) => openLogModal({ date: dateISO })}
                  onEditWorkout={(w) => openLogModal({ edit: w })}
                  onDeleteWorkout={handleDeleteWorkout}
                  muscleFilter={muscleFilter}
                  onMuscleFilterChange={setMuscleFilter}
                />
              ) : activeTab === 'workout' ? (
                <WorkoutPlanView
                  planDays={activePlanDays}
                  onUpdateDay={handleUpdatePlanDay}
                  onLogDay={(dayKey) => openLogModal({ date: getNextDateForWeekday(dayKey) })}
                  isPreview={isPreview}
                />
              ) : (
                <ProfileView
                  workouts={displayWorkouts}
                  profile={profile}
                  userDisplayName={user?.displayName || 'sample athlete'}
                  userPhotoURL={user?.photoURL || null}
                  isPreview={isPreview}
                  onSaveProfile={handleSaveProfile}
                  onSelectWorkout={(w) => setSelectedWorkoutId(w.id)}
                  onOpenLogForDate={(dateISO) => openLogModal({ date: dateISO })}
                />
              )}
            </div>
          )}
        </main>

        <footer
          className={`px-4 sm:px-6 shrink-0 ${
            isStaticWorkout ? 'hidden sm:block pb-2.5 pt-1' : 'pb-6 pt-2'
          }`}
        >
          <div className="mx-auto max-w-[1140px] flex items-center justify-between text-xs text-dim px-2">
            <span className="lowercase">ironboxd · workout planner & diary</span>
            <span className="hidden sm:inline text-white/35">synced securely with Google</span>
          </div>
        </footer>
      </div>

      <LogWorkoutModal
        isOpen={logOpen}
        onClose={() => {
          setLogOpen(false);
          setEditingWorkout(null);
          setRepeatTemplate(null);
        }}
        onSave={handleSaveWorkout}
        planDays={activePlanDays}
        initialDate={logInitialDate}
        editingWorkout={editingWorkout}
        repeatTemplate={repeatTemplate}
        isSignedIn={Boolean(user)}
      />

      <WorkoutDetailModal
        workout={selectedWorkout}
        onClose={() => setSelectedWorkoutId(null)}
        onEdit={(w) => {
          setSelectedWorkoutId(null);
          openLogModal({ edit: w });
        }}
        onDelete={handleDeleteWorkout}
        onLogAgain={(w) => {
          setSelectedWorkoutId(null);
          openLogModal({ date: todayISO, repeat: w });
        }}
        isPreview={isPreview}
      />

      {toast && (
        <div className="animate-modal fixed bottom-5 right-5 z-50 glass-panel-warm flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
