import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bell, CalendarDays,
  Check, ChevronDown, CircleHelp, Clock3, Droplets, Flame, Footprints,
  Home, Moon, MoreHorizontal, Play, Plus, RotateCcw, Settings, Sparkles,
  TimerReset, TrendingUp, Trophy, Waves, Zap
} from "lucide-react";

type Tab = "Overview" | "Activity" | "Focus" | "Recovery";
const nav: { label: Tab; icon: typeof Home }[] = [
  { label: "Overview", icon: Home },
  { label: "Activity", icon: Activity },
  { label: "Focus", icon: Clock3 },
  { label: "Recovery", icon: Moon },
];

function App() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [water, setWater] = useState(1800);
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusDone, setFocusDone] = useState(0);
  const [notice, setNotice] = useState("");
  const [activityFilter, setActivityFilter] = useState("Week");

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSeconds((s) => {
        if (s <= 1) {
          setFocusRunning(false);
          setFocusDone((n) => n + 1);
          setNotice("Focus session complete. Nice work.");
          return 25 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning]);

  const timeLabel = useMemo(() => {
    const m = Math.floor(focusSeconds / 60).toString().padStart(2, "0");
    const s = (focusSeconds % 60).toString().padStart(2, "0");
    return m + ":" + s;
  }, [focusSeconds]);

  const addWater = (amount: number) => {
    setWater((v) => Math.min(5000, v + amount));
    setNotice(`Added ${amount} ml of water.`);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => setTab("Overview")}>
          <span className="brand-mark">V</span><span>VITRA<span className="brand-dot">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          {nav.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${tab === label ? "active" : ""}`} onClick={() => setTab(label)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === "Activity" && <span className="nav-count">3</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={17} /></div>
            <strong>Make every day count.</strong>
            <p>Your consistency is your superpower.</p>
            <button onClick={() => setNotice("Your performance insights are coming soon.")}>Explore insights <ArrowUpRight size={14} /></button>
          </div>
          <button className="nav-item"><Settings size={18} /> <span>Settings</span></button>
          <div className="profile-mini"><div className="avatar">K</div><div><strong>KAiZER</strong><small>Personal space</small></div><MoreHorizontal size={18} /></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <b>{tab}</b></div>
          <div className="top-actions"><span className="date-pill"><CalendarDays size={15} /> Wednesday, Dec 24</span><button className="icon-button" aria-label="Notifications" onClick={() => setNotice("You're all caught up.")}><Bell size={18} /></button><div className="avatar small">K</div></div>
        </header>

        <section className="page-wrap">
          <div className="welcome-row">
            <div><div className="eyebrow"><span className="live-dot" /> YOUR PERFORMANCE, IN FOCUS</div><h1>{tab === "Overview" ? "Good morning, KAiZER." : tab}</h1><p className="subtitle">{tab === "Overview" ? "Small actions. Strong momentum. Let's make today count." : pageSubtitle(tab)}</p></div>
            <button className="outline-button" onClick={() => setNotice("Your weekly report is being prepared.")}><BarChart3 size={16} /> Weekly report <ArrowUpRight size={14} /></button>
          </div>

          {notice && <div className="toast"><Check size={16} />{notice}<button onClick={() => setNotice("")}>×</button></div>}

          {tab === "Overview" && <>
            <div className="section-heading"><div><h2>Today's snapshot</h2><p>Your daily baseline at a glance.</p></div><button className="text-button" onClick={() => setTab("Activity")}>View activity <ArrowUpRight size={15} /></button></div>
            <div className="metric-grid">
              <Metric icon={<Footprints />} label="Steps" value="8,420" unit="steps" progress={84} target="10,000" trend="+12.4%" />
              <Metric icon={<Droplets />} label="Hydration" value={(water / 1000).toFixed(1)} unit="litres" progress={Math.min(100, water / 25)} target="2.5 L" trend="On track" />
              <Metric icon={<Moon />} label="Sleep" value="7h 42m" unit="last night" progress={96} target="8 hours" trend="+38 min" />
              <Metric icon={<Zap />} label="Focus" value={focusDone ? String(focusDone * 25) : "95"} unit="minutes" progress={63} target="150 min" trend="+18%" />
            </div>

            <div className="content-grid">
              <section className="panel activity-panel">
                <div className="panel-heading"><div><h3>Activity overview</h3><p>Your movement through the week</p></div><button className="select-button" onClick={() => setActivityFilter(activityFilter === "Week" ? "Month" : "Week")}>{activityFilter} <ChevronDown size={14} /></button></div>
                <div className="chart-legend"><span><i className="legend-orange" /> Steps</span><span><i className="legend-muted" /> Active minutes</span></div>
                <div className="bar-chart">
                  {[["M",58,32],["T",74,43],["W",86,55],["T",65,38],["F",92,62],["S",48,25],["S",70,44]].map(([day,a,b],i) => <div className="bar-group" key={i}><div className="bars"><span className="bar muted" style={{height: `${b}%`}} /><span className={`bar ${i===2?"today":""}`} style={{height: `${a}%`}} /></div><small>{day}</small></div>)}
                </div>
                <div className="chart-foot"><span><TrendingUp size={15} /> <b>+16.8%</b> vs. last week</span><span>Weekly movement</span></div>
              </section>

              <section className="panel hydration-panel">
                <div className="panel-heading"><div><h3>Hydration</h3><p>Keep your energy flowing.</p></div><div className="panel-icon water"><Droplets size={17} /></div></div>
                <div className="water-display"><div className="water-ring" style={{"--progress": `${Math.min(100, water / 25)}%`} as React.CSSProperties}><div><strong>{(water/1000).toFixed(1)}<small>L</small></strong><span>of 2.5 L</span></div></div><div className="water-info"><strong>{Math.max(0,Math.round(2500-water))} ml</strong><span>remaining today</span><small><Waves size={13} /> Stay hydrated</small></div></div>
                <div className="quick-add"><span>QUICK ADD</span><div><button onClick={() => addWater(150)}>+150 ml</button><button onClick={() => addWater(250)}>+250 ml</button><button onClick={() => addWater(500)}><Plus size={14} /> 500 ml</button></div></div>
              </section>
            </div>

            <div className="bottom-grid">
              <section className="panel focus-card"><div className="panel-heading"><div><h3>Focus session</h3><p>Protect your attention. Do meaningful work.</p></div><div className="panel-icon focus"><Clock3 size={17} /></div></div><div className="focus-main"><div className="focus-time">{timeLabel}</div><div className="focus-caption">{focusRunning ? "Stay in the zone" : "Ready when you are"}</div><div className="focus-controls"><button className="primary-button" onClick={() => setFocusRunning(!focusRunning)}>{focusRunning ? "Pause" : <><Play size={15} fill="currentColor" /> Start focus</>}</button><button className="round-button" aria-label="Reset timer" onClick={() => {setFocusRunning(false);setFocusSeconds(25*60);}}><RotateCcw size={16}/></button></div></div><div className="focus-footer"><span><span className="tiny-dot" /> Deep work</span><span>25 min session</span></div></section>
              <section className="panel goals-card"><div className="panel-heading"><div><h3>Daily consistency</h3><p>Show up for the things that matter.</p></div><Trophy size={19} className="trophy-icon" /></div><div className="goal-row"><div className="goal-symbol orange"><Activity size={17}/></div><div className="goal-copy"><strong>Move your body</strong><span>8,420 / 10,000 steps</span><div className="progress-track"><i style={{width:"84%"}} /></div></div><b>84%</b></div><div className="goal-row"><div className="goal-symbol blue"><Droplets size={17}/></div><div className="goal-copy"><strong>Stay hydrated</strong><span>{water.toLocaleString()} / 2,500 ml</span><div className="progress-track"><i style={{width:`${Math.min(100,water/25)}%`}} /></div></div><b>{Math.min(100,Math.round(water/25))}%</b></div><div className="goal-row"><div className="goal-symbol purple"><Clock3 size={17}/></div><div className="goal-copy"><strong>Deep work</strong><span>{focusDone * 25 + 95} / 150 minutes</span><div className="progress-track"><i style={{width:`${Math.min(100,(focusDone*25+95)/1.5)}%`}} /></div></div><b>{Math.min(100,Math.round((focusDone*25+95)/1.5))}%</b></div></section>
            </div>
          </>}

          {tab === "Activity" && <div className="detail-grid"><section className="panel detail-hero"><div className="panel-icon"><Activity /></div><h2>Move with intention.</h2><p>Track your training, runs, walks and everyday movement. Your activity history will live here.</p><div className="activity-types"><span><Footprints/> Walking</span><span><Activity/> Running</span><span><Flame/> Strength</span></div><button className="primary-button" onClick={() => setNotice("Workout tracking will be enabled when GPS and workout sessions are connected.")}> <Play size={15} fill="currentColor"/> Start activity</button></section><section className="panel"><div className="panel-heading"><div><h3>Movement stats</h3><p>Today's activity</p></div></div><div className="stat-line"><span>Steps</span><b>8,420</b></div><div className="stat-line"><span>Distance</span><b>6.2 km</b></div><div className="stat-line"><span>Active time</span><b>68 min</b></div><div className="stat-line"><span>Active energy</span><b>324 kcal</b></div><p className="muted-note">Demo values — connect device health data for live tracking.</p></section></div>}

          {tab === "Focus" && <section className="panel focus-page"><div className="panel-icon focus"><TimerReset/></div><div className="eyebrow">DEEP WORK MODE</div><h2>One thing at a time.</h2><p>Give your attention a place to land.</p><div className="large-timer">{timeLabel}</div><div className="focus-controls"><button className="primary-button" onClick={() => setFocusRunning(!focusRunning)}>{focusRunning ? "Pause session" : <><Play size={15} fill="currentColor"/> Start session</>}</button><button className="outline-button" onClick={() => {setFocusRunning(false);setFocusSeconds(25*60);}}>Reset</button></div><div className="timer-presets"><button onClick={() => {setFocusRunning(false);setFocusSeconds(25*60);}}>25 / 5 <small>Pomodoro</small></button><button onClick={() => {setFocusRunning(false);setFocusSeconds(50*60);}}>50 / 10 <small>Deep work</small></button><button onClick={() => {setFocusRunning(false);setFocusSeconds(15*60);}}>15 min <small>Quick sprint</small></button></div></section>}

          {tab === "Recovery" && <div className="detail-grid"><section className="panel detail-hero"><div className="panel-icon recovery"><Moon/></div><h2>Recovery is progress.</h2><p>Sleep quality and recovery trends help you understand when to push and when to restore.</p><div className="sleep-score"><strong>86</strong><span>Sleep score · illustrative</span></div></section><section className="panel"><div className="panel-heading"><div><h3>Last night's sleep</h3><p>Example dashboard data</p></div></div><div className="sleep-total">7h 42m</div><div className="sleep-bar"><i/><i/><i/><i/></div><div className="stat-line"><span>Time asleep</span><b>7h 42m</b></div><div className="stat-line"><span>Sleep consistency</span><b>Good</b></div><div className="stat-line"><span>Resting heart rate</span><b>—</b></div><p className="muted-note">Connect Health Connect or HealthKit to import supported recovery metrics.</p></section></div>}
          <footer className="footer"><span>VITRA <b>·</b> PERFORMANCE IS A LIFESTYLE</span><span>Built for consistency <span className="footer-heart">♥</span></span></footer>
        </section>
      </main>
    </div>
  );
}

function pageSubtitle(tab: Tab) {
  return ({ Activity: "Every rep, route and step adds to the bigger picture.", Focus: "Make room for the work that moves you forward.", Recovery: "Rest well. Adapt. Come back stronger." } as Record<string,string>)[tab] || "";
}

function Metric({icon,label,value,unit,progress,target,trend}:{icon:React.ReactNode;label:string;value:string;unit:string;progress:number;target:string;trend:string}) {
  return <div className="metric-card"><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-trend"><ArrowUpRight size={13}/>{trend}</span></div><div className="metric-label">{label}</div><div className="metric-value">{value}<small>{unit}</small></div><div className="metric-progress"><i style={{width:`${progress}%`}}/></div><div className="metric-bottom"><span>Daily goal</span><b>{target}</b></div></div>;
}

export default App;