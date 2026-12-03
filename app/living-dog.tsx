"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Props = { target: number; direction: "left" | "right"; seated: boolean; running: boolean; onPet: () => void };

export default function LivingDog({ target, direction, seated, running, onPet }: Props) {
  const goal = useRef({ target, direction, seated, running });
  useEffect(() => { goal.current = { target, direction, seated, running }; }, [target, direction, seated, running]);
  const [pose, setPose] = useState({ x: 60, bottom: 8, direction: "left", phase: "idle" });
  useEffect(() => {
    let frame: number;
    let previous = performance.now();
    let x = 60;
    let bottom = 8;
    let facing = "left";
    const animate = (now: number) => {
      const dt = Math.min((now - previous) / 1000, .05);
      previous = now;
      const desiredX = Math.max(9, Math.min(91, goal.current.target + (goal.current.direction === "right" ? -10 : 10)));
      const desiredBottom = goal.current.seated ? 18 : 8;
      const distance = desiredX - x;
      const moving = Math.abs(distance) > .3 || Math.abs(desiredBottom - bottom) > .3;
      if (Math.abs(distance) > .3) facing = distance < 0 ? "left" : "right";
      x += Math.sign(distance) * Math.min(Math.abs(distance), dt * (goal.current.running ? 64 : 36));
      bottom += Math.sign(desiredBottom - bottom) * Math.min(Math.abs(desiredBottom - bottom), dt * 32);
      setPose({ x, bottom, direction: facing, phase: moving ? "running" : goal.current.seated ? "sitting" : "idle" });
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <button className={`living-dog dog-${pose.phase} dog-facing-${pose.direction}`} style={{ left: `${pose.x}%`, bottom: `${pose.bottom}%` }} aria-label="Pet your dog" data-phase={pose.phase} data-facing={pose.direction} onClick={(event) => { event.stopPropagation(); onPet(); }}>
    <span className="dog-body"><Image src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/assets/${pose.phase === "sitting" ? "dog-sitting" : "dog-awake"}.png`} alt={pose.phase === "sitting" ? "Your little black dog sitting beside Caitlyn" : "Your little black dog following Caitlyn"} fill unoptimized sizes="13vw" draggable={false} /></span>
    <span className="dog-shadow" aria-hidden="true" />
  </button>;
}
