export type Distribution = "link" | "code" | "both";
export type EventStatus = "draft" | "live";

export interface BadgeEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  description: string;
  badgeName: string;
  badgeColor: string;
  claimCode: string;
  createdAt: string;
  // Standard-flow fields, modelled on POAP / Galxe:
  claimStart: string; // first day badges can be claimed
  claimEnd: string; // last day — POAP's expiry (default 1 month out)
  supply: number | null; // max claims; null = unlimited (POAP's "number of codes")
  distribution: Distribution; // how attendees get in: link/QR, secret code, or both
  status: EventStatus; // draft until the organizer releases the drop (Galxe: Save / Release)
}

export interface Claim {
  id: string;
  badgeId: string;
  tokenId: number;
  eventId: string;
  holderName: string;
  holderEmail: string;
  wallet: string;
  claimedAt: string;
}

export interface Store {
  events: BadgeEvent[];
  claims: Claim[];
  nextTokenId: number;
}

const KEY = "proofbadge:v2";
const IDENTITY_KEY = "proofbadge:identity";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randId(prefix: string, len = 6): string {
  let s = "";
  for (let i = 0; i < len; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)];
  return `${prefix}-${s}`;
}

export function newEventId(): string {
  return `evt_${Math.random().toString(36).slice(2, 8)}`;
}

/** POAP's default: a drop expires one month after it starts. */
export function defaultClaimEnd(startDate: string): string {
  const d = new Date(startDate + "T00:00:00");
  if (Number.isNaN(d.getTime())) return "";
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

function seed(): Store {
  const e1: BadgeEvent = {
    id: "evt_demo1",
    name: "Bittensor Community Demo Night",
    date: "2026-12-06",
    location: "Shenzhen · OCT-Loft",
    description: "Demo night for the Bittensor Chinese community — builders show what they shipped this month.",
    badgeName: "Demo Night Attendee",
    badgeColor: "#7c5cff",
    claimCode: "DEMO-2026",
    createdAt: "2026-12-05T09:00:00",
    claimStart: "2026-12-06",
    claimEnd: "2027-01-05",
    supply: 100,
    distribution: "both",
    status: "live",
  };
  const e2: BadgeEvent = {
    id: "evt_demo2",
    name: "ETHOnline 2026 Hacker Meetup",
    date: "2026-09-18",
    location: "Online",
    description: "Hacker meetup for ETHOnline 2026 participants. Show up, ship something, get the badge.",
    badgeName: "HACKER",
    badgeColor: "#0ea5e9",
    claimCode: "HACKER-26",
    createdAt: "2026-09-18T10:00:00",
    claimStart: "2026-09-18",
    claimEnd: "2026-10-18",
    supply: 500,
    distribution: "code",
    status: "live",
  };
  return {
    events: [e1, e2],
    claims: [
      { id: "clm_1", badgeId: "PB-K7D2Q9", tokenId: 1, eventId: "evt_demo2", holderName: "MIA Ether", holderEmail: "mia03ther@gmail.com", wallet: "", claimedAt: "2026-09-18T14:32:00" },
      { id: "clm_2", badgeId: "PB-9X4M2A", tokenId: 2, eventId: "evt_demo1", holderName: "B1", holderEmail: "", wallet: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", claimedAt: "2026-12-05T10:15:00" },
      { id: "clm_3", badgeId: "PB-Q2Z8TP", tokenId: 3, eventId: "evt_demo1", holderName: "Leon", holderEmail: "", wallet: "", claimedAt: "2026-12-05T10:20:00" },
    ],
    nextTokenId: 4,
  };
}

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Store;
      if (Array.isArray(parsed.events) && Array.isArray(parsed.claims)) return parsed;
    }
  } catch {
    // fall through to seed
  }
  const s = seed();
  localStorage.setItem(KEY, JSON.stringify(s));
  return s;
}

export function saveStore(s: Store): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function createEvent(
  s: Store,
  input: Omit<BadgeEvent, "id" | "claimCode" | "createdAt" | "status">,
): BadgeEvent {
  const ev: BadgeEvent = {
    ...input,
    id: newEventId(),
    claimCode: randId("CODE", 4),
    createdAt: new Date().toISOString(),
    status: "draft",
  };
  s.events = [ev, ...s.events];
  saveStore(s);
  return ev;
}

/** Galxe-style release: a draft drop goes live, and only then can anyone claim. */
export function releaseEvent(s: Store, eventId: string): BadgeEvent | undefined {
  const ev = s.events.find((e) => e.id === eventId);
  if (!ev) return undefined;
  ev.status = "live";
  saveStore(s);
  return ev;
}

export function claimBadge(
  s: Store,
  eventId: string,
  holderName: string,
  holderEmail: string,
  wallet: string,
): Claim {
  const claim: Claim = {
    id: `clm_${Math.random().toString(36).slice(2, 8)}`,
    badgeId: randId("PB"),
    tokenId: s.nextTokenId,
    eventId,
    holderName,
    holderEmail,
    wallet,
    claimedAt: new Date().toISOString(),
  };
  s.claims = [claim, ...s.claims];
  s.nextTokenId += 1;
  saveStore(s);
  return claim;
}

export function claimUrl(eventId: string): string {
  return `${window.location.origin}${window.location.pathname}#/claim/${eventId}`;
}

export function eventById(s: Store, id: string): BadgeEvent | undefined {
  return s.events.find((e) => e.id === id);
}

export function findClaim(s: Store, badgeId: string): Claim | undefined {
  const needle = badgeId.trim().toUpperCase();
  return s.claims.find((c) => c.badgeId.toUpperCase() === needle);
}

export function claimsForEvent(s: Store, eventId: string): Claim[] {
  return s.claims.filter((c) => c.eventId === eventId);
}

export type ClaimPhase = "draft" | "upcoming" | "live" | "ended" | "soldout";

/** Lifecycle of a drop, as an attendee sees it. */
export function claimPhase(ev: BadgeEvent, claimedCount: number, now = new Date()): ClaimPhase {
  if (ev.status === "draft") return "draft";
  if (ev.supply !== null && claimedCount >= ev.supply) return "soldout";
  if (ev.claimStart && now < new Date(ev.claimStart + "T00:00:00")) return "upcoming";
  if (ev.claimEnd && now > new Date(ev.claimEnd + "T23:59:59")) return "ended";
  return "live";
}

export const PHASE_LABEL: Record<ClaimPhase, string> = {
  draft: "📝 Draft — not released",
  upcoming: "⏳ Upcoming — claiming not open yet",
  live: "🟢 Live — claiming open",
  ended: "🔒 Ended — claim window closed",
  soldout: "🎟️ Sold out — supply claimed",
};

/** Why a claim is blocked right now, or null when it can go ahead. */
export function claimBlockedReason(ev: BadgeEvent, claimedCount: number, now = new Date()): string | null {
  const phase = claimPhase(ev, claimedCount, now);
  if (phase === "draft") return "This drop has not been released yet — the organizer still needs to release it.";
  if (phase === "upcoming") return `Claiming opens on ${ev.claimStart}. Come back then.`;
  if (phase === "ended") return `The claim window closed on ${ev.claimEnd}. POAP drops expire the same way.`;
  if (phase === "soldout") return "All badges for this event have been claimed — the supply ran out.";
  return null;
}

/** The collector's own identity, remembered from their last claim (POAP app / Galxe profile). */
export interface Identity {
  name: string;
  email: string;
}

export function loadIdentity(): Identity | null {
  try {
    const raw = localStorage.getItem(IDENTITY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Identity;
    if (parsed && (parsed.name || parsed.email)) return parsed;
  } catch {
    // ignore
  }
  return null;
}

export function saveIdentity(name: string, email: string): void {
  localStorage.setItem(IDENTITY_KEY, JSON.stringify({ name, email }));
}

export function clearIdentity(): void {
  localStorage.removeItem(IDENTITY_KEY);
}

/** Badges in one collector's own collection. */
export function myClaims(s: Store, id: Identity): Claim[] {
  const name = id.name.trim().toLowerCase();
  const email = id.email.trim().toLowerCase();
  return s.claims.filter((c) => {
    const nameMatch = name !== "" && c.holderName.trim().toLowerCase() === name;
    const emailMatch = email !== "" && c.holderEmail.trim().toLowerCase() === email;
    return nameMatch || emailMatch;
  });
}

export const BADGE_COLORS = ["#7c5cff", "#0ea5e9", "#f59e0b", "#10b981", "#ef4444", "#ec4899"];
