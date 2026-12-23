"use client";

import {
  ArrowClockwise, ArrowLeft, ArrowRight, BookOpen, Check, CloudArrowUp, CloudCheck,
  Gear, MagnifyingGlass, Microphone, PencilSimple, Plus, SignOut, Trash, X,
} from "@phosphor-icons/react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { translate, type MessageKey } from "@/messages";
import {
  generateOptions, getDailyStats, isAnswerCorrect, pickWeightedItem, sourceFor, targetFor, uniqueTargetCount,
} from "@/lib/training/engine";
import { defaultSettings, type AppSnapshot, type Difficulty, type Direction, type Locale, type Settings, type ThemePreference, type TrainingAttempt, type VocabularyItem } from "@/lib/types";
import {
  hasLocalContent, hasLocalSession, loadLocalSnapshot, markLocalSnapshotSynced,
  saveLocalSnapshot, setLocalSession, wasLocalSnapshotSynced,
} from "@/lib/storage/local-store";
import {decodeBackup, encodeBackup} from "@/lib/storage/backup";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { authFailureMessageKey } from "@/lib/supabase/auth-errors";
import {
  archiveCloudItem, createCloudAttempt, createCloudItem, importLocalSnapshot,
  loadCloudActiveWords, loadCloudSnapshot, saveCloudSettings, updateCloudItem,
} from "@/lib/supabase/cloud-store";

type View = "home" | "words" | "settings" | "train" | "summary" | "stats";
type AuthMode = "loading" | "signed-out" | "local" | "cloud" | "cloud-error";
type Feedback = { correct: boolean; expected: string; answer: string } | null;
type IllustrationKind = "auth" | "training" | "empty";

const lookupOnly = parent !== window && new URLSearchParams(location.search).get("lookup") === "1";
const wordKey = (text: string) => text.trim().normalize("NFC").toLowerCase();

const emptySnapshot: AppSnapshot = { settings: defaultSettings, items: [], attempts: [] };

export function FlowWordsApp() {
  const [snapshot, setSnapshot] = useState<AppSnapshot>(emptySnapshot);
  const [cloudWords, setCloudWords] = useState<string[]>([]);
  const [authMode, setAuthMode] = useState<AuthMode>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<View>("home");
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<VocabularyItem | null>(null);
  const [direction, setDirection] = useState<Direction>("ru-en");
  const [sessionDifficulty, setSessionDifficulty] = useState<Difficulty>("easy");
  const [sessionAttempts, setSessionAttempts] = useState<TrainingAttempt[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bootstrapPromise = useRef<Promise<void> | null>(null);
  const client = useMemo(() => createSupabaseBrowserClient(), []);
  const pending = useRef<string>(new URLSearchParams(location.search).get("view") || "words");
  const t = useCallback((key: MessageKey) => translate(snapshot.settings.locale, key), [snapshot.settings.locale]);

  const bootstrapCloud = useCallback(async (supabase: SupabaseClient, nextUser: User) => {
    if (bootstrapPromise.current) return bootstrapPromise.current;
    const task = (async () => {
      setAuthMode("loading");
      setError(null);
      const local = loadLocalSnapshot();
      try {
        if (lookupOnly) {
          setCloudWords(await loadCloudActiveWords(supabase, nextUser.id));
          setUser(nextUser);
          setAuthMode("cloud");
          return;
        }
        const cloud = await loadCloudSnapshot(supabase, nextUser.id);
        const shouldImport = hasLocalContent(local) && !wasLocalSnapshotSynced(nextUser.id, local);
        const nextSnapshot = shouldImport
          ? await importLocalSnapshot(supabase, nextUser.id, local, cloud)
          : cloud;
        if (shouldImport) markLocalSnapshotSynced(nextUser.id, local);
        setLocalSession(false);
        setSnapshot(nextSnapshot);
        setUser(nextUser);
        setAuthMode("cloud");
      } catch {
        setSnapshot(local);
        setUser(nextUser);
        setError(translate(local.settings.locale, "syncError"));
        setAuthMode("cloud-error");
      }
    })().finally(() => {
      bootstrapPromise.current = null;
    });
    bootstrapPromise.current = task;
    return task;
  }, []);

  useEffect(() => {
    let active = true;
    if (!client) {
      const timer = window.setTimeout(() => {
        if (!active) return;
        setSnapshot(loadLocalSnapshot());
        setAuthMode(hasLocalSession() ? "local" : "signed-out");
      }, 0);
      return () => { active = false; window.clearTimeout(timer); };
    }
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const hashErrorTimer = hashParams.get("error")
      ? window.setTimeout(() => {
          if (active) setError(decodeURIComponent(hashParams.get("error_description") ?? translate("ru", "authError")));
        }, 0)
      : null;
    client.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) {
        setError(translate("ru", "authError"));
        setAuthMode("signed-out");
      } else if (data.session?.user) void bootstrapCloud(client, data.session.user);
      else if (hasLocalSession()) {
        setSnapshot(loadLocalSnapshot());
        setAuthMode("local");
      } else setAuthMode("signed-out");
    });
    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        window.setTimeout(() => void bootstrapCloud(client, session.user), 0);
      }
      if (event === "SIGNED_OUT" && active) {
        setUser(null);
        setAuthMode(hasLocalSession() ? "local" : "signed-out");
      }
    });
    return () => {
      active = false;
      if (hashErrorTimer !== null) window.clearTimeout(hashErrorTimer);
      data.subscription.unsubscribe();
    };
  }, [bootstrapCloud, client]);

  useEffect(() => {
    if (!client || !user || authMode !== "cloud") return;
    let active = true;
    let refreshTimer: number | null = null;
    const refresh = async () => {
      try {
        if (lookupOnly) {
          const next = await loadCloudActiveWords(client, user.id);
          if (active) setCloudWords(next);
        } else {
          const next = await loadCloudSnapshot(client, user.id);
          if (active) setSnapshot(next);
        }
      } catch {
        if (active) setError(t("syncError"));
      }
    };
    const scheduleRefresh = () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => void refresh(), 150);
    };
    const channel = client
      .channel(`flowwords-sync-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "vocabulary_items", filter: `user_id=eq.${user.id}` }, scheduleRefresh);
    if (!lookupOnly) {
      channel.on("postgres_changes", { event: "*", schema: "public", table: "profiles", filter: `id=eq.${user.id}` }, scheduleRefresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "training_attempts", filter: `user_id=eq.${user.id}` }, scheduleRefresh);
    }
    channel.subscribe();
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") scheduleRefresh();
    };
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", scheduleRefresh);
    return () => {
      active = false;
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", scheduleRefresh);
      void client.removeChannel(channel);
    };
  }, [authMode, client, t, user]);

  useEffect(() => {
    if (!lookupOnly && authMode === "local") saveLocalSnapshot(snapshot);
  }, [authMode, snapshot]);

  useEffect(() => {
    const apply = () => {
      const dark = parent !== window
        ? parent.document.body.classList.contains("dark-theme")
        : snapshot.settings.theme === "dark" || (snapshot.settings.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      document.documentElement.lang = snapshot.settings.locale;
    };
    apply();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", apply);
    const parentObserver = new MutationObserver(apply);
    if (parent !== window) parentObserver.observe(parent.document.body, {attributes:true, attributeFilter:["class"]});
    return () => {media.removeEventListener("change", apply); parentObserver.disconnect();};
  }, [snapshot.settings.locale, snapshot.settings.theme]);

  const updateSettings = async (patch: Partial<Settings>) => {
    const next = { ...snapshot.settings, ...patch };
    if (patch.theme) parent.postMessage({type:"englishflow:words:theme", theme:patch.theme}, location.origin);
    setSnapshot((current) => ({ ...current, settings: next }));
    if (client && user && authMode === "cloud") {
      try { await saveCloudSettings(client, user.id, next); } catch { setError(t("storageError")); }
    }
  };

  const startLocal = () => {
    setLocalSession(true);
    setUser(null);
    setSnapshot(loadLocalSnapshot());
    setAuthMode("local");
  };

  const openCloudSignIn = () => {
    setLocalSession(false);
    setAuthMode("signed-out");
  };

  const signOut = async () => {
    if (client && (authMode === "cloud" || authMode === "cloud-error")) await client.auth.signOut();
    setLocalSession(false);
    setUser(null);
    setSnapshot(emptySnapshot);
    setView("home");
    setAuthMode("signed-out");
  };

  const saveItem = async (russian: string, english: string, existing?: VocabularyItem) => {
    const duplicate = snapshot.items.some((item) => !item.archivedAt && item.id !== existing?.id && item.russian.trim().toLowerCase() === russian.trim().toLowerCase() && item.english.trim().toLowerCase() === english.trim().toLowerCase());
    if (duplicate) throw new Error(t("duplicate"));
    try {
      let saved: VocabularyItem;
      if (client && user && authMode === "cloud") saved = existing ? await updateCloudItem(client, existing.id, russian, english) : await createCloudItem(client, user.id, russian, english);
      else {
        const now = new Date().toISOString();
        saved = existing ? { ...existing, russian, english, updatedAt: now } : { id: crypto.randomUUID(), russian, english, createdAt: now, updatedAt: now, archivedAt: null };
      }
      setSnapshot((current) => ({ ...current, items: existing ? current.items.map((item) => item.id === saved.id ? saved : item) : [saved, ...current.items] }));
    } catch (cause) {
      if (cause instanceof Error && cause.message === t("duplicate")) throw cause;
      setError(t("storageError"));
      throw cause;
    }
  };

  const quickSave = useRef<((payload: {requestId:number; english:string; russian:string})=>Promise<void>) | null>(null);
  const queuedQuickSave = useRef<{requestId:number; english:string; russian:string} | null>(null);
  const respondToQuickSave = (requestId:number,result:string) =>
    parent.postMessage({type:"englishflow:words:save-card-result",requestId,result},location.origin);
  const saveCard = async ({requestId, english, russian}: {requestId:number; english:string; russian:string}) => {
    if (lookupOnly) return;
    if (authMode === "loading") { queuedQuickSave.current={requestId,english,russian}; return; }
    if (authMode !== "local" && authMode !== "cloud" && !(authMode === "signed-out" && !client)) {
      respondToQuickSave(requestId,"access"); return;
    }
    const base = authMode === "cloud" ? snapshot : loadLocalSnapshot();
    if (base.items.some(item => !item.archivedAt && wordKey(item.english) === wordKey(english))) {
      respondToQuickSave(requestId,"duplicate"); return;
    }
    try {
      if (authMode === "cloud") {
        if (!client || !user) { respondToQuickSave(requestId,"access"); return; }
        const item = await createCloudItem(client,user.id,russian,english);
        setSnapshot(current=>({...current,items:[item,...current.items.filter(entry=>entry.id!==item.id)]}));
      } else {
        const now = new Date().toISOString();
        const item = {id:crypto.randomUUID(),russian,english,createdAt:now,updatedAt:now,archivedAt:null};
        const next = {...base,items:[item,...base.items]};
        saveLocalSnapshot(next);
        if (authMode === "signed-out") { setLocalSession(true); setAuthMode("local"); }
        setSnapshot(next);
      }
      respondToQuickSave(requestId,"saved");
    } catch (cause) {
      const conflict = typeof cause === "object" && cause && "code" in cause && cause.code === "23505";
      respondToQuickSave(requestId,conflict ? "duplicate" : "error");
    }
  };
  quickSave.current = saveCard;
  useEffect(() => {
    if (authMode === "loading" || !queuedQuickSave.current) return;
    const queued = queuedQuickSave.current;
    queuedQuickSave.current = null;
    void quickSave.current?.(queued);
  }, [authMode]);

  const archiveItem = async (item: VocabularyItem) => {
    const archivedAt = new Date().toISOString();
    setSnapshot((current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? { ...entry, archivedAt } : entry) }));
    if (client && user && authMode === "cloud") {
      try { await archiveCloudItem(client, item.id); } catch { setError(t("storageError")); }
    }
  };

  const recordAttempt = async (attempt: TrainingAttempt) => {
    setSnapshot((current) => ({ ...current, attempts: [attempt, ...current.attempts] }));
    setSessionAttempts((current) => [attempt, ...current]);
    if (client && user && authMode === "cloud") {
      try { await createCloudAttempt(client, user.id, attempt); } catch { setError(t("storageError")); }
    }
  };

  const beginTraining = (nextDirection: Direction) => {
    const active = snapshot.items.filter((item) => !item.archivedAt);
    const difficulty = snapshot.settings.difficulty;
    if (active.length === 0) { setAddOpen(true); return; }
    if (difficulty === "easy") {
      const missing = Math.max(0, 4 - uniqueTargetCount(active, nextDirection));
      if (missing > 0) { setNotice(`${t("notEnoughBody")} ${missing}`); return; }
    }
    setNotice(null); setDirection(nextDirection); setSessionDifficulty(difficulty); setSessionAttempts([]); setView("train");
  };

  const openSection = useCallback((section: string) => {
    pending.current = section;
    setEditing(null);
    setAddOpen(section === "add");
    setView(section === "add" ? "words" : section === "training" ? "home" :
      section === "settings" || section === "stats" ? section : "words");
  }, []);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== parent) return;
      const data = event.data;
      if (data?.type === "englishflow:words:navigate") openSection(data.section);
      if (data?.type === "englishflow:words:save-card" && Number.isSafeInteger(data.requestId) &&
          typeof data.english === "string" && typeof data.russian === "string" &&
          data.english.trim() && data.russian.trim() && data.english.length <= 1000 && data.russian.length <= 1000)
        void quickSave.current?.({requestId:data.requestId,english:data.english.trim(),russian:data.russian.trim()});
    };
    addEventListener("message", receive);
    parent.postMessage({type:"englishflow:words:ready", lookupOnly}, location.origin);
    return () => removeEventListener("message", receive);
  }, [openSection]);

  useEffect(() => {
    if (authMode === "local" || authMode === "cloud") openSection(pending.current);
  }, [authMode, openSection]);

  useEffect(() => {
    if (lookupOnly || (authMode !== "local" && authMode !== "cloud")) return;
    parent.postMessage({type:"englishflow:words:count", count:snapshot.items.filter(item=>!item.archivedAt).length}, location.origin);
  }, [authMode, snapshot.items]);

  useEffect(() => {
    if (parent === window || authMode === "loading") return;
    const publish = () => {
      const items = authMode === "cloud" ? snapshot.items :
        authMode === "local" ? loadLocalSnapshot().items : [];
      const english = lookupOnly && authMode === "cloud" ? cloudWords :
        items.filter(item => !item.archivedAt).map(item => item.english);
      const words = [...new Set(english.map(wordKey))];
      parent.postMessage({type:"englishflow:words:membership", lookupOnly, words}, location.origin);
    };
    publish();
    const refresh = (event: StorageEvent) => {
      if (authMode === "local" && event.key === "englishflow.personalWords.v1") publish();
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [authMode, snapshot.items, cloudWords]);

  useEffect(() => {
    if (lookupOnly || parent === window) return;
    parent.postMessage({
      type:"englishflow:words:training-layout",
      active:view === "train" && (authMode === "local" || authMode === "cloud"),
    }, location.origin);
  }, [authMode, view]);

  const exportWords = () => {
    const url = URL.createObjectURL(new Blob([encodeBackup(snapshot)], {type:"application/json"}));
    const a = document.createElement("a"); a.href=url; a.download="FlowWords_Backup.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importWords = async (file: File) => {
    if (authMode !== "local" || snapshot.items.length || snapshot.attempts.length) throw Error(t("backupEmptyOnly"));
    const next = decodeBackup(await file.text());
    saveLocalSnapshot(next);
    setSnapshot(next);
  };
  if (lookupOnly) return null;
  if (authMode === "loading") return <LoadingScreen label={t("loading")} />;
  if (authMode === "signed-out") return <AuthScreen locale={snapshot.settings.locale} client={client} localItemCount={loadLocalSnapshot().items.filter((item) => !item.archivedAt).length} initialError={error} onLocal={startLocal} onLocale={(locale) => setSnapshot((current) => ({ ...current, settings: { ...current.settings, locale } }))} />;
  if (authMode === "cloud-error") return <CloudErrorScreen t={t} message={error ?? t("syncError")} onRetry={() => { if (client && user) void bootstrapCloud(client, user); }} onLocal={() => { if (client) void client.auth.signOut().finally(startLocal); else startLocal(); }} onSignOut={signOut} />;

  const activeItems = snapshot.items.filter((item) => !item.archivedAt);
  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      {error && <Toast message={error} closeLabel={t("close")} onClose={() => setError(null)} />}
      {view === "train" ? (
        <TrainingScreen items={activeItems} attempts={snapshot.attempts} direction={direction} difficulty={sessionDifficulty} t={t} onAttempt={recordAttempt} onFinish={() => setView("summary")} />
      ) : view === "summary" ? (
        <SummaryScreen attempts={sessionAttempts} t={t} onAgain={() => setView("train")} onHome={() => setView("home")} />
      ) : (
        <section className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-8">
          {view === "home" && <HomeScreen snapshot={snapshot} notice={notice} t={t} onAdd={() => setAddOpen(true)} onTrain={beginTraining} onDifficultyChange={(difficulty) => updateSettings({ difficulty })} />}
          {view === "words" && <DictionaryScreen items={activeItems} t={t} onAdd={() => setAddOpen(true)} onEdit={(item) => { setEditing(item); setAddOpen(true); }} onArchive={archiveItem} />}
          {view === "settings" && <><SettingsScreen settings={snapshot.settings} authMode={authMode} email={user?.email ?? null} t={t} onChange={updateSettings} onConnect={openCloudSignIn} onSignOut={signOut} /><BackupPanel t={t} onExport={exportWords} onImport={authMode === "local" ? importWords : undefined} /></>}
          {view === "stats" && <StatisticsScreen snapshot={snapshot} t={t} />}
        </section>
      )}
      {addOpen && <WordDialog item={editing} t={t} onClose={() => { setAddOpen(false); setEditing(null); }} onSave={saveItem} onTrain={() => { setAddOpen(false); setView("home"); }} />}
    </div>
  );
}

function BackupPanel({t, onExport, onImport}: {t:(key:MessageKey)=>string;onExport:()=>void;onImport?:(file:File)=>Promise<void>}) {
  const [message,setMessage]=useState<MessageKey | null>(null);
  return <section className="dashboard-card p-5 mt-5"><h2 className="font-semibold">{t("backup")}</h2><button className="secondary-button my-2" onClick={onExport}>{t("backupExport")}</button>{onImport && <label className="block"><span>{t("backupImport")}</span><input type="file" accept=".json,application/json" className="block my-1 max-w-full" onChange={async event => {const input=event.currentTarget;const file=input.files?.[0];if(!file)return;try{await onImport(file);setMessage("saved");}catch{setMessage("backupFailed");}finally{input.value="";}}}/></label>}<p role="status">{message && t(message)}</p></section>;
}
function LoadingScreen({ label }: { label: string }) {
  return <main className="grid min-h-[100dvh] place-items-center bg-background"><p className="text-sm text-muted">{label}</p></main>;
}

function AuthScreen({ locale, client, localItemCount, initialError, onLocal, onLocale }: { locale: Locale; client: SupabaseClient | null; localItemCount: number; initialError: string | null; onLocal: () => void; onLocale: (locale: Locale) => void }) {
  const t = (key: MessageKey) => translate(locale, key);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(initialError);
  const emailLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (!client || !email) return;
    setFormError(null);
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) {
      setFormError(t(authFailureMessageKey(error)));
      return;
    }
    setSent(true);
  };
  const verifyCode = async (event: FormEvent) => {
    event.preventDefault();
    if (!client || !email || !code) return;
    setFormError(null);
    const { error } = await client.auth.verifyOtp({
      email,
      token: code.trim(),
      type: "email",
    });
    if (error) setFormError(t(authFailureMessageKey(error)));
  };
  return (
    <main className="grid min-h-[100dvh] grid-cols-1 bg-background lg:grid-cols-[1.08fr_.92fr]">
      <section className="auth-panel relative isolate flex min-h-[42dvh] flex-col justify-between overflow-hidden px-6 py-7 sm:px-12 sm:py-10 lg:min-h-[100dvh] lg:px-[8vw] lg:py-12">
        <Illustration kind="auth" className="absolute inset-0 -z-20" />
        <div className="auth-panel-scrim absolute inset-0 -z-10" />
        <BrandMark />
        <div className="max-w-xl py-12 lg:py-0"><h1 className="text-4xl font-medium leading-[1.04] tracking-[-.045em] sm:text-6xl">{t("welcomeTitle")}</h1><p className="mt-5 max-w-md text-base leading-7 opacity-70 sm:text-lg">{t("welcomeBody")}</p></div>
        <div className="mono-label hidden opacity-60 lg:block">{t("tagline")}</div>
      </section>
      <section className="flex items-center px-6 py-10 sm:px-12 lg:px-[7vw]">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex justify-end"><Segmented value={locale} options={[{ value: "ru", label: "RU" }, { value: "en", label: "EN" }]} onChange={(value) => onLocale(value as Locale)} /></div>
          {localItemCount > 0 && <p className="mb-5 rounded-[18px] bg-accent-soft px-4 py-3 text-sm leading-6 text-muted">{t("localImportReady").replace("{count}", String(localItemCount))}</p>}
          {client && !sent && <form onSubmit={emailLogin}><Field label={t("emailLabel")}><input className="input" type="email" value={email} placeholder={t("emailPlaceholder")} onChange={(event) => setEmail(event.target.value)} required /></Field>{formError && <p className="mt-3 text-sm text-danger">{formError}</p>}<button className="primary-button mt-4 w-full" type="submit">{t("sendLink")}</button></form>}
          {client && sent && <form onSubmit={verifyCode}><p className="mb-4 rounded-[18px] bg-accent-soft px-4 py-3 text-sm leading-6 text-muted">{t("emailSent")}: <span className="font-semibold text-foreground">{email}</span>. {t("emailLinkHint")}</p><Field label={t("otpLabel")}><input className="input text-center text-xl tracking-[.3em] tabular-nums" value={code} inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder={t("otpPlaceholder")} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} required /></Field>{formError && <p className="mt-3 text-sm text-danger">{formError}</p>}<button className="primary-button mt-4 w-full" type="submit">{t("verifyCode")}</button><button className="mt-4 w-full text-sm font-semibold text-muted" type="button" onClick={() => { setSent(false); setCode(""); setFormError(null); }}>{t("changeEmail")}</button></form>}
          {!client && <p className="mb-5 rounded-[18px] bg-accent-soft px-4 py-3 text-sm leading-6 text-muted">{t("cloudHint")}</p>}
          <button className={`${client ? "secondary-button mt-4" : "primary-button"} w-full`} onClick={onLocal}>{t("continueLocal")}</button>
        </div>
      </section>
    </main>
  );
}

function CloudErrorScreen({ t, message, onRetry, onLocal, onSignOut }: { t: (key: MessageKey) => string; message: string; onRetry: () => void; onLocal: () => void; onSignOut: () => void }) {
  return <main className="grid min-h-[100dvh] place-items-center bg-background px-4"><section className="dashboard-card w-full max-w-lg p-6 text-center sm:p-9"><span className="mx-auto grid size-16 place-items-center rounded-[18px] bg-danger-soft text-danger"><ArrowClockwise size={30} weight="bold" /></span><h1 className="mt-6 text-2xl font-semibold tracking-[-.03em]">{t("syncError")}</h1><p className="mt-3 text-sm leading-6 text-muted">{message}</p><div className="mt-7 grid gap-3"><button className="primary-button justify-center" onClick={onRetry}><ArrowClockwise size={18} weight="bold" />{t("retry")}</button><button className="secondary-button justify-center" onClick={onLocal}>{t("continueLocal")}</button><button className="text-sm font-semibold text-muted" onClick={onSignOut}>{t("signOut")}</button></div></section></main>;
}

function BrandMark() {
  return <span className="words-brand" role="img" aria-label="EnglishFlow">
    <img className="words-brand-light" src="../icons/brand/horizontal-light.svg" alt="" />
    <img className="words-brand-dark" src="../icons/brand/horizontal-dark.svg" alt="" />
  </span>;
}

function Illustration({ kind, className = "" }: { kind: IllustrationKind; className?: string }) {
  return <div aria-hidden="true" data-testid={`${kind}-illustration`} className={`generated-illustration generated-illustration-${kind} ${className}`} />;
}

function StatisticsScreen({ snapshot, t }: {snapshot: AppSnapshot; t: (key: MessageKey) => string}) {
  const today = getDailyStats(snapshot.attempts, snapshot.settings.timezone);
  const all = snapshot.attempts.length;
  const correct = snapshot.attempts.filter(a => a.isCorrect).length;
  return <section className="space-y-4">
    <h1 className="text-3xl font-semibold">{t("stats")}</h1>
    <div className="dashboard-card p-5"><h2 className="mb-3 font-semibold">{t("today")}</h2><div className="grid grid-cols-3 gap-3"><Metric value={today.attempts} label={t("attempts")} /><Metric value={today.correct} label={t("correct")} /><Metric value={today.accuracy + "%"} label={t("accuracy")} /></div></div>
    <div className="dashboard-card p-5"><h2 className="mb-3 font-semibold">{t("allTime")}</h2><div className="grid grid-cols-3 gap-3"><Metric value={all} label={t("attempts")} /><Metric value={correct} label={t("correct")} /><Metric value={(all ? Math.round(correct / all * 100) : 0) + "%"} label={t("accuracy")} /></div></div>
  </section>;
}

function HomeScreen({ snapshot, notice, t, onAdd, onTrain, onDifficultyChange }: { snapshot: AppSnapshot; notice: string | null; t: (key: MessageKey) => string; onAdd: () => void; onTrain: (direction: Direction) => void; onDifficultyChange: (difficulty: Difficulty) => void }) {
  const stats = getDailyStats(snapshot.attempts, snapshot.settings.timezone);
  return <div className="entrance"><header className="mb-8 sm:mb-10"><p className="mono-label text-muted">{t("today")}</p><h1 className="mt-2 text-4xl font-medium leading-[1.04] tracking-[-.035em] sm:text-6xl">{t("training")}</h1></header>{notice && <div className="mb-5 rounded-[18px] border border-warning/30 bg-surface px-5 py-4"><p className="font-semibold">{t("notEnoughTitle")}</p><p className="mt-1 text-sm text-muted">{notice}</p><button className="mt-3 text-sm font-semibold text-accent-strong" onClick={onAdd}>{t("addWord")}</button></div>}<div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_.75fr]"><section className="dashboard-card strong-card relative min-h-[410px] overflow-hidden p-5 sm:min-h-[500px] sm:p-7"><Illustration kind="training" className="absolute inset-0" /><div className="training-illustration-scrim absolute inset-0 z-[1]" /><div className="relative z-[2]"><p className="mono-label text-muted">{t("chooseDirection")}</p><h2 className="mt-3 max-w-md text-3xl font-medium leading-tight tracking-[-.035em] sm:text-5xl">{t("startTraining")}</h2></div><div className="absolute inset-x-5 bottom-5 z-[3] grid gap-3 sm:inset-x-7 sm:bottom-7 sm:grid-cols-2"><DirectionButton label={t("ruEn")} onClick={() => onTrain("ru-en")} /><DirectionButton label={t("enRu")} onClick={() => onTrain("en-ru")} /></div></section><aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1"><section className="dashboard-card accent-card flex min-h-48 flex-col justify-between p-6 text-white"><p className="mono-label opacity-70">{t("accuracy")}</p><div className="flex items-end justify-between"><p className="text-6xl font-medium tracking-[-.06em] tabular-nums">{stats.accuracy}%</p><p className="pb-2 text-sm opacity-65">{t("today")}</p></div></section><section className="dashboard-card grid grid-cols-3 gap-2 p-6"><Metric value={stats.reviewed} label={t("repeated")} /><Metric value={stats.correct} label={t("correct")} /><Metric value={stats.attempts} label={t("attempts")} /></section><DifficultyCard difficulty={snapshot.settings.difficulty} t={t} onChange={onDifficultyChange} /></aside></div></div>;
}

function DifficultyCard({ difficulty, t, onChange }: { difficulty: Difficulty; t: (key: MessageKey) => string; onChange: (difficulty: Difficulty) => void }) {
  const [expanded, setExpanded] = useState(false);
  const options = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (expanded) options.current?.scrollIntoView({ block: "nearest" });
  }, [expanded]);
  return <section className="dashboard-card strong-card sm:col-span-2 lg:col-span-1">
    <button ref={trigger} type="button" className="flex w-full items-center justify-between gap-4 rounded-[inherit] p-6 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" aria-expanded={expanded} aria-controls="words-difficulty-options" onClick={() => setExpanded(value => !value)}>
      <div><p className="mono-label text-muted">{t("difficulty")}</p><p className="mt-3 text-xl font-medium">{t(difficulty)}</p><p className="mt-1 text-sm text-muted">{t(difficulty === "easy" ? "easyDescription" : "hardDescription")}</p></div>
      <Gear aria-hidden="true" size={26} className="shrink-0 text-accent-strong" />
    </button>
    <div id="words-difficulty-options" ref={options} hidden={!expanded} className="px-6 pb-6" onKeyDown={event => { if (event.key === "Escape") { setExpanded(false); trigger.current?.focus(); } }}>
      <div role="group" aria-label={t("difficulty")} className="grid grid-cols-2 gap-1 rounded-[18px] bg-background p-1">
        {(["easy", "hard"] as const).map(value => <button key={value} type="button" aria-pressed={difficulty === value} className={`min-h-11 rounded-[14px] px-3 text-sm font-semibold transition ${difficulty === value ? "bg-surface-strong text-foreground app-shadow" : "text-muted hover:text-foreground"}`} onClick={() => { onChange(value); setExpanded(false); trigger.current?.focus({ preventScroll: true }); }}>{t(value)}</button>)}
      </div>
    </div>
  </section>;
}

function Stat({ value, label }: { value: number | string; label: string }) { return <div className="rounded-2xl bg-surface p-4 sm:p-5"><p className="text-2xl font-semibold tabular-nums sm:text-3xl">{value}</p><p className="mt-1 text-xs text-muted sm:text-sm">{label}</p></div>; }
function Metric({ value, label }: { value: number | string; label: string }) { return <div><p className="text-2xl font-medium tabular-nums">{value}</p><p className="mono-label mt-2 text-[10px] text-muted">{label}</p></div>; }
function DirectionButton({ label, onClick }: { label: string; onClick: () => void }) { return <button className="group flex min-h-20 items-center justify-between rounded-[18px] border border-border bg-background/95 px-5 text-left font-semibold transition hover:-translate-y-0.5 hover:border-accent active:translate-y-0" onClick={onClick}><span className="text-lg tracking-[-.025em]">{label}</span><span className="grid size-10 place-items-center rounded-full bg-accent text-white transition group-hover:bg-accent-strong"><ArrowRight size={19} weight="bold" /></span></button>; }

function DictionaryScreen({ items, t, onAdd, onEdit, onArchive }: { items: VocabularyItem[]; t: (key: MessageKey) => string; onAdd: () => void; onEdit: (item: VocabularyItem) => void; onArchive: (item: VocabularyItem) => void }) {
  const [query, setQuery] = useState("");
  const filtered = items.filter((item) => `${item.russian} ${item.english}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="entrance"><h1 className="dictionary-heading">{t("myWords")}</h1><button className="primary-button mt-4 w-full" onClick={onAdd}><Plus size={18}/>{t("addToDictionary")}</button><label className="dictionary-search relative block"><span className="sr-only">{t("search")}</span>{!query && <MagnifyingGlass data-testid="dictionary-search-icon" aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} />}<input className={`input ${query ? "px-4" : "pl-12 pr-4"}`} value={query} placeholder={t("searchPlaceholder")} onChange={(event) => setQuery(event.target.value)} /></label>{items.length === 0 ? <EmptyState t={t} onAdd={onAdd} /> : filtered.length === 0 ? <p className="py-20 text-center text-muted">{t("noResults")}</p> : <div className="dictionary-list dashboard-card mt-3">{filtered.map((item) => <article key={item.id} className="group flex items-center gap-4 border-b border-border px-5 py-5 last:border-b-0 sm:px-6"><div className="min-w-0 flex-1"><p className="break-words font-semibold">{item.russian}</p><p className="mt-1 break-words text-sm text-muted">{item.english}</p></div><button className="icon-button" aria-label={t("edit")} onClick={() => onEdit(item)}><PencilSimple size={19} /></button><button className="icon-button text-danger" aria-label={t("archive")} onClick={() => onArchive(item)}><Trash size={19} /></button></article>)}</div>}</div>;
}

function EmptyState({ t, onAdd }: { t: (key: MessageKey) => string; onAdd: () => void }) { return <div className="dashboard-card mx-auto mt-8 flex max-w-xl flex-col items-center px-6 py-10 text-center sm:py-12"><Illustration kind="empty" className="aspect-square w-full max-w-64 rounded-[32px]" /><h2 className="mt-5 text-xl font-semibold">{t("emptyTitle")}</h2><p className="mt-2 text-sm leading-6 text-muted">{t("emptyBody")}</p><button className="primary-button mt-6" onClick={onAdd}><Plus size={18} weight="bold" />{t("add")}</button></div>; }

function SettingsScreen({ settings, authMode, email, t, onChange, onConnect, onSignOut }: { settings: Settings; authMode: AuthMode; email: string | null; t: (key: MessageKey) => string; onChange: (patch: Partial<Settings>) => void; onConnect: () => void; onSignOut: () => void }) {
  const cloud = authMode === "cloud";
  return <div className="entrance"><p className="mono-label text-muted">{t("appearance")}</p><h1 className="mt-2 text-4xl font-medium leading-[1.04] tracking-[-.035em] sm:text-6xl">{t("settings")}</h1><div className="mt-8 grid gap-4 lg:grid-cols-2"><SettingsGroup title={t("appearance")}><SettingRow label={t("theme")}><Segmented value={settings.theme} options={[{ value: "system", label: t("system") }, { value: "light", label: t("light") }, { value: "dark", label: t("dark") }]} onChange={(value) => onChange({ theme: value as ThemePreference })} /></SettingRow><SettingRow label={t("language")}><Segmented value={settings.locale} options={[{ value: "ru", label: "Русский" }, { value: "en", label: "English" }]} onChange={(value) => onChange({ locale: value as Locale })} /></SettingRow></SettingsGroup><SettingsGroup title={t("training")}><SettingRow label={t("difficulty")}><Segmented value={settings.difficulty} options={[{ value: "easy", label: t("easy") }, { value: "hard", label: t("hard") }]} onChange={(value) => onChange({ difficulty: value as Difficulty })} /></SettingRow></SettingsGroup><div className="lg:col-span-2"><SettingsGroup title={t("account")}><div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="flex items-center gap-2 font-semibold">{cloud ? <CloudCheck size={20} className="text-success" weight="fill" /> : <CloudArrowUp size={20} className="text-accent-strong" weight="bold" />}{cloud ? t("cloudMode") : t("localMode")}</p><p className="mt-2 max-w-xl text-sm leading-6 text-muted">{cloud ? t("synced") : t("syncDescription")}</p><p className="mono-label mt-2 text-muted">{email ?? settings.timezone}</p></div>{cloud ? <button className="secondary-button shrink-0" onClick={onSignOut}><SignOut size={18} />{t("signOut")}</button> : <button className="primary-button shrink-0" onClick={onConnect}><CloudArrowUp size={18} weight="bold" />{t("syncNow")}</button>}</div></SettingsGroup></div></div></div>;
}

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) { return <section><h2 className="mono-label mb-3 text-muted">{title}</h2><div className="dashboard-card h-[calc(100%-24px)] space-y-6 p-6">{children}</div></section>; }
function SettingRow({ label, children }: { label: string; children: React.ReactNode }) { return <div><p className="mb-3 font-semibold">{label}</p>{children}</div>; }
function Segmented({ value, options, onChange }: { value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) { return <div className="inline-flex max-w-full gap-1 rounded-[18px] bg-background p-1">{options.map((option) => <button key={option.value} className={`min-h-9 rounded-[14px] px-3 text-xs font-semibold transition sm:text-sm ${value === option.value ? "bg-surface-strong text-foreground app-shadow" : "text-muted hover:text-foreground"}`} onClick={() => onChange(option.value)}>{option.label}</button>)}</div>; }

function TrainingScreen({ items, attempts, direction, difficulty, t, onAttempt, onFinish }: { items: VocabularyItem[]; attempts: TrainingAttempt[]; direction: Direction; difficulty: Difficulty; t: (key: MessageKey) => string; onAttempt: (attempt: TrainingAttempt) => void; onFinish: () => void }) {
  const [current, setCurrent] = useState<VocabularyItem | null>(() => pickWeightedItem(items, attempts, undefined, direction));
  const [options, setOptions] = useState<string[]>(() => current ? generateOptions(current, items, direction) : []);
  const [answer, setAnswer] = useState(""); const [feedback, setFeedback] = useState<Feedback>(null); const [count, setCount] = useState(0); const [listening, setListening] = useState(false);
  const [retryQueue, setRetryQueue] = useState<{ id: string; remaining: number }[]>([]);
  const questionScroll = useRef<HTMLElement>(null);
  const chooseNext = () => {
    const decremented = retryQueue.map((entry) => ({ ...entry, remaining: entry.remaining - 1 }));
    const due = decremented.find((entry) => entry.remaining <= 0);
    const next = due ? items.find((item) => item.id === due.id) ?? null : pickWeightedItem(items, attempts, current?.id, direction);
    setRetryQueue(due ? decremented.filter((entry) => entry !== due) : decremented);
    setCurrent(next); setOptions(next ? generateOptions(next, items, direction) : []); setAnswer(""); setFeedback(null);
    questionScroll.current?.scrollTo(0, 0);
  };
  const submit = (value: string) => {
    if (!current || feedback) return;
    const expected = targetFor(current, direction); const correct = isAnswerCorrect(value, expected);
    const attempt: TrainingAttempt = { id: crypto.randomUUID(), vocabularyItemId: current.id, direction, difficulty, answer: value, isCorrect: correct, createdAt: new Date().toISOString() };
    onAttempt(attempt); setFeedback({ correct, expected, answer: value }); setCount((value) => value + 1);
    if (!correct) setRetryQueue((queue) => [...queue.filter((entry) => entry.id !== current.id), { id: current.id, remaining: 3 + Math.floor(Math.random() * 3) }]);
  };
  const startVoice = () => {
    type Recognition = { lang: string; interimResults: boolean; onresult: (event: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; start: () => void };
    const host = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = host.SpeechRecognition ?? host.webkitSpeechRecognition;
    if (!Ctor) return;
    const recognition = new Ctor(); recognition.lang = direction === "ru-en" ? "en-US" : "ru-RU"; recognition.interimResults = false;
    recognition.onresult = (event) => setAnswer(event.results[0][0].transcript); recognition.onend = () => setListening(false); setListening(true); recognition.start();
  };
  if (!current) return <LoadingScreen label={t("loading")} />;
  const prompt = difficulty === "easy" ? (direction === "ru-en" ? t("translateToEnglish") : t("translateToRussian")) : (direction === "ru-en" ? t("typeEnglish") : t("typeRussian"));
  const questionText = sourceFor(current, direction);
  const voiceAvailable = typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
  return (
    <main className="words-quiz entrance mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col px-4 py-5 sm:px-8 sm:py-8" data-embedded={parent !== window}>
      <header className="words-quiz-head flex items-center justify-between">
        <button className="icon-button" aria-label={t("finish")} onClick={onFinish}><X size={22} /></button>
        <span className="mono-label text-muted">{direction === "ru-en" ? t("ruEn") : t("enRu")}</span>
        <span className="mono-label min-w-11 text-right tabular-nums text-muted">{count}</span>
      </header>
      <section ref={questionScroll} className="words-quiz-scroll flex flex-1 flex-col justify-center py-8">
        <div className="words-quiz-question">
          <p className="mono-label text-center text-muted">{prompt}</p>
          <h1 data-long={questionText.length > 32} className="words-quiz-prompt mx-auto mt-5 max-w-2xl text-center text-4xl font-medium leading-[1.04] tracking-[-.045em] sm:text-6xl">{questionText}</h1>
          {difficulty === "easy" ? (
            <div className="words-quiz-answers mx-auto mt-10 grid w-full max-w-xl gap-3 sm:grid-cols-2">
              {options.map((option) => {
                const isExpected = feedback && isAnswerCorrect(option, feedback.expected);
                const isChosenWrong = feedback && option === feedback.answer && !feedback.correct;
                return <button key={option} disabled={Boolean(feedback)} onClick={() => { setAnswer(option); submit(option); }}
                  className={`min-h-16 rounded-[18px] border px-5 text-left font-semibold transition hover:-translate-y-0.5 active:translate-y-0 ${isExpected ? "border-success bg-accent-soft text-success" : isChosenWrong ? "border-danger bg-danger-soft text-danger" : "border-border bg-surface hover:border-accent"}`}>{option}</button>;
              })}
            </div>
          ) : (
            <form className="words-quiz-entry mx-auto mt-10 w-full max-w-xl" onSubmit={(event) => { event.preventDefault(); submit(answer); }}>
              <input className="input h-16 text-center text-lg" autoFocus value={answer} disabled={Boolean(feedback)} onChange={(event) => setAnswer(event.target.value)} placeholder={prompt} aria-label={prompt} />
              <div className="mt-3 flex gap-3">
                <button className="secondary-button flex-1" type="button" disabled={!voiceAvailable || Boolean(feedback)} onClick={startVoice}><Microphone size={19} />{listening ? t("listening") : t("listen")}</button>
                <button className="primary-button flex-1" type="submit" disabled={!answer.trim() || Boolean(feedback)}>{t("check")}</button>
              </div>
              {!voiceAvailable && <p className="mt-3 text-center text-xs text-muted">{t("speechUnavailable")}</p>}
            </form>
          )}
          <div className="words-quiz-feedback" role="status" aria-live="polite">
            {feedback && (
              <div className={`dashboard-card mx-auto mt-8 w-full max-w-xl px-5 py-4 ${feedback.correct ? "text-success" : "danger-card text-danger"}`}>
                <p className="font-semibold">{feedback.correct ? <><Check className="mr-2 inline align-text-bottom" size={19} weight="bold" />{t("correctAnswer")}</> : <>{t("incorrectAnswer")} · {t("wrongAnswer")} <span>{feedback.expected}</span></>}</p>
              </div>
            )}
          </div>
        </div>
      </section>
      <footer className="words-quiz-actions flex items-center justify-between gap-3">
        <button className="secondary-button" onClick={onFinish}>{t("finish")}</button>
        <button className="primary-button" disabled={!feedback} onClick={chooseNext}>{t("next")}<ArrowRight size={18} weight="bold" /></button>
      </footer>
    </main>
  );
}

function SummaryScreen({ attempts, t, onAgain, onHome }: { attempts: TrainingAttempt[]; t: (key: MessageKey) => string; onAgain: () => void; onHome: () => void }) { const correct = attempts.filter((attempt) => attempt.isCorrect).length; const accuracy = attempts.length ? Math.round(correct / attempts.length * 100) : 0; return <main className="entrance grid min-h-[100dvh] place-items-center px-4 py-10"><section className="dashboard-card w-full max-w-lg p-6 text-center sm:p-10"><span className="mx-auto grid size-16 place-items-center rounded-[18px] bg-accent text-[#111827]"><Check size={32} weight="bold" /></span><h1 className="mt-6 text-3xl font-medium tracking-[-.04em]">{t("sessionComplete")}</h1>{attempts.length === 0 ? <p className="mt-3 text-muted">{t("sessionEmpty")}</p> : <div className="mt-8 grid grid-cols-3 gap-2"><Stat value={attempts.length} label={t("attempts")} /><Stat value={correct} label={t("correct")} /><Stat value={`${accuracy}%`} label={t("accuracy")} /></div>}<div className="mt-8 grid gap-3 sm:grid-cols-2"><button className="secondary-button justify-center" onClick={onHome}><ArrowLeft size={18} />{t("backHome")}</button><button className="primary-button justify-center" onClick={onAgain}>{t("trainAgain")}<ArrowRight size={18} /></button></div></section></main>; }

function WordDialog({ item, t, onClose, onSave, onTrain }: { item: VocabularyItem | null; t: (key: MessageKey) => string; onClose: () => void; onSave: (russian: string, english: string, existing?: VocabularyItem) => Promise<void>; onTrain: () => void }) {
  const [russian, setRussian] = useState(item?.russian ?? ""); const [english, setEnglish] = useState(item?.english ?? ""); const [formError, setFormError] = useState<string | null>(null); const [saved, setSaved] = useState(false);
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!russian.trim() || !english.trim()) { setFormError(t("required")); return; } try { await onSave(russian.trim(), english.trim(), item ?? undefined); setSaved(true); setFormError(null); } catch (cause) { setFormError(cause instanceof Error && cause.message === t("duplicate") ? t("duplicate") : t("storageError")); } };
  return <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#111827]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><section role="dialog" aria-modal="true" className="w-full max-w-lg rounded-t-[40px] bg-surface-strong p-5 app-shadow sm:rounded-[40px] sm:p-7"><header className="flex items-center justify-between"><h2 className="text-xl font-semibold tracking-[-.025em]">{item ? t("editWord") : t("addWord")}</h2><button className="icon-button" aria-label={t("close")} onClick={onClose}><X size={20} /></button></header>{saved ? <div className="py-8 text-center"><span className="mx-auto grid size-14 place-items-center rounded-[18px] bg-accent text-[#111827]"><Check size={27} weight="bold" /></span><p className="mt-4 font-semibold">{t("saved")}</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><button className="secondary-button justify-center" onClick={() => { setRussian(""); setEnglish(""); setSaved(false); }}>{t("addAnother")}</button><button className="primary-button justify-center" onClick={onTrain}>{t("startTraining")}</button></div></div> : <form className="mt-6 space-y-5" onSubmit={submit}><Field label={t("russian")}><input className="input" autoFocus value={russian} placeholder={t("russianPlaceholder")} onChange={(event) => setRussian(event.target.value)} /></Field><Field label={t("english")}><input className="input" value={english} placeholder={t("englishPlaceholder")} onChange={(event) => setEnglish(event.target.value)} /></Field>{formError && <p className="text-sm text-danger">{formError}</p>}<div className="flex justify-end gap-3 pt-2"><button type="button" className="secondary-button" onClick={onClose}>{t("cancel")}</button><button type="submit" className="primary-button">{t("save")}</button></div></form>}</section></div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block"><span className="mb-2 block text-sm font-semibold">{label}</span>{children}</label>; }
function Toast({ message, closeLabel, onClose }: { message: string; closeLabel: string; onClose: () => void }) { return <div className="fixed right-4 top-4 z-50 flex max-w-sm items-start gap-3 rounded-[18px] bg-danger-soft p-4 text-sm text-danger app-shadow"><span className="flex-1">{message}</span><button aria-label={closeLabel} onClick={onClose}><X size={18} /></button></div>; }
