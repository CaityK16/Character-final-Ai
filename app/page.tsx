"use client";

/* Local character cutouts keep opaque colors while the scene shows through only
   the transparent background. Movement uses the guide’s side-facing pose. */
import Image from "next/image";
import KitchenArtwork from "./kitchen-artwork";
import LivingDog from "./living-dog";
import { useCallback, useEffect, useRef, useState } from "react";

type Room = "bedroom" | "kitchen" | "living-room";
const rooms: Room[] = ["bedroom", "kitchen", "living-room"];
const roomInfo = {
  bedroom: { label: "Bedroom", detail: "Your cozy corner", icon: "☾" },
  kitchen: { label: "Kitchen", detail: "A little sunshine", icon: "♧" },
  "living-room": { label: "Living room", detail: "Warmth and little paws", icon: "♡" },
};
const livingActions = {
  laptop: { label: "Unwind with your laptop", detail: "Settle into the sofa", icon: "▱", x: 12, y: 62, target: 17, text: "A comfy seat and my laptop. Time to browse, write, and enjoy a little quiet." },
  tv: { label: "Watch a cozy show", detail: "A quiet moment by the television", icon: "▣", x: 51, y: 40, target: 50, text: "A cozy show, soft sunshine, and nowhere to rush. This is lovely." },
  play: { label: "Play with your dog", detail: "Pick up the tennis ball from the basket", icon: "♡", x: 88, y: 62, target: 82, text: "Those happy paws are ready to play!" },
};
type LivingAction = keyof typeof livingActions;
type KitchenAction = "stove" | "sink" | "fridge";
const kitchenActions = {
  stove: { label: "Cook at the stove", x: 49, y: 55, target: 49, doing: "A little warmth, a little stirring… Something delicious is on the way!", finished: "All ready! Nothing beats a little homemade comfort." },
  sink: { label: "Wash up at the sink", x: 78, y: 56, target: 77, doing: "Warm water and a few bubbles. Let’s get these dishes sparkling!", finished: "Sparkling clean! Even the little chores can feel good." },
  fridge: { label: "Open the fridge", x: 12, y: 55, target: 26, doing: "Let’s see what’s in here… A fresh little snack sounds lovely.", finished: "An apple for later. Time to close the fridge and keep everything cool!" },
};
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const MOMENTS_RESET_MS = 5 * 60 * 1000;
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
  const [outsideView, setOutsideView] = useState(false);
  const [outsideLoaded, setOutsideLoaded] = useState(false);
  const outsideViewRef = useRef(false);
  const [room, setRoom] = useState<Room>("bedroom");
  const [dogRunning, setDogRunning] = useState(false);
  const dogRunningRef = useRef(false);
  const [livingAction, setLivingAction] = useState<LivingAction | null>(null);
  const [kitchenAction, setKitchenAction] = useState<KitchenAction | null>(null);
  const [mealPhase, setMealPhase] = useState<"idle" | "turn" | "eat">("idle");
  const [kitchenReady, setKitchenReady] = useState(false);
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
  const moveTo = useCallback((next: number, keepDogRun = false) => {
    if (changingRoom.current || outsideViewRef.current) return;
    if (!keepDogRun) { dogRunningRef.current = false; setDogRunning(false); }
    pendingArrival.current = null;
    setActivity(null);
    setLivingAction(null);
    setKitchenAction(null);
    setKitchenReady(false);
    setMealPhase("idle");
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
      const step = Math.min((now - previous) / 1000, 0.05) * (dogRunning ? 52 : 28);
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
  }, [destination, dogRunning]);
  const [done, setDone] = useState<number[]>([]);
  const [message, setMessage] = useState("A whole afternoon to myself. What should we do first?");
  const [active, setActive] = useState<string | null>(null);
  const [hints, setHints] = useState(true);
  const [help, setHelp] = useState(false);
  const [night, setNight] = useState(false);
  const [ready, setReady] = useState(false);
  const [resetAt, setResetAt] = useState(0);
  const resetAtRef = useRef(0);
  const [secondsUntilReset, setSecondsUntilReset] = useState(300);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const now = Date.now();
      let nextReset = now + MOMENTS_RESET_MS;
      try {
        const saved = JSON.parse(localStorage.getItem("caitlyn-home") || "null");
        // Migrate the original checklist storage into a timed cycle.
        const items = Array.isArray(saved) ? saved : saved?.done;
        if (saved && !Array.isArray(saved) && Number.isFinite(saved.resetAt) && saved.resetAt > now && saved.resetAt <= now + MOMENTS_RESET_MS) {
          nextReset = saved.resetAt;
        }
        const expired = saved && !Array.isArray(saved) && (!Number.isFinite(saved.resetAt) || saved.resetAt <= now);
        if (!expired && Array.isArray(items)) setDone([...new Set(items.filter((n) => Number.isInteger(n) && n >= 0 && n < 4))]);
      } catch { /* Start a fresh cycle when storage is unavailable. */ }
      resetAtRef.current = nextReset;
      setResetAt(nextReset);
      setSecondsUntilReset(Math.ceil((nextReset - now) / 1000));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("caitlyn-home", JSON.stringify({ done, resetAt })); } catch { /* The game also works without storage. */ }
  }, [done, ready, resetAt]);
  useEffect(() => {
    if (!ready) return;
    function tick() {
      const now = Date.now();
      if (now >= resetAtRef.current) {
        const elapsedCycles = Math.floor((now - resetAtRef.current) / MOMENTS_RESET_MS) + 1;
        resetAtRef.current += elapsedCycles * MOMENTS_RESET_MS;
        setResetAt(resetAtRef.current);
        setDone([]);
      }
      setSecondsUntilReset(Math.max(0, Math.ceil((resetAtRef.current - now) / 1000)));
    }
    const interval = window.setInterval(tick, 1000);
    // Browsers can suspend timers in the background; catch up on return.
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, [ready]);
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
  useEffect(() => {
    if (!kitchenAction || (kitchenAction === "stove" && mealPhase !== "idle")) return;
    const timer = window.setTimeout(() => {
      setKitchenReady(true);
      if (kitchenAction === "stove") {
        setMealPhase("turn");
        setMessage("All cooked! Let’s turn around and try a bite.");
      } else setMessage(kitchenActions[kitchenAction].finished);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [kitchenAction, mealPhase]);
  useEffect(() => {
    if (mealPhase === "idle") return;
    const timer = window.setTimeout(() => {
      if (mealPhase === "turn") {
        setMealPhase("eat");
        setMessage("Mmm… a warm toasted sandwich. Let’s enjoy every little bite!");
      } else {
        setMealPhase("idle");
        setKitchenAction(null);
        setKitchenReady(false);
        setActive(null);
        setMessage("Yum! That was delicious. What shall we do next?");
      }
    }, mealPhase === "turn" ? 450 : 5400);
    return () => window.clearTimeout(timer);
  }, [mealPhase]);
  useEffect(() => {
    if (!outsideView || !outsideLoaded) return;
    // Count the two seconds only once the supplied photo is ready to display.
    const timer = window.setTimeout(() => {
      outsideViewRef.current = false;
      setOutsideView(false);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [outsideView, outsideLoaded]);
  useEffect(() => {
    if (!outsideView) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [outsideView]);
  function runWithDog() {
    if (changingRoom.current || outsideViewRef.current) return;
    dogRunningRef.current = true;
    setDogRunning(true);
    setActive("A little run with your dog");
    setMessage("Come on, little one! Let’s race around the room!");
    const route = [25, 76, 35, 58];
    let stop = 0;
    const nextLeg = () => {
      if (!dogRunningRef.current) return;
      const target = route[stop++];
      if (target === undefined) {
        dogRunningRef.current = false;
        setDogRunning(false);
        setLivingAction("play");
        setMessage("That was fun! Those happy paws are ready for a little breather.");
        return;
      }
      moveTo(target, true);
      if (Math.abs(positionRef.current - target) < .01) nextLeg();
      else pendingArrival.current = nextLeg;
    };
    nextLeg();
  }
  function interactLiving(action: LivingAction) {
    if (changingRoom.current || outsideViewRef.current) return;
    const item = livingActions[action];
    if (action === "play") { runWithDog(); return; }
    moveTo(item.target);
    setActive(item.label);
    setMessage("Let’s take a little moment in the living room…");
    const arrive = () => { setLivingAction(action); setMessage(item.text); };
    if (Math.abs(positionRef.current - item.target) < 0.01) arrive();
    else pendingArrival.current = arrive;
  }
  function interactKitchen(action: KitchenAction) {
    if (changingRoom.current || outsideViewRef.current) return;
    const item = kitchenActions[action];
    moveTo(item.target);
    setActive(item.label);
    setMessage(`Let’s walk over to the ${action}…`);
    const arrive = () => { setKitchenAction(action); setMessage(item.doing); };
    if (Math.abs(positionRef.current - item.target) < 0.01) arrive();
    else pendingArrival.current = arrive;
  }
  function interact(spot: typeof spots[number]) {
    if (changingRoom.current || outsideViewRef.current) return;
    const target = room === "living-room" ? 83 : room === "kitchen" ? 77 : spot.px;
    moveTo(target);
    setActive(spot.name);
    setMessage(`Let’s ${spot.name.toLowerCase()}…`);
    const arrive = () => {
      setActivity(spot.task);
      if (spot.task === 3) {
        outsideViewRef.current = true;
        setOutsideView(true);
      }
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
    if (next === room || changingRoom.current || outsideViewRef.current) return;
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
      positionRef.current = 50;
      destinationRef.current = 50;
      setPosition(50);
      setDestination(50);
      setNight(false);
      setMessage(transition.next === "living-room" ? "White walls, warm sunshine, and my little dog. Let’s make ourselves at home." : transition.next === "bedroom" ? "Back in my favorite little room. Let's get cozy." : "So much sunshine in here! Let's pause by the window for a moment.");
      setTransition({ ...transition, stage: "reveal" });
    } else if (transition.stage === "reveal" && event.animationName === "camera-reveal") {
      changingRoom.current = false;
      setTransition(null);
    }
  }
  function finishCurrentActivity() {
    if (changingRoom.current || outsideViewRef.current) return;
    if (kitchenAction === "stove" && mealPhase === "idle") {
      setKitchenReady(true);
      setMealPhase("turn");
      setMessage("All cooked! Let’s turn around and try a bite.");
      return;
    }
    if (activity === 1) {
      if (ivyPhase !== "water") return;
      setDone((d) => d.includes(1) ? d : [...d, 1]);
      setIvyPhase("pickup");
      setMessage("All watered! Let’s put you back on the shelf.");
    } else {
      const closingMessage = kitchenAction ? kitchenActions[kitchenAction].finished : "That was lovely. What shall we do next?";
      moveTo(positionRef.current);
      setActive(null);
      setMessage(closingMessage);
    }
  }
  const dialogueChoices = room === "bedroom" ? [
    { id: "read", label: "Read a book", detail: "Get comfy in the reading chair", icon: "▤", selected: activity === 0, complete: done.includes(0) },
    { id: "rest", label: "Take a little nap", detail: "Curl up on the bed", icon: "☾", selected: activity === 2, complete: done.includes(2) },
    { id: "plant", label: "Care for the ivy", detail: "Give your leafy friend a drink", icon: "♧", selected: activity === 1, complete: done.includes(1) },
    { id: "window", label: "Watch the world outside", detail: "Slow down and enjoy the view", icon: "☀", selected: activity === 3, complete: done.includes(3) },
  ] : room === "kitchen" ? [
    { id: "cook", label: "Make something warm", detail: "Head to the stove", icon: "♨", selected: kitchenAction === "stove", complete: false },
    { id: "wash", label: "Wash the dishes", detail: "A few bubbles and a fresh start", icon: "◌", selected: kitchenAction === "sink", complete: false },
    { id: "snack", label: "Find a little snack", detail: "See what’s in the fridge", icon: "♡", selected: kitchenAction === "fridge", complete: false },
    { id: "window", label: "Enjoy the sunshine", detail: "Take a moment by the window", icon: "☀", selected: activity === 3, complete: done.includes(3) },
  ] : [
    ...Object.entries(livingActions).map(([id, item]) => ({ id, label: item.label, detail: item.detail, icon: item.icon, selected: livingAction === id, complete: false })),
    { id: "window", label: "Enjoy the garden view", detail: "Watch the sunlight through the window", icon: "☀", selected: activity === 3, complete: done.includes(3) },
  ];
  const nextRoom = rooms[(rooms.indexOf(room) + 1) % rooms.length];
  const activityLabels = ["reading in the armchair", "watering the ivy", "lying on the bed", "looking out of the window"];
  return (
    <main className="home-app" style={{"--character-sheet": `url("${base}/assets/caitlyn-poses.png")`, "--activity-sheet": `url("${base}/assets/caitlyn-activities.png")`, "--lifting-sprite": `url("${base}/assets/caitlyn-lifting-v3.png")`, "--eating-sheet": `url("${base}/assets/caitlyn-eating.png")`, "--sitting-sprite": `url("${base}/assets/caitlyn-sitting-back.png")`, "--laptop-sprite": `url("${base}/assets/caitlyn-laptop.png")`} as React.CSSProperties}>
      <header className="topbar">
        <a className="brand" href={base + "/"} aria-label="Little Home home"><span className="brand-icon">⌂</span><span>little home<span className="brand-dot">✿</span></span></a>
        <div className="header-note">a little world, all your own</div>
        <button className="icon-button help-button" onClick={() => setHelp(true)} aria-label="How to play">?</button>
      </header>
      <div className="page-heading"><div><div className="eyebrow">SLOW DAYS · SMALL JOYS</div><h1>There’s no place like home.</h1><p>Settle in, wander a little, and make yourself at home.</p></div><div className="day-label"><span>☀</span><div>Day 01<small>A lovely afternoon</small></div></div></div>
      <div className="game-layout">
        <section className="game-card" aria-label="House exploration game">
          <div className="game-toolbar"><div className="room-title"><span className="tiny-dot" />{`The ${roomInfo[room].label.toLowerCase()}`}<span className="room-floor">{room === "bedroom" ? "UPSTAIRS" : "DOWNSTAIRS"}</span></div><button onClick={() => setHints(!hints)} className={hints ? "hint-button selected" : "hint-button"} aria-pressed={hints}>✧ <span>{hints ? "Hints on" : "Hints off"}</span></button></div>
          <div className={`scene ${night ? "night" : ""} ${transition && transition.stage !== "center" ? "room-changing" : ""}`} aria-busy={!!transition} data-dog-run={dogRunning ? "running" : "idle"} data-activity={activity ?? "none"} data-ivy-phase={ivyPhase} data-kitchen-action={kitchenAction ?? "none"} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); moveTo((e.clientX - r.left) / r.width * 100); }}>
            <Art name={room} className="room-background" />
            {room === "kitchen" && <KitchenArtwork action={kitchenAction === "stove" && mealPhase !== "idle" ? null : kitchenAction} />}
            {room === "bedroom" && <>
              <div className="furniture lights"><Art name="lights" /></div><div className="furniture shelf"><Art name="shelf-clean" /></div>
              <div className={`ivy-plant ${ivyOnDesk ? "on-desk" : "on-shelf"} ivy-${ivyPhase}`} role="img" aria-label={`Ivy ${ivyPhase === "return" ? "being lifted back to the shelf" : ivyPhase === "lower" ? "being carried down" : ivyOnDesk ? "on the bedside table" : "on the shelf"}`}><Art name="ivy-pot" /></div><div className="furniture rug"><Art name="rug" /></div><div className="furniture chair"><Art name="chair" /></div><div className="furniture nightstand"><Art name="nightstand" /></div><div className="furniture bed"><Art name="bed" /></div><div className="furniture candle"><Art name="candle" /></div><button className="furniture lamp" aria-label="Turn bedside lamp on or off" onClick={(e) => {e.stopPropagation(); setNight(!night); setMessage(night ? "Let the sunshine in!" : "A soft glow for a cozy evening.");}}><Art name="lamp" /></button>
              <button className="object-target bed-target" aria-label="Rest on the bed" onClick={(e) => { e.stopPropagation(); interact(spots[2]); }} />
              <button className="object-target chair-target" aria-label="Sit and read in the armchair" onClick={(e) => { e.stopPropagation(); interact(spots[0]); }} />
              <button className={`object-target plant-target ${ivyOnDesk ? "on-desk" : ""}`} aria-label={ivyOnDesk ? "Water the ivy on the table" : "Water the shelf plant"} onClick={(e) => { e.stopPropagation(); interact(spots[1]); }} />
              <button className="object-target window-target" aria-label="Gaze out of the bedroom window" onClick={(e) => { e.stopPropagation(); interact(spots[3]); }} />
              {spots.map((s, i) => <button key={s.name} data-task={s.task} className={`hotspot ${hints ? "visible" : ""} ${done.includes(i) ? "complete" : ""}`} style={{left: `${s.task === 1 && ivyOnDesk ? 55 : s.x}%`, top: `${s.task === 1 && ivyOnDesk ? 44 : s.y}%`}} onClick={(e) => { e.stopPropagation(); interact(s); }} aria-label={s.name}><span>{done.includes(i) ? "✓" : "+"}</span><span className="spot-label">{s.name}</span></button>)}
            </>}
            {room === "kitchen" && <>
              {(Object.keys(kitchenActions) as KitchenAction[]).map((action) => {
                const item = kitchenActions[action];
                return <div key={action}>
                  <button className={`object-target kitchen-target kitchen-target-${action}`} aria-label={item.label} onClick={(e) => { e.stopPropagation(); interactKitchen(action); }} />
                  <button className={`hotspot kitchen-hint-${action} ${hints && kitchenAction !== action ? "visible" : ""}`} style={{left:`${item.x}%`,top:`${item.y}%`}} aria-label={`${item.label} hint`} onClick={(e) => { e.stopPropagation(); interactKitchen(action); }}><span>+</span><span className="spot-label">{item.label}</span></button>
                </div>;
              })}
            </>}
            {room === "living-room" && <>
                <Art name="living-room-empty-basket" className="dog-basket-background" />
                <LivingDog target={livingAction === "laptop" ? 20 : activity === 3 ? 83 : position} direction={facing} seated={livingAction === "tv" || livingAction === "laptop"} running={dogRunning} onPet={() => { if (!changingRoom.current && !outsideViewRef.current) setMessage("Who’s a good little dog? You are! I love having you by my side."); }} />
              {!dogRunning && <button className="bed-ball-target" aria-label="Play with your dog" disabled={!!transition} onClick={(event) => { event.stopPropagation(); runWithDog(); }}><span className="tennis-ball bed-tennis-ball" aria-hidden="true" /></button>}
              {livingAction === "laptop" && <Art name="living-room" className="sofa-foreground" />}
              {livingAction === "tv" && <div className="tv-screen"><Image src={`${base}/assets/tv-show.png`} alt="Naruto, Sakura, and Kakashi overlooking the Hidden Leaf Village" fill unoptimized sizes="22vw" /></div>}
              {(Object.keys(livingActions) as LivingAction[]).map((action) => {
                const item = livingActions[action];
                if (action === "play") return null;
                return <div key={action}><button className={`object-target living-target-${action}`} aria-label={item.label} onClick={(e) => { e.stopPropagation(); interactLiving(action); }} /><button className={`hotspot ${hints && livingAction !== action ? "visible" : ""}`} style={{left:`${item.x}%`,top:`${item.y}%`}} aria-label={`${item.label} hint`} onClick={(e) => { e.stopPropagation(); interactLiving(action); }}><span>+</span><span className="spot-label">{item.label}</span></button></div>;
              })}
              <button className="object-target living-target-window" aria-label="Gaze out of the living room window" onClick={(e) => { e.stopPropagation(); interact(spots[3]); }} />
              <button className={`hotspot ${hints ? "visible" : ""}`} style={{left:"88%",top:"32%"}} aria-label="Enjoy the garden view hint" onClick={(e) => { e.stopPropagation(); interact(spots[3]); }}><span>+</span><span className="spot-label">Enjoy the garden view</span></button>
            </>}
            {room === "kitchen" && <button className={`hotspot ${hints ? "visible" : ""}`} style={{left:"79%",top:"30%"}} aria-label="Enjoy the sunshine" onClick={(e) => {e.stopPropagation(); interact(spots[3]);}}><span>+</span><span className="spot-label">Enjoy the sunshine</span></button>}
            <div ref={characterRef} className={`character ${walking ? "walking" : "idle"} ${dogRunning ? "running" : ""} ${livingAction === "tv" ? "watching-tv" : livingAction === "laptop" ? "using-laptop" : ""} facing-${facing} ${activity !== null ? `activity activity-${activity}` : ""} ${room === "kitchen" ? "in-kitchen" : room === "living-room" ? "in-living-room" : ""} ivy-actor-${ivyPhase} ${kitchenAction ? `using-${kitchenAction}` : ""} ${mealPhase !== "idle" ? `meal-${mealPhase}` : ""}`} data-facing={livingAction === "laptop" ? "right" : livingAction === "tv" ? "back" : mealPhase !== "idle" ? "front" : kitchenAction && kitchenAction !== "fridge" ? "back" : activity === 3 ? "back" : walking ? facing : "front"} data-activity={activity === null ? "none" : activityLabels[activity]} style={{left:`${position}%`}}><div className="character-pose"><div className="character-sprite" role="img" aria-label={`Caitlyn ${livingAction === "laptop" ? "sitting on the sofa using her laptop" : livingAction === "tv" ? "sitting on the carpet facing the TV" : mealPhase === "eat" ? "eating a toasted sandwich facing the camera" : mealPhase === "turn" ? "turning to face the camera" : kitchenAction ? kitchenActions[kitchenAction].label.toLowerCase() : activity === 1 && ivyPhase !== "water" ? `${ivyPhase === "reach" ? "reaching for" : ivyPhase === "lower" ? "lowering" : ivyPhase === "pickup" ? "picking up" : ivyPhase === "return" || ivyPhase === "settle" ? "returning" : "placing"} the ivy` : activity !== null ? activityLabels[activity] : walking ? `walking ${facing}` : "standing"}`} />{dogRunning && <span className="tennis-ball" role="img" aria-label="Tennis ball in Caitlyn’s hand" />}</div><span className="character-shadow" />{activity === 2 && <span className="sleep-bubbles" aria-hidden="true">z<span>z</span><span>z</span></span>}{activity === 1 && ivyPhase === "water" && <span className="water-drops" aria-hidden="true">⋮</span>}</div>
            {kitchenAction && <button className="finish-activity" disabled={mealPhase === "turn"} onClick={(e) => { e.stopPropagation(); finishCurrentActivity(); }}>{mealPhase === "turn" ? "Turning around…" : mealPhase === "eat" ? "Finish eating" : kitchenAction === "fridge" ? "Close fridge" : kitchenAction === "stove" ? "Ready to eat" : kitchenReady ? "All done" : "Finish up"} ↗</button>}
            {activity !== null && (activity !== 1 || ivyPhase === "water") && <button className="finish-activity" onClick={(e) => { e.stopPropagation();
              if (activity === 1) {
                setDone((d) => d.includes(1) ? d : [...d, 1]);
                setIvyPhase("pickup");
                setMessage("All watered! Let’s put you back on the shelf.");
              } else {
                moveTo(positionRef.current); setMessage("That was lovely. What shall we do next?"); setActive(null);
              } }}> {activity === 2 ? "Wake up" : "All done"} ↗</button>}
            <div className="scene-location">⌂ &nbsp; CAITLYN’S HOME</div><button className="next-room" onClick={(e) => {e.stopPropagation(); changeRoom(nextRoom);}}>{roomInfo[nextRoom].label} <span>→</span></button>
          </div>
          <div className="dialogue"><div className="portrait"><div className="portrait-sprite" /></div><div className="dialogue-copy"><div className="speaker">CAITLYN <span>{active ? "a little moment of joy" : "feeling right at home"}</span></div><p aria-live="polite">{message}</p></div><span className="dialogue-flower">✿</span></div>
          <section className="dialogue-choices" aria-labelledby="choices-heading">
            <div className="choices-heading"><div><span className="eyebrow">YOU CHOOSE THE NEXT LITTLE MOMENT</span><h2 id="choices-heading">{transition ? "A new room, a new little story…" : walking ? "On my way… what’s next?" : "What should we do?"}</h2></div><span className="choices-flower" aria-hidden="true">✿</span></div>
            <div className="choices-grid">
              {dialogueChoices.map((choice, index) => <button key={`${room}-${choice.id}`} disabled={!!transition} aria-pressed={choice.selected} className={`choice-card ${choice.selected ? "chosen" : ""}`} onClick={() => {
                  if (choice.id === "tv" || choice.id === "play" || choice.id === "laptop") interactLiving(choice.id);
                  else if (choice.id === "read") interact(spots[0]);
                  else if (choice.id === "rest") interact(spots[2]);
                  else if (choice.id === "plant") interact(spots[1]);
                  else if (choice.id === "window") interact(spots[3]);
                  else if (choice.id === "cook") interactKitchen("stove");
                  else if (choice.id === "wash") interactKitchen("sink");
                  else if (choice.id === "snack") interactKitchen("fridge");
                }}>
                <span className="choice-number">{choice.selected ? "✓" : index + 1}</span><span className="choice-copy"><span className="choice-title">{choice.label}</span><span className="choice-detail">{choice.selected ? "Doing this now" : choice.detail}</span></span><span className="choice-icon" aria-hidden="true">{choice.icon}</span>
              </button>)}
            </div>
            <div className="choice-followups">
              {(activity !== null || kitchenAction || livingAction) && <button className="choice-finish" disabled={!!transition || mealPhase === "turn" || (activity === 1 && ivyPhase !== "water")} onClick={finishCurrentActivity}>{mealPhase === "turn" ? "Turning around…" : mealPhase === "eat" ? "Finish eating" : kitchenAction === "stove" ? "Ready to eat" : activity === 1 && ivyPhase !== "water" ? "Taking care of the ivy…" : activity === 2 ? "Wake up and do something else" : kitchenAction === "fridge" ? "Close the fridge" : "Finish this little moment"} <span aria-hidden="true">↗</span></button>}
              <button className="choice-room" disabled={!!transition} onClick={() => changeRoom(nextRoom)}>{`Let’s explore the ${roomInfo[nextRoom].label.toLowerCase()}`} <span aria-hidden="true">→</span></button>
            </div>
          </section>
          <div className="game-footer"><span><span className="mouse-icon">↖</span> Click or tap to walk · Select <b>+</b> to interact</span><span className="keyboard-hint"><kbd>←</kbd><kbd>→</kbd> to move</span></div>
        </section>
        <aside className="sidebar">
          <section className="rooms-panel"><div className="eyebrow">YOUR LITTLE WORLD</div><h2>Room to roam</h2><p>Every room has a little story.</p><div className="room-list">{rooms.map((r) => <button key={r} className={`room-option ${room === r ? "current" : ""}`} onClick={() => changeRoom(r)}><span className={`room-illustration ${r}`}>{roomInfo[r].icon}</span><span>{roomInfo[r].label}<small>{roomInfo[r].detail}</small></span><span className="room-arrow">{room === r ? "●" : "→"}</span></button>)}</div></section>
          <section className="moments-panel"><div className="moments-title"><span className="eyebrow">LITTLE MOMENTS</span><span>{done.length}/4</span></div><h2>A little self-care</h2><p>No rush. Just a few nice things.</p><p className="moments-reset">Resets in <span>{Math.floor(secondsUntilReset / 60)}:{String(secondsUntilReset % 60).padStart(2, "0")}</span></p><div className="progress-track"><span style={{width:`${done.length / 4 * 100}%`}} /></div><ul>{tasks.map((t,i) => <li key={t} className={done.includes(i) ? "finished" : ""}><span className="task-check">{done.includes(i) ? "✓" : ""}</span>{t}</li>)}</ul><div className="gentle-note"><span>✧</span>{done.length === 4 ? "A lovely day, made by you. All little moments found!" : "The little things make a lovely day."}</div></section>
          <div className="sidebar-bottom"><span>❀</span><p>A soft place to land.<br />A little space to just be.</p></div>
        </aside>
      </div>
      <footer className="page-footer"><span>Made for taking it slow.</span><span>EXPLORE. INTERACT. FEEL AT HOME. <span>✿</span></span></footer>
      <div className={`outside-view ${outsideView ? "is-visible" : ""}`} aria-hidden={!outsideView} role="img" aria-label="Caitlyn’s view outside: sunlight streaming through a green forest">
        <Image src={`${base}/assets/outside-forest.jpg`} alt="Sunlight streaming through tall trees over a green forest floor" fill unoptimized loading="eager" sizes="100vw" onLoad={() => setOutsideLoaded(true)} />
      </div>
      {transition && transition.stage !== "center" && <div className={`room-transition ${transition.stage}`} role="status" aria-label={transition.stage === "reveal" ? `Caitlyn turning away and walking into the ${transition.next}` : `Walking to the ${transition.next}`}>
        <div className="transition-veil" />
        <div className="camera-character" onAnimationEnd={finishTransition} style={{"--start-x": `${transition.x}px`, "--start-y": `${transition.y}px`, "--actor-width": `${transition.width}px`, "--actor-height": `${transition.height}px`, "--camera-zoom": transition.zoom, "--face-y": `${transition.height * 0.30}px`} as React.CSSProperties}>
          <div className="camera-body"><div className="character-sprite" /></div>
        </div>
        <span className="transition-caption">Off to the {transition.next}…</span>
      </div>}
      {help && <div className="modal-backdrop" onClick={() => setHelp(false)}><section className="help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()}><button autoFocus className="close-help icon-button" onClick={() => setHelp(false)} aria-label="Close help">×</button><div className="eyebrow">WELCOME HOME</div><h2 id="help-title">Your own little world.</h2><p>Click or tap the floor to move Caitlyn. On a keyboard, use the left and right arrow keys or A and D.</p><p>Choose what Caitlyn does next using the options under her dialogue, or tap the furniture and + markers. Caitlyn will walk over, then sit, rest, or water the plant. Click the floor or choose All done to finish. Visit the kitchen and living room using the room buttons, and tap the bedside lamp for an evening glow.</p><p>Your little moments are saved on this device and reset every five minutes. Take your time.</p><button className="primary-button" onClick={() => setHelp(false)}>Make yourself at home →</button></section></div>}
    </main>
  );
}
