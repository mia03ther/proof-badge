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

const KEY = "proofbadge:v1";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randId(prefix: string, len = 6): string {
  let s = "";
  for (let i = 0; i < len; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)];
  return `${prefix}-${s}`;
}

export function newEventId(): string {
  return `evt_${Math.random().toString(36).slice(2, 8)}`;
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
  input: Omit<BadgeEvent, "id" | "claimCode" | "createdAt">,
): BadgeEvent {
  const ev: BadgeEvent = {
    ...input,
    id: newEventId(),
    claimCode: randId("CODE", 4),
    createdAt: new Date().toISOString(),
  };
  s.events = [ev, ...s.events];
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

export const BADGE_COLORS = ["#7c5cff", "#0ea5e9", "#f59e0b", "#10b981", "#ef4444", "#ec4899"];
