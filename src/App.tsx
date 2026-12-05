import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  BADGE_COLORS,
  claimBadge,
  claimBlockedReason,
  claimPhase,
  claimUrl,
  claimsForEvent,
  clearIdentity,
  createEvent,
  defaultClaimEnd,
  eventById,
  findClaim,
  loadIdentity,
  loadStore,
  myClaims,
  PHASE_LABEL,
  releaseEvent,
  saveIdentity,
  type BadgeEvent,
  type Claim,
  type Distribution,
  type Identity,
  type Store,
} from "./lib/store";

type Route =
  | { view: "organize" }
  | { view: "claim"; eventId?: string }
  | { view: "collection" }
  | { view: "gallery" };

function parseHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, "");
  const [view, param] = h.split("/");
  if (view === "claim") return { view: "claim", eventId: param || undefined };
  if (view === "collection") return { view: "collection" };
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

function PhaseChip({ ev, store }: { ev: BadgeEvent; store: Store }) {
  const phase = claimPhase(ev, claimsForEvent(store, ev.id).length);
  return <span className={`chip chip-${phase}`}>{PHASE_LABEL[phase]}</span>;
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
          <p className="bear-note">
            🐻 Bear market, real builders only — BTC is ~65% off its October 2025
            high and the speculators have left. The people who still show up are
            the ones worth proving.
          </p>
          <div className="steps">
            <span>1 · Create the drop</span>
            <span>2 · Release it</span>
            <span>3 · Share link / QR / secret code</span>
            <span>4 · Attendees claim</span>
            <span>5 · Badges land in their collection</span>
          </div>
          <p className="flow-note">The same flow as POAP and Galxe — create, release, distribute, claim, collect.</p>
        </div>
      </header>

      <nav className="tabs">
        <button className={route.view === "organize" ? "active" : ""} onClick={() => go("organize")}>
          🎪 Organizer
        </button>
        <button className={route.view === "claim" ? "active" : ""} onClick={() => go("claim")}>
          🙋 Claim a badge
        </button>
        <button className={route.view === "collection" ? "active" : ""} onClick={() => go("collection")}>
          🎒 My collection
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
        {route.view === "collection" && <CollectionView store={store} />}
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
  const [claimStart, setClaimStart] = useState("");
  const [claimEnd, setClaimEnd] = useState("");
  const [supply, setSupply] = useState("");
  const [distribution, setDistribution] = useState<Distribution>("both");
  const [created, setCreated] = useState<BadgeEvent | null>(null);

  const onDateChange = (d: string) => {
    setDate(d);
    if (d && !claimStart) setClaimStart(d);
    if (d && !claimEnd) setClaimEnd(defaultClaimEnd(d));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date || !badgeName.trim()) {
      setNotice("Please fill in the event name, date and badge name.");
      return;
    }
    const start = claimStart || date;
    const end = claimEnd || defaultClaimEnd(start);
    const ev = createEvent(loadStore(), {
      name: name.trim(),
      date,
      location: location.trim(),
      description: description.trim(),
      badgeName: badgeName.trim(),
      badgeColor: color,
      claimStart: start,
      claimEnd: end,
      supply: supply.trim() ? Math.max(1, parseInt(supply.trim(), 10) || 0) : null,
      distribution,
    });
    setCreated(ev);
    setNotice("");
    setName("");
    setDate("");
    setLocation("");
    setDescription("");
    setBadgeName("");
    setClaimStart("");
    setClaimEnd("");
    setSupply("");
    setDistribution("both");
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

  const release = (id: string) => {
    releaseEvent(loadStore(), id);
    setNotice("Drop released — attendees can now claim.");
    if (created && created.id === id) setCreated({ ...created, status: "live" });
    onCreated();
  };

  return (
    <div className="grid">
      <section className="card">
        <h2>Create a drop</h2>
        <p className="muted">
          Step 1 of the standard flow — like creating a POAP drop or a Galxe campaign.
          The drop starts as a <strong>draft</strong>; you release it when it is ready.
        </p>
        <form onSubmit={submit} className="form">
          <label>
            Event name *
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bittensor Demo Night" />
          </label>
          <label>
            Event date *
            <input type="date" value={date} onChange={(e) => onDateChange(e.target.value)} />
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
          <label>
            Claim window opens
            <input type="date" value={claimStart} onChange={(e) => setClaimStart(e.target.value)} />
          </label>
          <label>
            Claim window closes
            <input type="date" value={claimEnd} onChange={(e) => setClaimEnd(e.target.value)} />
            <span className="hint">POAP drops expire too — one month after the event by default.</span>
          </label>
          <label>
            Badge supply (optional)
            <input
              type="number"
              min={1}
              value={supply}
              onChange={(e) => setSupply(e.target.value)}
              placeholder="Leave blank for unlimited"
            />
            <span className="hint">How many badges can be claimed — like POAP&apos;s number of mint links.</span>
          </label>
          <fieldset className="radio-group">
            <legend>How attendees claim</legend>
            <label className="radio">
              <input
                type="radio"
                name="distribution"
                checked={distribution === "link"}
                onChange={() => setDistribution("link")}
              />
              Claim link + QR — anyone with the link can claim
            </label>
            <label className="radio">
              <input
                type="radio"
                name="distribution"
                checked={distribution === "code"}
                onChange={() => setDistribution("code")}
              />
              Secret code — attendees must enter the code (POAP secret word)
            </label>
            <label className="radio">
              <input
                type="radio"
                name="distribution"
                checked={distribution === "both"}
                onChange={() => setDistribution("both")}
              />
              Both — link + QR, plus a secret code
            </label>
          </fieldset>
          <button className="primary" type="submit">
            Create draft drop →
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Your drops</h2>
        {created && (
          <div className="created-box">
            <h3>✅ Draft drop created: {created.badgeName}</h3>
            {created.status === "draft" ? (
              <p className="muted">
                It is a draft — nothing can be claimed yet. Check the details, then
                release it when the event is ready.
              </p>
            ) : (
              <>
                <p className="muted">Released! Share this claim link or QR code with attendees:</p>
                <code className="claim-link">{url}</code>
                <div className="qr-row">
                  <Qr text={url} />
                  <div>
                    <p>
                      Secret code: <strong>{created.claimCode}</strong>
                    </p>
                    <p className="muted">
                      Claim window: {created.claimStart} → {created.claimEnd}
                    </p>
                    <button className="primary" type="button" onClick={copy}>
                      Copy claim link
                    </button>{" "}
                    <button type="button" onClick={() => go(`claim/${created.id}`)}>
                      Open claim page →
                    </button>
                  </div>
                </div>
              </>
            )}
            {created.status === "draft" && (
              <button className="primary" type="button" onClick={() => release(created.id)}>
                🚀 Release drop — open claiming
              </button>
            )}
          </div>
        )}
        <ul className="event-list">
          {store.events.map((ev) => {
            const claimed = claimsForEvent(store, ev.id).length;
            return (
              <li key={ev.id}>
                <BadgeArt name={ev.badgeName} color={ev.badgeColor} size={56} />
                <div>
                  <strong>{ev.name}</strong> <PhaseChip ev={ev} store={store} />
                  <div className="muted">
                    {ev.date} · {ev.location || "—"} · badge “{ev.badgeName}”
                  </div>
                  <div className="muted">
                    Claimed {claimed}
                    {ev.supply !== null ? ` / ${ev.supply}` : ""} · window {ev.claimStart} → {ev.claimEnd}
                  </div>
                  {ev.status === "draft" ? (
                    <button type="button" onClick={() => release(ev.id)}>
                      🚀 Release drop
                    </button>
                  ) : (
                    <button type="button" onClick={() => go(`claim/${ev.id}`)}>
                      Claim page →
                    </button>
                  )}
                </div>
              </li>
            );
          })}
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
  const [code, setCode] = useState("");
  const [done, setDone] = useState<Claim | null>(null);

  useEffect(() => {
    if (eventId) setSelected(eventId);
  }, [eventId]);

  const ev = eventById(store, selected);
  const claimedCount = ev ? claimsForEvent(store, ev.id).length : 0;
  const blocked = ev ? claimBlockedReason(ev, claimedCount) : "Pick an event first.";
  const needsCode = ev ? ev.distribution !== "link" : false;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ev) return;
    if (blocked) {
      setNotice(blocked);
      return;
    }
    if (!holderName.trim()) {
      setNotice("Please enter your name.");
      return;
    }
    if (needsCode && code.trim().toUpperCase() !== ev.claimCode.toUpperCase()) {
      setNotice("That secret code doesn't match this drop. Ask the organizer for the right code.");
      return;
    }
    const claim = claimBadge(loadStore(), ev.id, holderName.trim(), holderEmail.trim(), wallet.trim());
    saveIdentity(holderName.trim(), holderEmail.trim());
    setDone(claim);
    setNotice("");
    onClaimed();
  };

  return (
    <div className="grid">
      <section className="card">
        <h2>Claim your badge</h2>
        <p className="muted">
          You were there — prove it. No wallet needed for this demo; on-chain, this
          is where the badge would mint to your wallet (or be reserved by email, like POAP).
        </p>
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
          {ev && (
            <p className="muted">
              <PhaseChip ev={ev} store={store} /> Claimed {claimedCount}
              {ev.supply !== null ? ` / ${ev.supply}` : ""} · window {ev.claimStart} → {ev.claimEnd}
            </p>
          )}
          {blocked && <p className="invalid">⚠️ {blocked}</p>}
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
          {needsCode && (
            <label>
              Secret code *
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ask the organizer — shown on screen or in the event chat"
                className="mono"
              />
              <span className="hint">This drop is code-gated, like a POAP secret word.</span>
            </label>
          )}
          <button className="primary" type="submit" disabled={!ev || !!blocked}>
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
        {!done && <p className="muted">Your claimed badge will appear here — and in your collection.</p>}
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
            <button type="button" onClick={() => go("collection")}>
              See it in my collection →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function CollectionView({ store }: { store: Store }) {
  const [identity, setIdentity] = useState<Identity | null>(() => loadIdentity());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const mine = useMemo(
    () => (identity ? myClaims(store, identity) : []),
    [store, identity],
  );

  const lookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() && !email.trim()) return;
    const id = { name: name.trim(), email: email.trim() };
    saveIdentity(id.name, id.email);
    setIdentity(id);
  };

  const switchIdentity = () => {
    clearIdentity();
    setIdentity(null);
    setName("");
    setEmail("");
  };

  return (
    <div>
      <section className="card">
        <h2>🎒 My collection</h2>
        <p className="muted">
          Your badges, in one place — like the POAP app or your Galxe profile. This
          demo remembers who you are from your last claim.
        </p>
        {!identity && (
          <form onSubmit={lookup} className="form">
            <label>
              Your name
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. MIA Ether" />
            </label>
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            <button className="primary" type="submit">
              Show my badges →
            </button>
          </form>
        )}
        {identity && (
          <>
            <p>
              Showing badges for <strong>{identity.name || identity.email}</strong>{" "}
              <button type="button" onClick={switchIdentity}>
                Not you? Switch
              </button>
            </p>
            {mine.length === 0 && (
              <p className="muted">
                No badges yet for this identity — go claim one, then come back here.
              </p>
            )}
          </>
        )}
      </section>

      {identity && mine.length > 0 && (
        <>
          <h2 className="section-title">Your badges ({mine.length})</h2>
          <div className="gallery">
            {mine.map((c) => {
              const ev = eventById(store, c.eventId);
              return (
                <article className="badge-card" key={c.id}>
                  <BadgeArt name={ev?.badgeName ?? "?"} color={ev?.badgeColor ?? "#7c5cff"} size={96} />
                  <h3>{ev?.badgeName ?? "Badge"}</h3>
                  <p className="muted">{ev?.name}</p>
                  <p>
                    <code>{c.badgeId}</code> · #{c.tokenId}
                  </p>
                  <p className="muted">Claimed {fmtDate(c.claimedAt)}</p>
                </article>
              );
            })}
          </div>
        </>
      )}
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
        <p className="muted">
          The public registry — like POAP Scan. Enter a badge ID (e.g. PB-K7D2Q9) to
          check it is real.
        </p>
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
