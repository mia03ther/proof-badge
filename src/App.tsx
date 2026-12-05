import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  BADGE_COLORS,
  claimBadge,
  claimUrl,
  createEvent,
  eventById,
  findClaim,
  loadStore,
  type BadgeEvent,
  type Claim,
  type Store,
} from "./lib/store";

type Route =
  | { view: "organize" }
  | { view: "claim"; eventId?: string }
  | { view: "gallery" };

function parseHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, "");
  const [view, param] = h.split("/");
  if (view === "claim") return { view: "claim", eventId: param || undefined };
  if (view === "gallery") return { view: "gallery" };
  return { view: "organize" };
}

function go(view: string) {
  window.location.hash = `#/${view}`;
}

function fmtDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

function BadgeArt({ name, color, size = 120 }: { name: string; color: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      className="badge-art"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${color}, ${color}55 70%, #111827)`,
      }}
    >
      <span className="badge-art-initials" style={{ fontSize: size * 0.32 }}>
        {initials}
      </span>
      <span className="badge-art-label">PROOFBADGE</span>
    </div>
  );
}

function Qr({ text }: { text: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(text, { margin: 1, width: 180 }).then((u) => {
      if (alive) setSrc(u);
    }).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [text]);
  return src ? <img className="qr" src={src} alt="Claim QR code" /> : <div className="qr placeholder">QR…</div>;
}

export default function App() {
  const [store, setStore] = useState<Store>(() => loadStore());
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const refresh = () => setStore({ ...loadStore() });

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-inner">
          <div className="logo">🎖️ ProofBadge</div>
          <h1>Attendance badges for every event.</h1>
          <p className="tagline">
            Luma runs the event. ProofBadge proves you were there — a verifiable
            on-chain badge for every attendee. Free for collectors; organizers pay.
          </p>
          <div className="steps">
            <span>1 · Create an event on Luma</span>
            <span>2 · Create its badge here</span>
            <span>3 · Attendees claim it</span>
            <span>4 · Anyone can verify it</span>
          </div>
        </div>
      </header>

      <nav className="tabs">
        <button className={route.view === "organize" ? "active" : ""} onClick={() => go("organize")}>
          🎪 Organizer
        </button>
        <button className={route.view === "claim" ? "active" : ""} onClick={() => go("claim")}>
          🙋 Claim a badge
        </button>
        <button className={route.view === "gallery" ? "active" : ""} onClick={() => go("gallery")}>
          🖼️ Gallery &amp; Verify
        </button>
      </nav>

      {notice && <div className="notice">{notice}</div>}

      <main>
        {route.view === "organize" && (
          <OrganizerView store={store} onCreated={refresh} setNotice={setNotice} />
        )}
        {route.view === "claim" && (
          <ClaimView store={store} eventId={route.eventId} onClaimed={refresh} setNotice={setNotice} />
        )}
        {route.view === "gallery" && <GalleryView store={store} />}
      </main>

      <footer>
        <p>
          Demo build — claims are stored in your browser (localStorage). No wallet
          needed, nothing is minted on-chain yet. Next: ERC-721 minting on Gnosis /
          Base, Luma integration, organizer pricing. See{" "}
          <code>contracts/ProofBadge.sol</code> for the badge contract.
        </p>
      </footer>
    </div>
  );
}

function OrganizerView({
  store,
  onCreated,
  setNotice,
}: {
  store: Store;
  onCreated: () => void;
  setNotice: (s: string) => void;
}) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [badgeName, setBadgeName] = useState("");
  const [color, setColor] = useState(BADGE_COLORS[0]);
  const [created, setCreated] = useState<BadgeEvent | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date || !badgeName.trim()) {
      setNotice("Please fill in the event name, date and badge name.");
      return;
    }
    const ev = createEvent(loadStore(), {
      name: name.trim(),
      date,
      location: location.trim(),
      description: description.trim(),
      badgeName: badgeName.trim(),
      badgeColor: color,
    });
    setCreated(ev);
    setNotice("");
    setName("");
    setDate("");
    setLocation("");
    setDescription("");
    setBadgeName("");
    onCreated();
  };

  const url = created ? claimUrl(created.id) : "";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Claim link copied to clipboard.");
    } catch {
      setNotice(url);
    }
  };

  return (
    <div className="grid">
      <section className="card">
        <h2>Create an event badge</h2>
        <p className="muted">You already ran the event on Luma — now give it a badge.</p>
        <form onSubmit={submit} className="form">
          <label>
            Event name *
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bittensor Demo Night" />
          </label>
          <label>
            Date *
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>
            Location
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Shenzhen · OCT-Loft / Online" />
          </label>
          <label>
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What is this event about?" />
          </label>
          <label>
            Badge name *
            <input value={badgeName} onChange={(e) => setBadgeName(e.target.value)} placeholder="e.g. Demo Night Attendee" />
          </label>
          <label>
            Badge color
            <span className="swatches">
              {BADGE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`swatch ${color === c ? "selected" : ""}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                  aria-label={c}
                />
              ))}
            </span>
          </label>
          <button className="primary" type="submit">
            Create badge →
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Your events</h2>
        {created && (
          <div className="created-box">
            <h3>✅ Badge created: {created.badgeName}</h3>
            <p className="muted">Share this claim link or QR code with attendees:</p>
            <code className="claim-link">{url}</code>
            <div className="qr-row">
              <Qr text={url} />
              <div>
                <p>
                  Claim code: <strong>{created.claimCode}</strong>
                </p>
                <button className="primary" type="button" onClick={copy}>
                  Copy claim link
                </button>{" "}
                <button type="button" onClick={() => go(`claim/${created.id}`)}>
                  Open claim page →
                </button>
              </div>
            </div>
          </div>
        )}
        <ul className="event-list">
          {store.events.map((ev) => (
            <li key={ev.id}>
              <BadgeArt name={ev.badgeName} color={ev.badgeColor} size={56} />
              <div>
                <strong>{ev.name}</strong>
                <div className="muted">
                  {ev.date} · {ev.location || "—"} · badge “{ev.badgeName}”
                </div>
                <button type="button" onClick={() => go(`claim/${ev.id}`)}>
                  Claim page →
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ClaimView({
  store,
  eventId,
  onClaimed,
  setNotice,
}: {
  store: Store;
  eventId?: string;
  onClaimed: () => void;
  setNotice: (s: string) => void;
}) {
  const [selected, setSelected] = useState(eventId ?? store.events[0]?.id ?? "");
  const [holderName, setHolderName] = useState("");
  const [holderEmail, setHolderEmail] = useState("");
  const [wallet, setWallet] = useState("");
  const [done, setDone] = useState<Claim | null>(null);

  useEffect(() => {
    if (eventId) setSelected(eventId);
  }, [eventId]);

  const ev = eventById(store, selected);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ev) return;
    if (!holderName.trim()) {
      setNotice("Please enter your name.");
      return;
    }
    const claim = claimBadge(loadStore(), ev.id, holderName.trim(), holderEmail.trim(), wallet.trim());
    setDone(claim);
    setNotice("");
    onClaimed();
  };

  return (
    <div className="grid">
      <section className="card">
        <h2>Claim your badge</h2>
        <p className="muted">You were there — prove it. No wallet needed for this demo.</p>
        <form onSubmit={submit} className="form">
          <label>
            Event
            <select value={selected} onChange={(e) => setSelected(e.target.value)}>
              {store.events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} — {e.date}
                </option>
              ))}
            </select>
          </label>
          <label>
            Your name *
            <input value={holderName} onChange={(e) => setHolderName(e.target.value)} placeholder="e.g. MIA Ether" />
          </label>
          <label>
            Email (optional)
            <input type="email" value={holderEmail} onChange={(e) => setHolderEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <label>
            Wallet address (optional)
            <input value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="0x…" />
          </label>
          <button className="primary" type="submit" disabled={!ev}>
            Claim badge 🎖️
          </button>
        </form>
        {ev && (
          <p className="muted">
            Claiming “{ev.badgeName}” for <strong>{ev.name}</strong> ({ev.date}).
          </p>
        )}
      </section>

      <section className="card">
        <h2>Your badge</h2>
        {!done && <p className="muted">Your claimed badge will appear here.</p>}
        {done && ev && (
          <div className="claimed-box">
            <BadgeArt name={ev.badgeName} color={ev.badgeColor} size={140} />
            <h3>{ev.badgeName}</h3>
            <p>
              <strong>{ev.name}</strong> · {ev.date}
            </p>
            <dl className="kv">
              <div>
                <dt>Badge ID</dt>
                <dd>
                  <code>{done.badgeId}</code>
                </dd>
              </div>
              <div>
                <dt>Holder</dt>
                <dd>{done.holderName}</dd>
              </div>
              <div>
                <dt>Token ID</dt>
                <dd>#{done.tokenId}</dd>
              </div>
              <div>
                <dt>Claimed</dt>
                <dd>{fmtDate(done.claimedAt)}</dd>
              </div>
            </dl>
            <button type="button" onClick={() => go("gallery")}>
              See it in the gallery →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function GalleryView({ store }: { store: Store }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<{ claim: Claim; ev?: BadgeEvent } | null | undefined>(undefined);

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    const claim = findClaim(store, query);
    setResult(claim ? { claim, ev: eventById(store, claim.eventId) } : null);
  };

  const claims = useMemo(() => store.claims, [store]);

  return (
    <div>
      <section className="card verify-card">
        <h2>Verify a badge</h2>
        <p className="muted">Enter a badge ID (e.g. PB-K7D2Q9) to check it is real.</p>
        <form onSubmit={verify} className="verify-form">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="PB-XXXXXX"
            className="mono"
          />
          <button className="primary" type="submit">
            Verify
          </button>
        </form>
        {result === null && <p className="invalid">❌ No badge with that ID in the registry.</p>}
        {result && result.claim && (
          <div className="verified-box">
            <h3>✅ Verified — this badge is real</h3>
            <dl className="kv">
              <div>
                <dt>Badge ID</dt>
                <dd>
                  <code>{result.claim.badgeId}</code>
                </dd>
              </div>
              <div>
                <dt>Event</dt>
                <dd>{result.ev?.name ?? result.claim.eventId}</dd>
              </div>
              <div>
                <dt>Holder</dt>
                <dd>{result.claim.holderName}</dd>
              </div>
              <div>
                <dt>Issued</dt>
                <dd>{fmtDate(result.claim.claimedAt)}</dd>
              </div>
              <div>
                <dt>Token ID</dt>
                <dd>#{result.claim.tokenId}</dd>
              </div>
              <div>
                <dt>Chain</dt>
                <dd>Gnosis (demo: local registry — not yet minted on-chain)</dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      <h2 className="section-title">Issued badges ({claims.length})</h2>
      <div className="gallery">
        {claims.map((c) => {
          const ev = eventById(store, c.eventId);
          return (
            <article className="badge-card" key={c.id}>
              <BadgeArt name={ev?.badgeName ?? "?"} color={ev?.badgeColor ?? "#7c5cff"} size={96} />
              <h3>{ev?.badgeName ?? "Badge"}</h3>
              <p className="muted">{ev?.name}</p>
              <p>
                <code>{c.badgeId}</code> · #{c.tokenId}
              </p>
              <p className="muted">Holder: {c.holderName}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery(c.badgeId);
                  setResult({ claim: c, ev });
                }}
              >
                Verify →
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
