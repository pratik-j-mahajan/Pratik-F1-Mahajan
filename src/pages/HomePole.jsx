import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import useParallax from "../hooks/useParallax.js";
import { useRaceStart, warmMap } from "./Home.jsx";
import "../styles/home-pole.css";

// Trial home (?home=pole): the driver on pole. Red stage, the photo in the centre, who / what / what I
// do on the left, a few live details on the right and a game-style START plate in the corner.
// The main home is untouched.

function useIST() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 10000);
    return () => clearInterval(id);
  }, []);
  return t;
}

// START plate: a slanted game button. Hover turns it into a black gantry and the five lights come on
// one by one; click runs the real start (five lights, lights out, go). It leans a little toward the pointer.
function StartPlate({ race }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 260, damping: 20, mass: 0.5 });
  const y = useSpring(0, { stiffness: 260, damping: 20, mass: 0.5 });

  const onMove = (e) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.1);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.16);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className="pole-start-mag"
      style={{ x, y }}
      onMouseMove={onMove}
      onMouseLeave={reset}
    >
      <button
        type="button"
        className={`pole-start${race.running ? " is-running" : ""}`}
        onMouseEnter={() => warmMap("high")}
        onFocus={() => warmMap("high")}
        onClick={race.start}
        aria-label="Start: lights out, enter the circuit"
      >
        <span className="pole-start-fill" aria-hidden="true" />
        <span className="pole-start-in">
          <span className="pole-lights" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <i
                key={i}
                className={race.lit >= i ? "on" : undefined}
                style={{ "--i": i }}
              />
            ))}
          </span>
          <span className="pole-start-word">Start</span>
          <span className="pole-start-key" aria-hidden="true">
            ⏎
          </span>
        </span>
      </button>
    </motion.div>
  );
}

export default function HomePole() {
  const race = useRaceStart();
  const ist = useIST();
  const parallax = useParallax(16);
  // depth: the 06 drifts most, the driver a little, the type stays put
  const driverX = useTransform(parallax.x, (v) => v * -0.35);
  const driverY = useTransform(parallax.y, (v) => v * -0.2);

  useEffect(() => {
    const t = setTimeout(() => warmMap("low"), 1800);
    return () => clearTimeout(t);
  }, []);

  // Enter starts the race, as on the main home
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Enter" || e.target.closest?.("a, button, input, textarea"))
        return;
      e.preventDefault();
      race.start();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [race]);

  return (
    <section
      className={`pole${race.running ? " is-running" : ""}`}
      style={{ "--lit": race.lit }}
      onMouseMove={parallax.onMouseMove}
      onMouseLeave={parallax.onMouseLeave}
    >
      {/* the stage: light, number, floor, driver */}
      <div className="pole-bg" aria-hidden="true" />
      <motion.div
        className="pole-num"
        aria-hidden="true"
        style={{ x: parallax.x, y: parallax.y }}
      >
        <span>
          <b>0</b>
        </span>
        <span>
          <b>6</b>
        </span>
      </motion.div>
      <div className="pole-floor" aria-hidden="true" />
      <motion.div className="pole-driver" style={{ x: driverX, y: driverY }}>
        <img
          src="/images/driver.webp"
          alt="Pratik Mahajan in his race suit"
          width="1122"
          height="1402"
          fetchPriority="high"
        />
      </motion.div>
      <div className="pole-grain" aria-hidden="true" />
      <div className="pole-dim" aria-hidden="true" />
      <div className="pole-wake" aria-hidden="true" />

      {/* who, what, what I do */}
      <div className="pole-id">
        <p className="pole-kick">
          <img
            src="/images/flag-india-round.svg"
            alt=""
            width="16"
            height="16"
          />
          Pune, India <span aria-hidden="true">/</span> No. 06
        </p>
        <h1 className="pole-name">
          <span>
            <b>Pratik</b>
          </span>{' '}
          <span>
            <b>Mahajan</b>
          </span>
        </h1>
        <p className="pole-role">
          <i aria-hidden="true" />
          Product designer
        </p>
        <p className="pole-what">
          I find where people get stuck in everyday apps, then design the simple
          fix.
        </p>
        <ul className="pole-disc" aria-label="What I work on">
          <li>Product</li>
          <li>UX</li>
          <li>UI</li>
          <li>Visual</li>
        </ul>
      </div>

      {/* a few live details */}
      <dl className="pole-data">
        <div>
          <dt>Status</dt>
          <dd>
            <i className="pole-live" aria-hidden="true" />
            Open to product design roles
          </dd>
        </div>
        <div>
          <dt>Currently</dt>
          <dd>UX breakdowns of everyday apps</dd>
        </div>
        <div>
          <dt>Local time</dt>
          <dd className="pole-mono">{ist} IST</dd>
        </div>
      </dl>

      <nav className="pole-social" aria-label="Elsewhere">
        <a
          href="https://www.linkedin.com/in/pratik-j-mahajan/"
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
        <a
          href="https://www.instagram.com/productwalaah/"
          target="_blank"
          rel="noreferrer"
        >
          Instagram <span aria-hidden="true">↗</span>
        </a>
      </nav>

      <div className="pole-go">
        <StartPlate race={race} />
        <p className="pole-hint">
          <span className="pole-hint-desk">
            or press <kbd>Enter</kbd> ·{" "}
          </span>
          lights out to the circuit
        </p>
      </div>
    </section>
  );
}
