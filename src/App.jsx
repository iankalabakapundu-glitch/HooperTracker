import { useEffect, useMemo, useState } from "react";
import "./App.css";

const TABS = {
  DASHBOARD: "Dashboard",
  WORKOUT: "Log Workout",
  SHOTS: "Log Shots",
  FEEL: "Log Feel",
  PROGRESS: "Progress",
};

function StatCard({ label, value, sub }) {
  return (
    <div className="card">
      <div className="muted">{label}</div>
      <div className="stat">{value}</div>
      {sub ? <div className="muted">{sub}</div> : null}
    </div>
  );
}
const DRILL_LIBRARY = {
  "Ball Handling": [
    "Handle Series",
    "Stationary Dribble (Pound)",
    "Low Pound Series",
    "In-and-Out Series",
    "Cross / Between / Behind Combo",
    "Two-Ball Dribbling",
    "Tennis Ball Dribbling",
    "Cone Dribble Combo",
    "Change-of-Pace Dribbles",
    "Retreat & Re-Attack Dribbles",
    "Custom...",
  ],
  "Shooting (Form / Spot-Up)": [
    "Form Shooting",
    "One-Hand Form Shooting",
    "Spot Shooting (5 spots)",
    "Catch & Shoot Midrange",
    "Catch & Shoot 3s",
    "Free Throws",
    "Partner Shooting",
    "Game-Speed Spot Shooting",
    "Custom...",
  ],
  "Off-Dribble / Creation": [
    "Pull-Up Midrange",
    "Pull-Up 3s",
    "One-Dribble Pull-Ups",
    "Two-Dribble Pull-Ups",
    "Step-Back Shooting",
    "Side-Step Shooting",
    "Escape Dribble Pull-Ups",
    "Combo Move → Shot",
    "Custom...",
  ],
  Finishing: [
    "Mikan Drill",
    "Reverse Mikan",
    "Power Finishes",
    "Floaters",
    "Inside Hand Finishes",
    "Outside Hand Finishes",
    "Contact Finishing",
    "Euro Step Finishes",
    "Pro Hop Finishes",
    "Spin Finishes",
    "Custom...",
  ],
  Defense: [
    "Defensive Slides",
    "Closeouts",
    "Mirror Slides",
    "Slide → Sprint → Slide",
    "Recovery Defense",
    "On-Ball Containment",
    "Help-Side Rotations",
    "Defensive Footwork",
    "Custom...",
  ],
  "Athletic / Conditioning": [
    "Sprint Intervals",
    "Suicides",
    "Full-Court Finishing",
    "Change-of-Direction Sprints",
    "Jump Series",
    "Plyometric Work",
    "Speed Ladder",
    "Reaction Drills",
    "Custom...",
  ],
  "Recovery / Skill": [
    "Light Handle Flow",
    "Shooting Rhythm Work",
    "Stretching / Mobility",
    "Film Study",
    "Visualization",
    "Cooldown Shooting",
    "Custom...",
  ],
};

function WorkoutTab({ selectedDate, viewMode }) {

const categories = Object.keys(DRILL_LIBRARY);

const [category, setCategory] = useState(categories[0]);
const [drillChoice, setDrillChoice] = useState(DRILL_LIBRARY[categories[0]][0]);
const [customDrill, setCustomDrill] = useState("");
const [drillName, setDrillName] = useState("");
const [volume, setVolume] = useState("");

const [notes, setNotes] = useState("");

const [workoutItems, setWorkoutItems] = useState(() => {
  try {
    const raw = localStorage.getItem("ht_workoutItems");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
});
useEffect(() => {
  const first = DRILL_LIBRARY[category][0];
  setDrillChoice(first);
  setCustomDrill("");
}, [category]);

useEffect(() => {
  try {
    localStorage.setItem("ht_workoutItems", JSON.stringify(workoutItems));
  } catch (err) {
    // ignore storage errors so the app doesn't crash
    console.warn("Could not save workoutItems:", err);
  }
}, [workoutItems]);
const visibleItems = useMemo(() => {
  return workoutItems.filter((item) =>
    isInSelectedWindow(item.dateKey, selectedDate, viewMode)
  );
}, [workoutItems, selectedDate, viewMode]);

function addDrill(e) {
  e.preventDefault();

  const finalDrillName =
    drillChoice === "Custom..." ? customDrill.trim() : (drillName || drillChoice).trim();

  if (!finalDrillName || !volume.trim()) {
    alert("Please select a drill (or type a custom one) AND volume/time.");
    return;
  }

  const newItem = {
    dateKey: selectedDate,
    id: crypto.randomUUID(),
    drillName: finalDrillName,
    volume: volume.trim(),
    notes: notes.trim(),
    createdAt: new Date().toISOString(),
    category,
  };

  setWorkoutItems((prev) => [newItem, ...prev]);

  setCategory(categories[0]);
  setDrillName("");
  setVolume("");
  setNotes("");
  setCustomDrill("");
}

  function removeDrill(id) {
    setWorkoutItems((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <div className="card">
      <h2>Log Workout</h2>
      <p className="muted">
        Add drills for today. Example: “Handle Series” + “10 min”.
      </p>

      <form onSubmit={addDrill} className="form">
        <div className="field">
          <label className="label">Drill name</label>
          <input
            className="input"
            value={drillName}
            onChange={(e) => setDrillName(e.target.value)}
            placeholder="Ball handling / Form shooting / Finishing..."
          />
        </div>

        <div className="field">
          <label className="label">Volume / time</label>
          <input
            className="input"
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            placeholder="10 min OR 3x20 OR 50 makes..."
          />
        </div>

        <div className="field">
          <label className="label">Notes (optional)</label>
          <input
            className="input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Felt tight / left hand sloppy / focus on pace..."
          />
        </div>

        <button className="btn" type="submit">
          Add Drill
        </button>
      </form>

      <div className="divider" />

      <h3>Today’s Drills</h3>

    {visibleItems.length === 0 ? (
  <p className="muted">No drills yet. Add your first one above.</p>
) : (
  <div className="listStack">
    {visibleItems.map((item) => (
      <div key={item.id} className="card">
        <div className="row space">
          <div>
            <div className="stat" style={{ fontSize: 18 }}>
              {item.drillName}
            </div>
            <div className="muted">{item.volume}</div>
            {item.notes ? <div className="muted">📝 {item.notes}</div> : null}
          </div>
          <button className="btn ghost" onClick={() => removeDrill(item.id)}>
            Remove
          </button>
        </div>
      </div>
    ))}
  </div>
)}
    </div>
  );
}
function ShotTypeBreakdown({ shotLogs }) {
  const rows = useMemo(() => {
    const map = new Map();

    for (const s of shotLogs) {
      const cur = map.get(s.type) || { type: s.type, made: 0, att: 0 };
      cur.att += 1;
      if (s.made) cur.made += 1;
      map.set(s.type, cur);
    }

    return Array.from(map.values())
      .map((r) => ({
        ...r,
        pct: r.att === 0 ? 0 : Math.round((r.made / r.att) * 100),
      }))
      .sort((a, b) => b.att - a.att);
  }, [shotLogs]);

  if (rows.length === 0) {
    return <p className="muted">No shots yet. Log some shots to see breakdown.</p>;
  }

  return (
    <div className="listStack">
      {rows.map((r) => (
        <div key={r.type} className="card">
          <div className="row space">
            <div>
              <div className="stat" style={{ fontSize: 18 }}>
                {r.type}
              </div>
              <div className="muted">
                {r.made}/{r.att} made
              </div>
            </div>
            <div className="stat">{r.pct}%</div>
          </div>
        </div>
      ))}
    </div>
  );
}
function dateKeyFromTs(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

function daysBetween(aDateKey, bDateKey) {
  const a = new Date(aDateKey + "T00:00:00");
  const b = new Date(bDateKey + "T00:00:00");
  const ms = Math.abs(a - b);
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function isInSelectedWindow(itemDateKey, selectedDate, viewMode) {
  if (!itemDateKey) return false;
  if (viewMode === "Today") return itemDateKey === selectedDate;
  // Week = last 7 days including selected date
  return daysBetween(itemDateKey, selectedDate) <= 6;
}

export default function App() {
  const [tab, setTab] = useState(TABS.DASHBOARD);

  const [shotType, setShotType] = useState(() => {
    return localStorage.getItem("ht_shotType") || "Corner 3";
  });

  const [shotLogs, setShotLogs] = useState(() => {
    try {
      const raw = localStorage.getItem("ht_shotLogs");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("ht_shotType", shotType);
  }, [shotType]);

  useEffect(() => {
    try {
      localStorage.setItem("ht_shotLogs", JSON.stringify(shotLogs));
    } catch (err) {
      console.warn("Could not save shotLogs:", err);
    }
  }, [shotLogs]);

  const [shotsMade, setShotsMade] = useState(() => {
    const raw = localStorage.getItem("ht_shotsMade");
    return raw ? Number(raw) : 0;
  });

  const [shotsAttempted, setShotsAttempted] = useState(() => {
    const raw = localStorage.getItem("ht_shotsAttempted");
    return raw ? Number(raw) : 0;
  });

  const [handleFeel, setHandleFeel] = useState(() => {
    const raw = localStorage.getItem("ht_handleFeel");
    return raw ? Number(raw) : 3;
  });
  const [shotFeel, setShotFeel] = useState(() => {
    const raw = localStorage.getItem("ht_shotFeel");
    return raw ? Number(raw) : 3;
  });
  const [energyFeel, setEnergyFeel] = useState(() => {
    const raw = localStorage.getItem("ht_energyFeel");
    return raw ? Number(raw) : 3;
  });
const [selectedDate, setSelectedDate] = useState(() => {
  return localStorage.getItem("ht_selectedDate") || new Date().toISOString().slice(0, 10);
});

const [viewMode, setViewMode] = useState(() => {
  return localStorage.getItem("ht_viewMode") || "Today"; // "Today" or "Week"
});

useEffect(() => {
  localStorage.setItem("ht_selectedDate", selectedDate);
}, [selectedDate]);

useEffect(() => {
  localStorage.setItem("ht_viewMode", viewMode);
}, [viewMode]);

  useEffect(() => {
    localStorage.setItem("ht_shotsMade", String(shotsMade));
  }, [shotsMade]);

  useEffect(() => {
    localStorage.setItem("ht_shotsAttempted", String(shotsAttempted));
  }, [shotsAttempted]);

  useEffect(() => {
    localStorage.setItem("ht_handleFeel", String(handleFeel));
  }, [handleFeel]);

  useEffect(() => {
    localStorage.setItem("ht_shotFeel", String(shotFeel));
  }, [shotFeel]);

  useEffect(() => {
    localStorage.setItem("ht_energyFeel", String(energyFeel));
  }, [energyFeel]);

const filteredShotLogs = useMemo(() => {
  return shotLogs.filter((s) =>
    isInSelectedWindow(s.dateKey || dateKeyFromTs(s.ts), selectedDate, viewMode)
  );
}, [shotLogs, selectedDate, viewMode]);

const {
  shotsMade: windowShotsMade,
  shotsAttempted: windowShotsAttempted,
  shootingPct: windowShootingPct,
} = useMemo(() => {
  const attempted = filteredShotLogs.length;
  const made = filteredShotLogs.filter((s) => s.made).length;
  const pct = attempted === 0 ? 0 : Math.round((made / attempted) * 100);
  return { shotsMade: made, shotsAttempted: attempted, shootingPct: pct };
}, [filteredShotLogs]);


return (
    <div className="app">
      <header className="topbar">
        <div className="row" style={{ marginTop: 6 }}>
  <div className="field" style={{ maxWidth: 220 }}>
    <label className="label">Date</label>
    <input
      className="input"
      type="date"
      value={selectedDate}
      onChange={(e) => setSelectedDate(e.target.value)}
    />
  </div>

  <div className="field" style={{ maxWidth: 220 }}>
    <label className="label">View</label>
    <select
      className="input"
      value={viewMode}
      onChange={(e) => setViewMode(e.target.value)}
    >
      <option>Today</option>
      <option>Week</option>
    </select>
  </div>
</div>

        <div>
          <h1 className="title">HooperTracker</h1>
          <p className="muted">
            Track workouts, shots, and “feel” — build your game.
          </p>
        </div>

        <nav className="tabs">
          {Object.values(TABS).map((t) => (
            <button
              key={t}
              className={`tab ${tab === t ? "active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        {tab === TABS.DASHBOARD && (
          <>
            <h2>Dashboard</h2>

            <div className="grid">
              <StatCard
                label="Shooting % (today)"
                value={`${windowShootingPct}%`}
                sub={`${windowShotsMade}/${windowShotsAttempted} made`}
              />
              <StatCard
                label="Handle (feel)"
                value={`${handleFeel}/5`}
                sub="How tight did it feel?"
              />
              <StatCard
                label="Shot (feel)"
                value={`${shotFeel}/5`}
                sub="Confidence + rhythm"
              />
              <StatCard
                label="Energy"
                value={`${energyFeel}/5`}
                sub="Fresh → tired"
              />
            </div>

            <div className="card">
              <h3>What to do next</h3>
              <ol className="list">
                <li>
                  Log your shots (makes/misses) in <b>Log Shots</b>.
                </li>
                <li>
                  Rate your feel in <b>Log Feel</b>.
                </li>
                <li>
                  Add drills for today in <b>Log Workout</b>.
                </li>
              </ol>
            </div>
          </>
        )}

{tab === TABS.WORKOUT && (
  <WorkoutTab selectedDate={selectedDate} viewMode={viewMode} />
)}


       {tab === TABS.SHOTS && (
  <div className="card">
    <h2>Log Shots</h2>
    <p className="muted">Pick a shot type, then log makes/misses.</p>

    <div className="row">
      <select
        className="input"
        value={shotType}
        onChange={(e) => setShotType(e.target.value)}
        style={{ maxWidth: 220 }}
      >
        <option>Free Throw</option>
        <option>Corner 3</option>
        <option>Wing 3</option>
        <option>Top 3</option>
        <option>Midrange</option>
        <option>Pull-up</option>
        <option>Finish</option>
      </select>

<button
  className="btn"
  onClick={() =>
    setShotLogs((prev) => [
      {
        id: crypto.randomUUID(),
        type: shotType,
        made: true,
        ts: Date.now(),
        dateKey: selectedDate,
      },
      ...prev,
    ])
  }
>
  + Made
</button>

<button
  className="btn"
  onClick={() =>
    setShotLogs((prev) => [
      {
        id: crypto.randomUUID(),
        type: shotType,
        made: false,
        ts: Date.now(),
        dateKey: selectedDate,
      },
      ...prev,
    ])
  }
>
  + Miss
</button>

      <button className="btn ghost" onClick={() => setShotLogs([])}>
        Reset All
      </button>
    </div>

    <div className="grid">
      <StatCard label="Made" value={windowShotsMade} />
      <StatCard label="Attempted" value={windowShotsAttempted} />
      <StatCard label="Overall %" value={`${windowShootingPct}%`} />
    </div>

    <div className="divider" />

    <h3>% By Shot Type</h3>

<ShotTypeBreakdown shotLogs={filteredShotLogs} />

  </div>
)}

        {tab === TABS.FEEL && (
          <div className="card">
            <h2>Log Feel</h2>
            <p className="muted">Rate today from 1 (bad) to 5 (great).</p>

            <div className="sliderBlock">
              <label className="label">
                Handle: <b>{handleFeel}</b>/5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={handleFeel}
                onChange={(e) => setHandleFeel(Number(e.target.value))}
              />
            </div>

            <div className="sliderBlock">
              <label className="label">
                Shot Feel: <b>{shotFeel}</b>/5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={shotFeel}
                onChange={(e) => setShotFeel(Number(e.target.value))}
              />
            </div>

            <div className="sliderBlock">
              <label className="label">
                Energy: <b>{energyFeel}</b>/5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={energyFeel}
                onChange={(e) => setEnergyFeel(Number(e.target.value))}
              />
            </div>
          </div>
        )}

        {tab === TABS.PROGRESS && (
          <div className="card">
            <h2>Progress</h2>
            <p className="muted">
              Coming soon: charts over time once we save data.
            </p>
          </div>
        )}
        </main>
      </div>
    );
  }
