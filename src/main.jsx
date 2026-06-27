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

function DiscordIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="currentColor"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function DisclaimerModal({ onClose }) {
  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="disclaimer-title"
      >
        <div className="modal-header">
          <h3 id="disclaimer-title">⚠️ Disclaimer</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="modal-body">
          <p className="disclaimer-text">
            This modifier tracker is <strong>fan-made</strong> and is{" "}
            <strong>not affiliated with, or officially supported</strong> by the
            Tower Defense Simulator (TDS) development team.
          </p>
          <p className="disclaimer-text">
            I made this site to help players keep track of schedules, but please
            note they can change at any time.
          </p>
          <p className="disclaimer-text">
            Join the <strong>official TDS Discord</strong> for more information.
          </p>
          <div className="disclaimer-note">
            <span className="disclaimer-note-icon">📌</span>
            <span>
              Dont forget to follow:{" "}
              <a
                href="https://www.roblox.com/users/1298550855/profile"
                className="disclaimer-note-link"
              >
                GrianTitan
              </a>
            </span>
          </div>
        </div>
        <div className="modal-footer">
          <div className="modal-footer-icons">
            <a
              href="https://discord.gg/tds"
              className="footer-icon-link discord"
              aria-label="Discord"
            >
              <DiscordIcon />
            </a>
          </div>
          <button className="btn-got-it" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [now, setNow] = useState(() => new Date());
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);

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
              >
                Tower Defense Simulator
              </a>
              <span className="time-display">{formatTime(now)}</span>
            </div>

            <h1>Modifier Tracker</h1>

            <a className="credit">
              Made by:{" "}
              <a
                className="credit-link"
                href="https://www.roblox.com/users/1298550855/profile"
<<<<<<< HEAD
=======
                target="_blank"
                rel="noreferrer"
>>>>>>> 952ce29a869cf6754bc5adeae02b3a3469d98050
              >
                GrianTitan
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

        <div className="disclaimer-btn-wrap">
          <button
            className="disclaimer-btn"
            onClick={() => setDisclaimerOpen(true)}
          >
            ⚠️ Disclaimer
          </button>
        </div>

        {disclaimerOpen && (
          <DisclaimerModal onClose={() => setDisclaimerOpen(false)} />
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
