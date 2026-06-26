import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { ChevronRight, Clock3 } from "lucide-react";
import "./styles.css";

const MODIFIERS_IN_IMAGE_ORDER = [
  "Speedy Enemies",
  "Glass",
  "Quarantine",
  "Fog",
  "Limitation",
  "Flying Enemies",
  "Jailed",
  "Exploding Enemies",
  "Inflation",
  "Committed",
  "Hidden Enemies",
  "Broke",
  "Healthy Enemies",
];

const SLOT_HOURS = 3;
const SLOT_MS = SLOT_HOURS * 60 * 60 * 1000;
const SCHEDULE_OFFSET = 5;
const LOCAL_IMAGES = import.meta.glob("./img/*", {
  eager: true,
  import: "default",
  query: "?url",
});

const MODIFIER_IMAGES = Object.fromEntries(
  Object.entries(LOCAL_IMAGES).map(([path, src]) => {
    const fileName = path
      .split("/")
      .pop()
      .replace(/\.[^.]+$/, "");
    return [normalizeImageKey(fileName), src];
  }),
);

function normalizeImageKey(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getModifierImage(name) {
  const localImage = MODIFIER_IMAGES[normalizeImageKey(name)];

  if (localImage) {
    return localImage;
  }

  const initials = name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const hue =
    [...name].reduce((total, char) => total + char.charCodeAt(0), 0) % 360;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="16" fill="hsl(${hue} 72% 34%)"/>
      <circle cx="56" cy="22" r="18" fill="hsl(${(hue + 42) % 360} 78% 58%)" opacity=".85"/>
      <path d="M12 62L35 29l14 20 9-12 12 25H12z" fill="rgb(255, 255, 255)"/>
      <text x="40" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="white">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function ModifierImage({ name, size = "small" }) {
  return (
    <img
      alt=""
      aria-hidden="true"
      className={`modifier-image ${size}`}
      src={getModifierImage(name)}
    />
  );
}

function displayModifierName(name) {
  return name === "Jailed" ? "Jailed" : name;
}

function getModifierIndexForTime(date) {
  const slotStart = getSlotStart(date);
  const slotIndex = Math.floor(slotStart.getTime() / SLOT_MS);
  return (
    (((slotIndex + SCHEDULE_OFFSET) % MODIFIERS_IN_IMAGE_ORDER.length) +
      MODIFIERS_IN_IMAGE_ORDER.length) %
    MODIFIERS_IN_IMAGE_ORDER.length
  );
}

function getSlotStart(date) {
  const ms = date.getTime();
  const slotIndex = Math.floor(ms / SLOT_MS);
  return new Date(slotIndex * SLOT_MS);
}

function formatTime(date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatDateTime(date) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function buildUpcomingSchedule(now) {
  const currentSlotStart = getSlotStart(now);

  return Array.from({ length: 9 }, (_, offset) => {
    const start = new Date(currentSlotStart.getTime() + offset * SLOT_MS);
    const end = new Date(start.getTime() + SLOT_MS);
    const index = getModifierIndexForTime(start);

    return {
      start,
      end,
      name: MODIFIERS_IN_IMAGE_ORDER[index],
      isCurrent: offset === 0,
    };
  });
}

function App() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const schedule = useMemo(() => buildUpcomingSchedule(now), [now]);
  const currentSlot = schedule[0];
  const nextSlot = schedule[1];
  const timeLeft = currentSlot.end.getTime() - now.getTime();

  return (
    <main className="app-shell">
      <section className="tracker">
        <header className="header">
          <div className="header-copy">
            <div className="title-group">
              <a
                className="eyebrow"
                href="https://www.roblox.com/games/3260590327/Tower-Defense-Simulator"
                target="_blank"
                rel="noreferrer"
              >
                Tower Defense Simulator
              </a>
              <span className="time-display">{formatTime(now)}</span>
            </div>

            <h1>Modifier Reset Tracker</h1>

            <a className="credit">
              Made by: {""}
              <a
                className="credit-link"
                href="https://www.roblox.com/users/121717308/profile"
                target="_blank"
                rel="noreferrer"
              >
                Joskie1478
              </a>
            </a>
          </div>
        </header>

        <section className="current-panel" aria-label="Current modifier">
          <div className="current-copy">
            <span className="label">Current Modifier</span>
            <div className="current-name">
              <ModifierImage name={currentSlot.name} size="large" />
              <h2>{displayModifierName(currentSlot.name)}</h2>
            </div>
            <p>
              Active from {formatTime(currentSlot.start)} to{" "}
              {formatTime(currentSlot.end)}
            </p>
          </div>
          <div className="countdown" aria-label="Time until next reset">
            <span>{formatCountdown(timeLeft)}</span>
          </div>
        </section>

        <section className="next-panel" aria-label="Next reset">
          <Clock3 size={50} />
          <div>
            <span className="label">Next reset</span>
            <strong className="next-name">
              <ModifierImage name={nextSlot.name} />
              {displayModifierName(nextSlot.name)}
            </strong>
            <p>{formatTime(nextSlot.start)}</p>
          </div>
        </section>

        <section className="schedule-grid" aria-label="Next 24 hours">
          <div className="section-title">
            <h2>Next 24 Hours</h2>
            <span>Every 3 hours</span>
          </div>
          <div className="timeline">
            {schedule.map((slot) => (
              <article
                className={`slot ${slot.isCurrent ? "active" : ""}`}
                key={slot.start.toISOString()}
              >
                <time>{formatDateTime(slot.start)}</time>
                <ChevronRight size={18} aria-hidden="true" />
                <strong className="slot-name">
                  <ModifierImage name={slot.name} />
                  {displayModifierName(slot.name)}
                </strong>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
