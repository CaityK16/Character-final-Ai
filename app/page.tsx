"use client";

/* Local character cutouts keep opaque colors while the scene shows through only
   the transparent background. Movement uses the guide’s side-facing pose. */
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Room = "bedroom" | "kitchen";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const tasks = ["Take a little reading break", "Water your leafy friend", "Make time to rest", "Enjoy the golden hour"];
const spots = [
  { name: "Read a book", x: 15, y: 57, px: 27, task: 0, text: "Just one more chapter… A quiet corner and a good book are all I need." },
  { name: "Water the ivy", x: 53, y: 30, px: 48, task: 1, text: "A little water, a little sunshine. There you go, little friend!" },
  { name: "Take a rest", x: 81, y: 57, px: 65, task: 2, text: "Fluffy pillows and my favorite blanket. Now this is what home feels like." },
  { name: "Look outside", x: 30, y: 27, px: 36, task: 3, text: "The whole world looks a little softer in the afternoon sunshine." },
];
function Art({ name, className = "", style }: { name: string; className?: string; style?: React.CSSProperties }) {
  return <Image src={`${base}/assets/${name}.png`} alt="" fill unoptimized draggable={false} className={className} style={style} />;
}
export default function Home() {
  const [room, setRoom] = useState<Room>("bedroom");
  const [activity, setActivity] = useState<number | null>(null);
  const [ivyPhase, setIvyPhase] = useState<"idle" | "reach" | "lower" | "place" | "water" | "pickup" | "return" | "settle">("idle");
  const [ivyOnDesk, setIvyOnDesk] = useState(false);
  const pendingArrival = useRef<(() => void) | null>(null);
  const changingRoom = useRef(false);
  const characterRef = useRef<HTMLDivElement>(null);
  const [transition, setTransition] = useState<{
    next: Room; stage: "center" | "turn" | "approach" | "reveal";
    x: number; y: number; width: number; height: number; zoom: number;
  } | null>(null);
  const [position, setPosition] = useState(46);
  const positionRef = useRef(46);
  const destinationRef = useRef(46);
  const [destination, setDestination] = useState(46);
  const [facing, setFacing] = useState<"left" | "right">("right");
  const walking = Math.abs(destination - position) > 0.01;
  const moveTo = useCallback((next: number) => {
    if (changingRoom.current) return;
    pendingArrival.current = null;
    setActivity(null);
    setIvyPhase("idle");
    setIvyOnDesk(false);
    const target = Math.max(15, Math.min(85, next));
    if (Math.abs(target - positionRef.current) > 0.01) {
      setFacing(target < positionRef.current ? "left" : "right");
    }
    destinationRef.current = target;
    setDestination(target);
  }, []);
  useEffect(() => {
    let frame: number;
    let previous = performance.now();
    const animate = (now: number) => {
      const distance = destination - positionRef.current;
      const step = Math.min((now - previous) / 1000, 0.05) * 28;
      previous = now;
      const next = Math.abs(distance) <= step ? destination : positionRef.current + Math.sign(distance) * step;
      positionRef.current = next;
      setPosition(next);
      if (next !== destination) frame = requestAnimationFrame(animate);
      else {
        const onArrival = pendingArrival.current;
        pendingArrival.current = null;
        onArrival?.();
      }
    };
    if (positionRef.current !== destination) frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [destination]);
  const [done, setDone] = useState<number[]>([]);
  const [message, setMessage] = useState("A whole afternoon to myself. What should we do first?");
  const [active, setActive] = useState<string | null>(null);
  const [hints, setHints] = useState(true);
  const [help, setHelp] = useState(false);
  const [night, setNight] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
    try { const saved = JSON.parse(localStorage.getItem("caitlyn-home") || "[]"); if (Array.isArray(saved)) setDone(saved.filter((n) => Number.isInteger(n) && n >= 0 && n < 4)); } catch { /* Start fresh if stored data is unavailable. */ }
    setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem("caitlyn-home", JSON.stringify(done)); } catch { /* The game also works without storage. */ } } }, [done, ready]);
  useEffect(() => {
    function move(e: KeyboardEvent) {
      if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); moveTo(destinationRef.current - 4); }
      if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); moveTo(destinationRef.current + 4); }
      if (e.key === "Escape") { setHelp(false); setActive(null); }
    }
    window.addEventListener("keydown", move); return () => window.removeEventListener("keydown", move);
  }, [moveTo]);
  useEffect(() => {
    if (ivyPhase === "idle") return;
    const timer = window.setTimeout(() => {
      if (ivyPhase === "reach") {
        setIvyPhase("lower");
        setMessage("Got you! Let’s bring you down gently.");
      } else if (ivyPhase === "lower") {
        setIvyPhase("place");
        setIvyOnDesk(true);
        setMessage("Right here on the table. A perfect spot for a drink.");
      } else if (ivyPhase === "place") {
        setIvyPhase("water");
        setMessage(spots[1].text);
      } else if (ivyPhase === "water") {
        setDone((d) => d.includes(1) ? d : [...d, 1]);
        setIvyPhase("pickup");
        setMessage("All watered! Let’s put you back in your sunny spot.");
      } else if (ivyPhase === "pickup") {
        setIvyPhase("return");
        setIvyOnDesk(false);
        setMessage("Up you go, nice and gently…");
      } else if (ivyPhase === "return") {
        setIvyPhase("settle");
        setMessage("Back on the shelf, happy and hydrated.");
      } else {
        setIvyPhase("idle");
        setActivity(null);
        setActive(null);
        setMessage("There you go, little ivy. What shall we do next?");
      }
    }, ivyPhase === "water" ? 3200 : ivyPhase === "place" || ivyPhase === "settle" ? 850 : 1300);
    return () => window.clearTimeout(timer);
  }, [ivyPhase]);
  // At center, pause briefly in the front pose before the camera approach.
  useEffect(() => {
    if (transition?.stage !== "turn") return;
    const timer = window.setTimeout(() => setTransition((t) => t ? { ...t, stage: "approach" } : null), 350);
    return () => window.clearTimeout(timer);
  }, [transition?.stage]);
  function interact(spot: typeof spots[number]) {
    if (changingRoom.current) return;
    const target = room === "kitchen" ? 77 : spot.px;
    moveTo(target);
    setActive(spot.name);
    setMessage(`Let’s ${spot.name.toLowerCase()}…`);
    const arrive = () => {
      setActivity(spot.task);
      if (spot.task === 1) {
        setIvyPhase("reach");
        setMessage("Let me lift you off the shelf first, little ivy.");

      } else {
        setMessage(spot.text);
        setDone((d) => d.includes(spot.task) ? d : [...d, spot.task]);
      }
    };
    if (Math.abs(positionRef.current - target) < 0.01) arrive();
    else pendingArrival.current = arrive;
  }
  function changeRoom(next: Room) {
    if (next === room || changingRoom.current) return;
    // The normal side-facing walk finishes at room center before zooming.
    moveTo(50);
    setActive(null);
    const sceneBounds = characterRef.current?.parentElement?.getBoundingClientRect();
    const width = sceneBounds ? sceneBounds.width * 0.2 : 120;
    const height = sceneBounds ? sceneBounds.height * 0.4 : 160;
    const centered = Math.abs(positionRef.current - 50) < 0.01;
    changingRoom.current = true;
    setTransition({ next, stage: centered ? "turn" : "center",
      x: sceneBounds ? sceneBounds.left + sceneBounds.width * 0.5 : window.innerWidth / 2,
      y: sceneBounds ? sceneBounds.top + sceneBounds.height * 0.52 : window.innerHeight / 2,
      width, height, zoom: Math.max(window.innerWidth / (width * 0.5), window.innerHeight / (height * 0.3)) * 1.3 });
    if (!centered) pendingArrival.current = () => setTransition((t) => t ? { ...t, stage: "turn" } : null);
    setMessage("Off to the next room. Come along!");
  }
  function finishTransition(event: React.AnimationEvent<HTMLDivElement>) {
    if (!transition || event.target !== event.currentTarget) return;
    if (transition.stage === "approach" && event.animationName === "camera-approach") {
      setRoom(transition.next);
      positionRef.current = 46;
      destinationRef.current = 46;
      setPosition(46);
      setDestination(46);
      setNight(false);
      setMessage(transition.next === "bedroom" ? "Back in my favorite little room. Let's get cozy." : "So much sunshine in here! Let's pause by the window for a moment.");
      setTransition({ ...transition, stage: "reveal" });
    } else if (transition.stage === "reveal" && event.animationName === "camera-reveal") {
      changingRoom.current = false;
      setTransition(null);
    }
  }
  const activityLabels = ["reading in the armchair", "watering the ivy", "lying on the bed", "looking out of the window"];
  return (
    <main className="home-app" style={{"--character-sheet": `url("${base}/assets/caitlyn-poses.png")`, "--activity-sheet": `url("${base}/assets/caitlyn-activities.png")`, "--lifting-sprite": `url("${base}/assets/caitlyn-lifting-v3.png")`} as React.CSSProperties}>
      <header className="topbar">
        <a className="brand" href={base + "/"} aria-label="Little Home home"><span className="brand-icon">⌂</span><span>little home<span className="brand-dot">✿</span></span></a>
        <div className="header-note">a little world, all your own</div>
        <button className="icon-button help-button" onClick={() => setHelp(true)} aria-label="How to play">?</button>
      </header>
      <div className="page-heading"><div><div className="eyebrow">SLOW DAYS · SMALL JOYS</div><h1>There’s no place like home.</h1><p>Settle in, wander a little, and make yourself at home.</p></div><div className="day-label"><span>☀</span><div>Day 01<small>A lovely afternoon</small></div></div></div>
      <div className="game-layout">
        <section className="game-card" aria-label="House exploration game">
          <div className="game-toolbar"><div className="room-title"><span className="tiny-dot" />{room === "bedroom" ? "The bedroom" : "The kitchen"}<span className="room-floor">{room === "bedroom" ? "UPSTAIRS" : "DOWNSTAIRS"}</span></div><button onClick={() => setHints(!hints)} className={hints ? "hint-button selected" : "hint-button"} aria-pressed={hints}>✧ <span>{hints ? "Hints on" : "Hints off"}</span></button></div>
          <div className={`scene ${night ? "night" : ""} ${transition && transition.stage !== "center" ? "room-changing" : ""}`} aria-busy={!!transition} data-activity={activity ?? "none"} data-ivy-phase={ivyPhase} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); moveTo((e.clientX - r.left) / r.width * 100); }}>
            <Art name={room} className="room-background" />
            {room === "bedroom" && <>
              <div className="furniture lights"><Art name="lights" /></div><div className="furniture shelf"><Art name="shelf-clean" /></div>
              <div className={`ivy-plant ${ivyOnDesk ? "on-desk" : "on-shelf"} ivy-${ivyPhase}`} role="img" aria-label={`Ivy ${ivyPhase === "return" ? "being lifted back to the shelf" : ivyPhase === "lower" ? "being carried down" : ivyOnDesk ? "on the bedside table" : "on the shelf"}`}><Art name="ivy-pot" /></div><div className="furniture rug"><Art name="rug" /></div><div className="furniture chair"><Art name="chair" /></div><div className="furniture nightstand"><Art name="nightstand" /></div><div className="furniture bed"><Art name="bed" /></div><div className="furniture candle"><Art name="candle" /></div><button className="furniture lamp" aria-label="Turn bedside lamp on or off" onClick={(e) => {e.stopPropagation(); setNight(!night); setMessage(night ? "Let the sunshine in!" : "A soft glow for a cozy evening.");}}><Art name="lamp" /></button>
              <button className="object-target bed-target" aria-label="Rest on the bed" onClick={(e) => { e.stopPropagation(); interact(spots[2]); }} />
              <button className="object-target chair-target" aria-label="Sit and read in the armchair" onClick={(e) => { e.stopPropagation(); interact(spots[0]); }} />
              <button className={`object-target plant-target ${ivyOnDesk ? "on-desk" : ""}`} aria-label={ivyOnDesk ? "Water the ivy on the table" : "Water the shelf plant"} onClick={(e) => { e.stopPropagation(); interact(spots[1]); }} />
              <button className="object-target window-target" aria-label="Gaze out of the bedroom window" onClick={(e) => { e.stopPropagation(); interact(spots[3]); }} />
              {spots.map((s, i) => <button key={s.name} data-task={s.task} className={`hotspot ${hints ? "visible" : ""} ${done.includes(i) ? "complete" : ""}`} style={{left: `${s.task === 1 && ivyOnDesk ? 55 : s.x}%`, top: `${s.task === 1 && ivyOnDesk ? 44 : s.y}%`}} onClick={(e) => { e.stopPropagation(); interact(s); }} aria-label={s.name}><span>{done.includes(i) ? "✓" : "+"}</span><span className="spot-label">{s.name}</span></button>)}
            </>}
            {room === "kitchen" && <button className={`hotspot ${hints ? "visible" : ""}`} style={{left:"79%",top:"30%"}} aria-label="Enjoy the sunshine" onClick={(e) => {e.stopPropagation(); interact(spots[3]);}}><span>+</span><span className="spot-label">Enjoy the sunshine</span></button>}
            <div ref={characterRef} className={`character ${walking ? "walking" : "idle"} facing-${facing} ${activity !== null ? `activity activity-${activity}` : ""} ${room === "kitchen" ? "in-kitchen" : ""} ivy-actor-${ivyPhase}`} data-facing={activity === 3 ? "back" : walking ? facing : "front"} data-activity={activity === null ? "none" : activityLabels[activity]} style={{left:`${position}%`}}><div className="character-pose"><div className="character-sprite" role="img" aria-label={`Caitlyn ${activity === 1 && ivyPhase !== "water" ? `${ivyPhase === "reach" ? "reaching for" : ivyPhase === "lower" ? "lowering" : ivyPhase === "pickup" ? "picking up" : ivyPhase === "return" || ivyPhase === "settle" ? "returning" : "placing"} the ivy` : activity !== null ? activityLabels[activity] : walking ? `walking ${facing}` : "standing"}`} /></div><span className="character-shadow" />{activity === 2 && <span className="sleep-bubbles" aria-hidden="true">z<span>z</span><span>z</span></span>}{activity === 1 && ivyPhase === "water" && <span className="water-drops" aria-hidden="true">⋮</span>}</div>
            {activity !== null && (activity !== 1 || ivyPhase === "water") && <button className="finish-activity" onClick={(e) => { e.stopPropagation();
              if (activity === 1) {
                setDone((d) => d.includes(1) ? d : [...d, 1]);
                setIvyPhase("pickup");
                setMessage("All watered! Let’s put you back on the shelf.");
              } else {
                moveTo(positionRef.current); setMessage("That was lovely. What shall we do next?"); setActive(null);
              } }}> {activity === 2 ? "Wake up" : "All done"} ↗</button>}
            <div className="scene-location">⌂ &nbsp; CAITLYN’S HOME</div><button className="next-room" onClick={(e) => {e.stopPropagation(); changeRoom(room === "bedroom" ? "kitchen" : "bedroom");}}>{room === "bedroom" ? "Kitchen" : "Bedroom"} <span>→</span></button>
          </div>
          <div className="dialogue"><div className="portrait"><div className="portrait-sprite" /></div><div className="dialogue-copy"><div className="speaker">CAITLYN <span>{active ? "a little moment of joy" : "feeling right at home"}</span></div><p aria-live="polite">{message}</p></div><span className="dialogue-flower">✿</span></div>
          <div className="game-footer"><span><span className="mouse-icon">↖</span> Click or tap to walk · Select <b>+</b> to interact</span><span className="keyboard-hint"><kbd>←</kbd><kbd>→</kbd> to move</span></div>
        </section>
        <aside className="sidebar">
          <section className="rooms-panel"><div className="eyebrow">YOUR LITTLE WORLD</div><h2>Room to roam</h2><p>Every room has a little story.</p><div className="room-list">{(["bedroom", "kitchen"] as Room[]).map((r) => <button key={r} className={`room-option ${room === r ? "current" : ""}`} onClick={() => changeRoom(r)}><span className={`room-illustration ${r}`}>{r === "bedroom" ? "☾" : "♧"}</span><span>{r === "bedroom" ? "Bedroom" : "Kitchen"}<small>{r === "bedroom" ? "Your cozy corner" : "A little sunshine"}</small></span><span className="room-arrow">{room === r ? "●" : "→"}</span></button>)}</div></section>
          <section className="moments-panel"><div className="moments-title"><span className="eyebrow">LITTLE MOMENTS</span><span>{done.length}/4</span></div><h2>A little self-care</h2><p>No rush. Just a few nice things.</p><div className="progress-track"><span style={{width:`${done.length / 4 * 100}%`}} /></div><ul>{tasks.map((t,i) => <li key={t} className={done.includes(i) ? "finished" : ""}><span className="task-check">{done.includes(i) ? "✓" : ""}</span>{t}</li>)}</ul><div className="gentle-note"><span>✧</span>{done.length === 4 ? "A lovely day, made by you. All little moments found!" : "The little things make a lovely day."}</div></section>
          <div className="sidebar-bottom"><span>❀</span><p>A soft place to land.<br />A little space to just be.</p></div>
        </aside>
      </div>
      <footer className="page-footer"><span>Made for taking it slow.</span><span>EXPLORE. INTERACT. FEEL AT HOME. <span>✿</span></span></footer>
      {transition && transition.stage !== "center" && <div className={`room-transition ${transition.stage}`} role="status" aria-label={`Walking to the ${transition.next}`}>
        <div className="transition-veil" />
        <div className="camera-character" onAnimationEnd={finishTransition} style={{"--start-x": `${transition.x}px`, "--start-y": `${transition.y}px`, "--actor-width": `${transition.width}px`, "--actor-height": `${transition.height}px`, "--camera-zoom": transition.zoom, "--face-y": `${transition.height * 0.30}px`} as React.CSSProperties}>
          <div className="camera-body"><div className="character-sprite" /></div>
        </div>
        <span className="transition-caption">Off to the {transition.next}…</span>
      </div>}
      {help && <div className="modal-backdrop" onClick={() => setHelp(false)}><section className="help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()}><button autoFocus className="close-help icon-button" onClick={() => setHelp(false)} aria-label="Close help">×</button><div className="eyebrow">WELCOME HOME</div><h2 id="help-title">Your own little world.</h2><p>Click or tap the floor to move Caitlyn. On a keyboard, use the left and right arrow keys or A and D.</p><p>Tap the furniture or + markers to discover activities. Caitlyn will walk over, then sit, rest, or water the plant. Click the floor or choose All done to finish. Visit the kitchen using the room buttons, and tap the bedside lamp for an evening glow.</p><p>Your little moments are saved on this device. There’s no timer—take your time.</p><button className="primary-button" onClick={() => setHelp(false)}>Make yourself at home →</button></section></div>}
    </main>
  );
}
