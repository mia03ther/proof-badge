# ProofBadge 🎖️

**POAP-style attendance badges, with a sustainable business model.**

> POAP proved the demand; Luma has the organizers; we are the badge layer
> between them — free for collectors, paid by organizers.

ProofBadge issues verifiable on-chain attendance badges for events. Luma runs
the event — the page, the RSVPs, the tickets. ProofBadge proves you were
there: a badge every attendee can claim, and anyone can verify.

We do **not** compete with Luma. We are the layer Luma doesn't have: after
the event ends, a Luma RSVP is just a row in a list. A ProofBadge is a
portable, verifiable credential the attendee keeps — across platforms, across
events, across chains.

No partnership with POAP or Luma is claimed or implied. POAP and Luma are
referenced here only as category context.

## Why now — market validation

The demand for attendance badges is already proven — by POAP's own numbers
(all figures below are POAP's, as reported in public coverage, and are cited
here as category validation, not as our results):

- **7.5M+ badges minted** by **45,000+ issuers** — from hackathons to global
  brands (ETHGlobal, Adidas, Coinbase, Sotheby's, Porsche, Google Cloud,
  Spotify, Red Bull, TIME).
- **The demand is proven; the business model was missing.** POAP never
  charged anyone — no mint fee, no issuer fee, no token — and in 2026 the
  team put the platform into maintenance mode and wound it down.
- Meanwhile, Luma proved the other side: organizers will pay for event
  tooling (5% of paid ticket sales on the free plan, or a Plus subscription).
  The event market is bigger and more commercial than ever, with Web2 events
  flooding onto Luma.

The gap is the business model, not the demand. ProofBadge fills it: **free
for collectors, paid by organizers** — the Luma model applied to the badge
layer POAP validated.

## What this demo does

A single-page app (Vite + React + TypeScript) with three views. In this demo
claims are stored in the browser (localStorage) — no wallet needed, nothing
is minted on-chain yet.

- **🎪 Organizer** — create an event (name, date, location, description,
  badge name and color) and get a shareable claim link + QR code to show at
  the door or post in the event chat.
- **🙋 Claim a badge** — pick an event, enter a name (email / wallet
  optional) and claim. You get a badge ID (e.g. `PB-K7D2Q9`) and a token ID.
- **🖼️ Gallery & Verify** — browse every issued badge, and verify one by
  badge ID: event, holder, issue date, token ID and a verified state.

Seed data includes two sample events (Bittensor Community Demo Night,
ETHOnline 2026 Hacker Meetup) and three sample claims, so the gallery is
never empty on first load.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # production build into dist/
npm run preview    # serve the production build
```

## The contract

`contracts/ProofBadge.sol` is a minimal, dependency-free ERC-721 badge
contract for the on-chain step: the event organizer (issuer) mints one badge
per attendee, each badge carries its event ID and metadata URI. It is **not
deployed** — deploying is a later step, and only on a low-fee chain.

## Business model

| | |
|---|---|
| Collectors | Free, forever — claiming a badge costs nothing. |
| Organizers (free tier) | Create events and issue badges; small fee on paid-badge drops. |
| Organizers (Plus) | Monthly subscription: unlimited badges, custom artwork, analytics, API, Luma import. |

## Roadmap

1. **On-chain minting** — deploy `ProofBadge.sol` on Gnosis Chain (where
   POAP minted, for near-zero gas) and Base; badges become real ERC-721s.
2. **Luma integration** — import an event from Luma, issue badges to its
   guest list in one click; QR check-in at the door mints on claim.
3. **Cross-chain** — bridge badges to Ethereum mainnet, BSC and Solana, so a
   badge is verifiable wherever the holder lives.
4. **Organizer pricing** — free tier + Plus subscription (see above).
5. **Reputation layer** — badges as verifiable credentials: attendance
   history becomes a portable profile for hackathons, DAOs and communities.

## Status

Demo / MVP. No mainnet deployment, no wallets created, no money spent.
