import { useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import ProfilePage from "./components/ProfilePage";
import { createActivitySession, deleteActivitySession, getActivitySessions, getApiHealth, isApiConfigured } from "./lib/api";
import {
  Activity, ArrowUpRight, BarChart3, Bell, CalendarDays, Check, Clock3,
  Droplets, Footprints, Home, Moon, MoreHorizontal, Pause, Play, Plus,
  RotateCcw, Settings, Sparkles, TimerReset, Waves, Zap, Route,
  Dumbbell, Bike, Trash2, Eye, EyeOff, HeartPulse, ArrowRight, ShieldCheck, Leaf, Wifi, WifiOff,
  Menu, X, UserRound
} from "lucide-react";

type Tab = "Overview" | "Activity" | "Focus" | "Recovery" | "Profile";
type ActivityKind = "Outdoor run" | "Treadmill" | "Trail run" | "Track run" | "Intervals" | "Tempo run" | "Recovery run" | "Long run" | "Strength" | "Walking" | "Cycling";
type Session = { id: string; kind: ActivityKind; date: string; duration: number; distance: number; note: string };
const nav: { label: Tab; icon: typeof Home }[] = [
  { label: "Overview", icon: Home }, { label: "Activity", icon: Activity },
  { label: "Focus", icon: Clock3 }, { label: "Recovery", icon: Moon },
  { label: "Profile", icon: UserRound }
];
const kinds: ActivityKind[] = ["Outdoor run","Treadmill","Trail run","Track run","Intervals","Tempo run","Recovery run","Long run","Strength","Walking","Cycling"];
const runKinds: ActivityKind[] = ["Outdoor run","Treadmill","Trail run","Track run","Intervals","Tempo run","Recovery run","Long run"];


type AuthMode = "login" | "signup";
function App() {
  const [mode,setMode]=useState<AuthMode>("signup");
  const [showPassword,setShowPassword]=useState(false);
  const [showConfirm,setShowConfirm]=useState(false);
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [accepted,setAccepted]=useState(false);
  const [message,setMessage]=useState("");
  const [preview,setPreview]=useState(false);
  const [busy,setBusy]=useState(false);
  const [authenticated,setAuthenticated]=useState(false);
  useEffect(()=>{
    if(!supabase)return;
    supabase.auth.getSession().then(({data})=>setAuthenticated(Boolean(data.session)));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setAuthenticated(Boolean(session)));
    return ()=>subscription.unsubscribe();
  },[]);
  const submit=async(e:React.FormEvent<HTMLFormElement>)=>{
    e.preventDefault();setMessage("");
    if(mode==="signup" && name.trim().length<2){setMessage("Please enter your name.");return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setMessage("Enter a valid email address.");return;}
    if(password.length<8){setMessage("Use a password with at least 8 characters.");return;}
    if(mode==="signup" && password!==confirm){setMessage("Your passwords do not match.");return;}
    if(mode==="signup" && !accepted){setMessage("Please accept the terms to continue.");return;}
    if(!isSupabaseConfigured || !supabase){setMessage("Backend is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your local .env file.");return;}
    setBusy(true);
    try {
      if(mode==="signup"){
        const {data,error}=await supabase.auth.signUp({email:email.trim().toLowerCase(),password,options:{data:{full_name:name.trim()},emailRedirectTo:window.location.origin}});
        if(error)throw error;
        if(data.session)setAuthenticated(true);
        else setMessage("Account request received. Check your inbox to verify your email, then log in.");
      } else {
        const {error}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});
        if(error)throw error;
      }
    } catch(error) { setMessage(error instanceof Error?error.message:"Authentication failed. Please try again."); }
    finally { setBusy(false); }
  };
  if(authenticated)return <Dashboard onSignOut={async()=>{await supabase?.auth.signOut();setAuthenticated(false);}}/>;
  if(preview)return <Dashboard/>;
  return <main className="auth-screen">
    <section className="auth-story">
      <div className="auth-brand"><span className="brand-mark">V</span><span>VITRA<span className="brand-dot">.</span></span></div>
      <div className="auth-story-content">
        <div className="auth-kicker"><span className="live-dot"/> YOUR BODY. YOUR BASELINE. YOUR NEXT LEVEL.</div>
        <h1>Get in tune<br/>with <em>yourself.</em></h1>
        <p className="auth-story-copy">A clearer picture of your health starts with the small things you do every day.</p>
        <div className="vital-visual">
          <div className="vital-orbit orbit-one"/><div className="vital-orbit orbit-two"/>
          <div className="vital-core"><div className="vital-heart"><HeartPulse size={42} strokeWidth={1.25}/></div><span>VITALS / 001</span><strong>IN RHYTHM</strong></div>
          <div className="vital-pill pulse-pill"><span className="pulse-dot"/> DAILY PULSE <b>STEADY</b></div>
          <div className="vital-pill sleep-pill"><Moon size={13}/> RECOVERY <b>IN FOCUS</b></div>
          <div className="vital-pill move-pill"><Activity size={13}/> MOVEMENT <b>IN MOTION</b></div>
          <svg className="ecg-line" viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 54 H110 L130 54 L145 39 L160 70 L180 12 L202 84 L220 54 H305 L325 54 L340 42 L355 64 L373 22 L392 78 L410 54 H600"/></svg>
        </div>
        <div className="auth-principles"><div><span>01</span><b>Understand</b><small>Know your patterns.</small></div><div><span>02</span><b>Build</b><small>Make consistency a habit.</small></div><div><span>03</span><b>Become</b><small>Progress with purpose.</small></div></div>
      </div>
      <div className="auth-story-footer"><span>PERFORMANCE IS A LIFESTYLE.</span><span>EST. FOR THE EVERYDAY ATHLETE</span></div>
    </section>
    <section className="auth-form-side">
      <div className="auth-mobile-brand"><span className="brand-mark">V</span><span>VITRA<span className="brand-dot">.</span></span></div>
      <div className="auth-form-wrap">
        <div className="auth-form-top"><span className="auth-step"><i/> PERSONAL SPACE / ACCESS</span><span className="auth-secure"><ShieldCheck size={14}/> PRIVATE BY DESIGN</span></div>
        <div className="auth-heading"><div className="auth-heading-icon"><Leaf size={18}/></div><h2>{mode==="signup"?"Start with you.":"Welcome back."}</h2><p>{mode==="signup"?"Create your VITRA space and make your wellbeing measurable.":"Pick up where your progress left off."}</p></div>
        <div className="auth-switch"><button className={mode==="signup"?"chosen":""} onClick={()=>{setMode("signup");setMessage("");}}>Create account</button><button className={mode==="login"?"chosen":""} onClick={()=>{setMode("login");setMessage("");}}>Log in</button></div>
        <form className="auth-form" onSubmit={submit} noValidate>
          {mode==="signup"&&<label className="auth-field"><span>YOUR NAME</span><input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="How should we call you?"/></label>}
          <label className="auth-field"><span>EMAIL ADDRESS</span><input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <label className="auth-field"><span>PASSWORD</span><div className="auth-password"><input type={showPassword?"text":"password"} autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/><button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
          {mode==="signup"&&<label className="auth-field"><span>CONFIRM PASSWORD</span><div className="auth-password"><input type={showConfirm?"text":"password"} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Enter your password again"/><button type="button" aria-label={showConfirm?"Hide confirmation":"Show confirmation"} onClick={()=>setShowConfirm(v=>!v)}>{showConfirm?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>}
          {mode==="login"&&<div className="auth-options"><label><input type="checkbox"/> Keep me signed in</label><button type="button" onClick={async()=>{if(!supabase||!isSupabaseConfigured){setMessage("Configure Supabase first to enable password recovery.");return;}if(!email.trim()){setMessage("Enter your email address first.");return;}const {error}=await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(),{redirectTo:window.location.origin});setMessage(error?error.message:"Password reset link sent. Check your inbox.");}}>Forgot password?</button></div>}
          {mode==="signup"&&<label className="auth-terms"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/><span>I agree to the <a href="#terms" onClick={e=>e.preventDefault()}>Terms</a> and <a href="#privacy" onClick={e=>e.preventDefault()}>Privacy Policy</a>.</span></label>}
          {message&&<div className="auth-message" role="status">{message}</div>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy?"Preparing your space":mode==="signup"?"Create my VITRA account":"Continue to VITRA"} <ArrowRight size={16}/></button>
        </form>
        <div className="auth-divider"><span/> OR <span/></div>
        {!isSupabaseConfigured&&<button className="auth-demo" onClick={()=>setPreview(true)}>Explore the dashboard preview <ArrowUpRight size={15}/></button>}
        <p className="auth-legal">Your health data deserves care. VITRA will only use connected data with your permission.</p>
      </div>
      <div className="auth-side-footer"><span>© 2026 VITRA</span><span>BUILT FOR YOUR LONG GAME <span className="footer-heart">♥</span></span></div>
    </section>
  </main>;
}

function Dashboard({onSignOut}:{onSignOut?:()=>void}) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [water, setWater] = useState(1800);
  const [focusSeconds, setFocusSeconds] = useState(1500);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusDone, setFocusDone] = useState(0);
  const [notice, setNotice] = useState("");
  const [apiStatus, setApiStatus] = useState<"checking" | "connected" | "offline" | "not-configured">("checking");
  const [sessions, setSessions] = useState<Session[]>(() => {
    try { return JSON.parse(localStorage.getItem("vitra-activity-sessions") || "[]") as Session[]; }
    catch { return []; }
  });
  useEffect(() => { localStorage.setItem("vitra-activity-sessions", JSON.stringify(sessions)); }, [sessions]);
  useEffect(() => {
    if (!isApiConfigured) { setApiStatus("not-configured"); return; }
    let active = true;
    getApiHealth().then(() => { if (active) setApiStatus("connected"); }).catch(() => { if (active) setApiStatus("offline"); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const client = supabase;
    if (!onSignOut || !client) return;
    let active = true;
    const load = async () => {
      try {
        if (isApiConfigured) {
          const data = await getActivitySessions();
          if (active) setSessions(data.map((row) => ({ id: row.id, kind: row.activity_kind as ActivityKind, date: row.started_at, duration: row.duration_seconds, distance: Number(row.distance_km), note: row.note ?? "" })));
        } else {
          const { data, error } = await client.from("activity_sessions").select("id, activity_kind, started_at, duration_seconds, distance_km, note").order("started_at", { ascending: false });
          if (error) throw error;
          if (active) setSessions((data ?? []).map((row) => ({ id: row.id, kind: row.activity_kind as ActivityKind, date: row.started_at, duration: row.duration_seconds, distance: Number(row.distance_km), note: row.note ?? "" })));
        }
      } catch (error) {
        if (active) setNotice("Could not load cloud activity history: " + (error instanceof Error ? error.message : "Please try again."));
      }
    };
    void load();
    return () => { active = false; };
  }, [Boolean(onSignOut)]);
  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => setFocusSeconds((s) => {
      if (s <= 1) { setFocusRunning(false); setFocusDone((n) => n + 1); setNotice("Focus session complete. Nice work."); return 1500; }
      return s - 1;
    }), 1000);
    return () => window.clearInterval(id);
  }, [focusRunning]);
  const timeLabel = useMemo(() => formatTime(focusSeconds), [focusSeconds]);
  const addWater = (amount: number) => { setWater((v) => Math.min(5000, v + amount)); setNotice("Added " + amount + " ml of water."); };
  const saveSession = async (session: Session) => {
    if (onSignOut && supabase) {
      try {
        if (isApiConfigured) {
          const data = await createActivitySession({ activity_kind: session.kind, started_at: session.date, duration_seconds: session.duration, distance_km: session.distance, note: session.note });
          setSessions((items) => [{ id: data.id, kind: data.activity_kind as ActivityKind, date: data.started_at, duration: data.duration_seconds, distance: Number(data.distance_km), note: data.note ?? "" }, ...items]);
        } else {
          const { data, error } = await supabase.from("activity_sessions").insert({ user_id: (await supabase.auth.getUser()).data.user?.id, activity_kind: session.kind, started_at: session.date, duration_seconds: session.duration, distance_km: session.distance, note: session.note }).select("id, activity_kind, started_at, duration_seconds, distance_km, note").single();
          if (error) throw error;
          setSessions((items) => [{ id: data.id, kind: data.activity_kind as ActivityKind, date: data.started_at, duration: data.duration_seconds, distance: Number(data.distance_km), note: data.note ?? "" }, ...items]);
        }
      } catch (error) { setNotice("Could not save session: " + (error instanceof Error ? error.message : "Please try again.")); return; }
    } else setSessions((items) => [session, ...items]);
    setNotice(session.kind + " session saved.");
  };
  const deleteSession = async (id: string) => {
    if (onSignOut && supabase) {
      try {
        if (isApiConfigured) await deleteActivitySession(id);
        else { const { error } = await supabase.from("activity_sessions").delete().eq("id", id); if (error) throw error; }
      } catch (error) { setNotice("Could not delete session: " + (error instanceof Error ? error.message : "Please try again.")); return; }
    }
    setSessions((items) => items.filter((item) => item.id !== id));
  };
  return <div className="app-shell">
    {sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
    <aside className={"sidebar " + (sidebarOpen ? "open" : "")}>
      <a className="brand" href="#" onClick={(e) => { e.preventDefault(); setTab("Overview"); }}><span className="brand-mark">V</span><span>VITRA<span className="brand-dot">.</span></span></a>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list">{nav.map(({label,icon:Icon}) => <button key={label} className={"nav-item " + (tab===label?"active":"")} onClick={() => {setTab(label);setSidebarOpen(false);}}><Icon size={18}/><span>{label}</span>{label==="Activity" && <span className="nav-count">{sessions.length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={17}/></div><strong>Make every day count.</strong><p>Your consistency is your superpower.</p><button onClick={() => setNotice("Performance insights are coming soon.")}>Explore insights <ArrowUpRight size={14}/></button></div><button className="nav-item" onClick={onSignOut}><Settings size={18}/><span>{onSignOut?"Sign out":"Settings"}</span></button><div className="profile-mini"><div className="avatar">K</div><div><strong>KAiZER</strong><small>Personal space</small></div><MoreHorizontal size={18}/></div></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><button className="hamburger-button" aria-label={sidebarOpen ? "Close navigation" : "Open navigation"} aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(v => !v)}>{sidebarOpen ? <X size={19}/> : <Menu size={19}/>}</button><div className="breadcrumb">Workspace <span>/</span> <b>{tab}</b></div><div className="top-actions"><span className={"api-status " + apiStatus}>{apiStatus==="connected"?<Wifi size={13}/>:<WifiOff size={13}/>} {apiStatus==="checking"?"CHECKING API":apiStatus==="connected"?"API CONNECTED":apiStatus==="offline"?"API OFFLINE":"API URL NEEDED"}</span><span className="date-pill"><CalendarDays size={15}/> {new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</span><button className="icon-button" aria-label="Notifications" onClick={() => setNotice("You're all caught up.")}><Bell size={18}/></button><button className="avatar small avatar-button" aria-label="Open profile" onClick={() => setTab("Profile")}>K</button></div></header>
      <section className="page-wrap">
        <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR PERFORMANCE, IN FOCUS</div><h1>{tab==="Overview"?"Good morning, KAiZER.":tab}</h1><p className="subtitle">{tab==="Overview"?"Small actions. Strong momentum. Let's make today count.":pageSubtitle(tab)}</p></div><button className="outline-button" onClick={() => setNotice("Your weekly report is being prepared.")}><BarChart3 size={16}/> Weekly report <ArrowUpRight size={14}/></button></div>
        {notice && <div className="toast"><Check size={16}/>{notice}<button onClick={() => setNotice("")}>×</button></div>}
        {tab==="Overview" && <><div className="section-heading"><div><h2>Today's snapshot</h2><p>Your daily baseline at a glance.</p></div><button className="text-button" onClick={() => setTab("Activity")}>View activity <ArrowUpRight size={15}/></button></div>
          <div className="metric-grid"><Metric icon={<Footprints/>} label="Steps" value="8,420" unit="steps" progress={84} target="10,000" trend="+12.4%"/><Metric icon={<Droplets/>} label="Hydration" value={(water/1000).toFixed(1)} unit="litres" progress={Math.min(100,water/25)} target="2.5 L" trend="On track"/><Metric icon={<Moon/>} label="Sleep" value="7h 42m" unit="last night" progress={96} target="8 hours" trend="+38 min"/><Metric icon={<Zap/>} label="Focus" value={focusDone?String(focusDone*25):"95"} unit="minutes" progress={63} target="150 min" trend="+18%"/></div>
          <div className="content-grid"><section className="panel"><div className="panel-heading"><div><h3>Activity overview</h3><p>Your movement through the week</p></div><span className="small-tag">THIS WEEK</span></div><div className="chart-legend"><span><i className="legend-orange"/> Steps</span><span><i className="legend-muted"/> Active minutes</span></div><div className="bar-chart">{[["M",58,32],["T",74,43],["W",86,55],["T",65,38],["F",92,62],["S",48,25],["S",70,44]].map(([day,a,b],i)=><div className="bar-group" key={i}><div className="bars"><span className="bar muted" style={{height:String(b)+"%"}}/><span className={"bar "+(i===2?"today":"")} style={{height:String(a)+"%"}}/></div><small>{day}</small></div>)}</div><div className="chart-foot"><span>↑ <b>+16.8%</b> vs. last week</span><span>Illustrative data</span></div></section>
          <section className="panel hydration-panel"><div className="panel-heading"><div><h3>Hydration</h3><p>Keep your energy flowing.</p></div><div className="panel-icon water"><Droplets size={17}/></div></div><div className="water-display"><div className="water-ring" style={{"--progress":String(Math.min(100,water/25))+"%"} as React.CSSProperties}><div><strong>{(water/1000).toFixed(1)}<small>L</small></strong><span>of 2.5 L</span></div></div><div className="water-info"><strong>{Math.max(0,2500-water)} ml</strong><span>remaining today</span><small><Waves size={13}/> Stay hydrated</small></div></div><div className="quick-add"><span>QUICK ADD</span><div><button onClick={() => addWater(150)}>+150 ml</button><button onClick={() => addWater(250)}>+250 ml</button><button onClick={() => addWater(500)}><Plus size={14}/> 500 ml</button></div></div></section></div>
          <div className="bottom-grid"><section className="panel"><div className="panel-heading"><div><h3>Focus session</h3><p>Protect your attention.</p></div><div className="panel-icon focus"><Clock3 size={17}/></div></div><div className="focus-main"><div className="focus-time">{timeLabel}</div><div className="focus-caption">{focusRunning?"Stay in the zone":"Ready when you are"}</div><div className="focus-controls"><button className="primary-button" onClick={() => setFocusRunning(!focusRunning)}>{focusRunning?"Pause":<><Play size={15} fill="currentColor"/> Start focus</>}</button><button className="round-button" onClick={() => {setFocusRunning(false);setFocusSeconds(1500);}} aria-label="Reset timer"><RotateCcw size={16}/></button></div></div></section>
          <section className="panel"><div className="panel-heading"><div><h3>Recent activity</h3><p>Your saved sessions</p></div><button className="text-button" onClick={() => setTab("Activity")}>Open log <ArrowUpRight size={14}/></button></div>{sessions.length===0?<p className="muted-note">Your saved sessions will appear here.</p>:sessions.slice(0,3).map(s=><div className="recent-row" key={s.id}><span className="recent-icon"><Activity size={16}/></span><div><b>{s.kind}</b><small>{formatDuration(s.duration)} · {s.distance?s.distance.toFixed(2)+" km":"Distance not set"}</small></div></div>)}</section></div>
        </>}
        {tab==="Activity" && <ActivityTracker sessions={sessions} onSave={saveSession} onDelete={deleteSession} storageMode={onSignOut ? (isApiConfigured ? "API CLOUD SYNC" : "SUPABASE CLOUD SYNC") : "LOCAL PREVIEW"}/>}
        {tab==="Focus" && <section className="panel focus-page"><div className="panel-icon focus"><TimerReset/></div><div className="eyebrow">DEEP WORK MODE</div><h2>One thing at a time.</h2><p>Give your attention a place to land.</p><div className="large-timer">{timeLabel}</div><div className="focus-controls"><button className="primary-button" onClick={() => setFocusRunning(!focusRunning)}>{focusRunning?"Pause session":<><Play size={15} fill="currentColor"/> Start session</>}</button><button className="outline-button" onClick={() => {setFocusRunning(false);setFocusSeconds(1500);}}>Reset</button></div><div className="timer-presets"><button onClick={() => {setFocusRunning(false);setFocusSeconds(1500);}}>25 / 5 <small>Pomodoro</small></button><button onClick={() => {setFocusRunning(false);setFocusSeconds(3000);}}>50 / 10 <small>Deep work</small></button><button onClick={() => {setFocusRunning(false);setFocusSeconds(900);}}>15 min <small>Quick sprint</small></button></div></section>}
        {tab==="Profile" && <ProfilePage preview={!onSignOut}/>}
        {tab==="Recovery" && <div className="detail-grid"><section className="panel detail-hero"><div className="panel-icon recovery"><Moon/></div><h2>Recovery is progress.</h2><p>Sleep quality and recovery trends help you understand when to push and when to restore.</p><div className="sleep-score"><strong>86</strong><span>Sleep score · illustrative</span></div></section><section className="panel"><div className="panel-heading"><div><h3>Last night's sleep</h3><p>Example dashboard data</p></div></div><div className="sleep-total">7h 42m</div><div className="sleep-bar"><i/><i/><i/><i/></div><div className="stat-line"><span>Time asleep</span><b>7h 42m</b></div><div className="stat-line"><span>Sleep consistency</span><b>Good</b></div><div className="stat-line"><span>Resting heart rate</span><b>—</b></div><p className="muted-note">Connect Health Connect or HealthKit to import supported recovery metrics.</p></section></div>}
        <footer className="footer"><span>VITRA <b>·</b> PERFORMANCE IS A LIFESTYLE</span><span>Built for consistency <span className="footer-heart">♥</span></span></footer>
      </section>
    </main>
  </div>;
}

function ActivityTracker({sessions,onSave,onDelete,storageMode}:{sessions:Session[];onSave:(s:Session)=>void;onDelete:(id:string)=>void;storageMode:string}) {
  const [kind,setKind]=useState<ActivityKind>("Outdoor run");
  const [running,setRunning]=useState(false);
  const [elapsed,setElapsed]=useState(0);
  const [distance,setDistance]=useState("5");
  const [note,setNote]=useState("");
  const [filter,setFilter]=useState("All");
  useEffect(()=>{if(!running)return;const id=window.setInterval(()=>setElapsed(v=>v+1),1000);return()=>window.clearInterval(id);},[running]);
  const isRun=runKinds.includes(kind);
  const totalDistance=sessions.reduce((n,s)=>n+s.distance,0);
  const totalTime=sessions.reduce((n,s)=>n+s.duration,0);
  const filtered=sessions.filter(s=>filter==="All"||(filter==="Runs"&&runKinds.includes(s.kind))||(filter==="Strength"&&s.kind==="Strength")||(filter==="Other"&&!runKinds.includes(s.kind)&&s.kind!=="Strength"));
  const finish=()=>{if(elapsed===0){return;}const d=isRun?Math.max(0,Number(distance)||0):0;onSave({id:Date.now().toString(),kind,date:new Date().toISOString(),duration:elapsed,distance:d,note});setRunning(false);setElapsed(0);setNote("");};
  return <div className="activity-layout">
    <div className="activity-head"><div><div className="eyebrow">TRAINING LOG</div><h2>Build your momentum.</h2><p>Capture every session. Progress adds up.</p></div><span className="activity-status"><span/> {storageMode}</span></div>
    <div className="activity-summary"><div><span>SESSIONS LOGGED</span><strong>{sessions.length}</strong><small>All-time entries</small></div><div><span>TOTAL DISTANCE</span><strong>{totalDistance.toFixed(1)} <em>km</em></strong><small>From saved run and ride logs</small></div><div><span>TIME MOVED</span><strong>{formatDuration(totalTime)}</strong><small>Combined session time</small></div></div>
    <div className="activity-columns">
      <section className="panel session-panel"><div className="panel-heading"><div><h3>Track a session</h3><p>Choose an activity and start your timer.</p></div><div className="panel-icon"><Activity size={17}/></div></div>
        <label className="field-label" htmlFor="activity-kind">ACTIVITY TYPE</label><select id="activity-kind" className="activity-select" value={kind} onChange={e=>setKind(e.target.value as ActivityKind)} disabled={running}>{kinds.map(k=><option key={k}>{k}</option>)}</select>
        <div className="kind-hint">{isRun?<><Route size={15}/> Run session · pace and distance can be added when you finish.</>:kind==="Strength"?<><Dumbbell size={15}/> Strength session · log your training time.</>:kind==="Cycling"?<><Bike size={15}/> Cycling session · add distance after the ride.</>:<><Footprints size={15}/> Movement session · capture your active time.</>}</div>
        <div className="session-clock"><span>{running?"SESSION IN PROGRESS":"READY WHEN YOU ARE"}</span><strong>{formatTime(elapsed)}</strong><small>{running?"Timer is running · keep VITRA open":"Elapsed time for this session"}</small></div>
        <div className="session-actions">{!running?<button className="primary-button" onClick={()=>setRunning(true)}><Play size={15} fill="currentColor"/> Start session</button>:<button className="outline-button" onClick={()=>setRunning(false)}><Pause size={15}/> Pause</button>}<button className="round-button" title="Reset session" onClick={()=>{setRunning(false);setElapsed(0);}}><RotateCcw size={16}/></button></div>
        {isRun&&<><label className="field-label" htmlFor="run-distance">DISTANCE WHEN FINISHED (KM)</label><input id="run-distance" className="activity-input" type="number" min="0" step="0.01" value={distance} onChange={e=>setDistance(e.target.value)} placeholder="e.g. 5.00"/></>}
        <label className="field-label" htmlFor="session-note">SESSION NOTE <span>OPTIONAL</span></label><textarea id="session-note" className="activity-input note-input" value={note} onChange={e=>setNote(e.target.value)} placeholder="How did it feel? What did you work on?"/>
        <button className="finish-button" disabled={elapsed===0} onClick={finish}><Check size={15}/> Finish and save session</button>
        <div className="tracking-note"><Route size={15}/><span><b>GPS route tracking is not connected yet.</b> This version records elapsed time and lets you enter distance manually. Mapbox and live location tracking are planned for the next integration phase.</span></div>
      </section>
      <section className="panel activity-history"><div className="panel-heading"><div><h3>Session history</h3><p>Your recent training, in one place.</p></div><span className="history-count">{sessions.length} TOTAL</span></div>
        <div className="filter-tabs">{["All","Runs","Strength","Other"].map(f=><button key={f} className={filter===f?"selected":""} onClick={()=>setFilter(f)}>{f}</button>)}</div>
        {filtered.length===0?<div className="empty-history"><div><Activity size={22}/></div><b>No sessions here yet</b><span>Start a session to build your activity history.</span></div>:<div className="session-list">{filtered.map(s=><div className="history-item" key={s.id}><div className="history-symbol">{runKinds.includes(s.kind)?<Route size={17}/>:s.kind==="Strength"?<Dumbbell size={17}/>:<Activity size={17}/>}</div><div className="history-main"><b>{s.kind}</b><span>{new Date(s.date).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}{s.note?" · "+s.note:""}</span><small>{formatDuration(s.duration)}{s.distance?" · "+s.distance.toFixed(2)+" km":""}{s.distance&&s.duration>0?" · "+paceLabel(s.distance,s.duration):""}</small></div><button className="delete-session" title="Delete session" onClick={()=>onDelete(s.id)}><Trash2 size={15}/></button></div>)}</div>}
      </section>
    </div>
    <div className="activity-disclaimer">{storageMode === "LOCAL PREVIEW" ? "Preview sessions are stored locally in this browser. " : "Activity sessions are saved to your account with per-user access controls. "}GPS, wearable sync and automatic step counting are not active in this build.</div>
  </div>;
}
function formatTime(s:number){return Math.floor(s/60).toString().padStart(2,"0")+":"+Math.floor(s%60).toString().padStart(2,"0");}
function formatDuration(s:number){const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=s%60;return h?h+"h "+m+"m":m?m+"m "+sec+"s":sec+"s";}
function paceLabel(km:number,seconds:number){if(km<=0)return "";const p=seconds/km;return Math.floor(p/60)+":"+Math.floor(p%60).toString().padStart(2,"0")+" /km";}
function pageSubtitle(tab:Tab){return ({Activity:"Every rep, route and step adds to the bigger picture.",Focus:"Make room for the work that moves you forward.",Recovery:"Rest well. Adapt. Come back stronger.",Profile:"Your baseline, goals and body metrics — all in one place."} as Record<string,string>)[tab]||"";}
function Metric({icon,label,value,unit,progress,target,trend}:{icon:React.ReactNode;label:string;value:string;unit:string;progress:number;target:string;trend:string}){return <div className="metric-card"><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-trend"><ArrowUpRight size={13}/>{trend}</span></div><div className="metric-label">{label}</div><div className="metric-value">{value}<small>{unit}</small></div><div className="metric-progress"><i style={{width:String(progress)+"%"}}/></div><div className="metric-bottom"><span>Daily goal</span><b>{target}</b></div></div>;}
export default App;
