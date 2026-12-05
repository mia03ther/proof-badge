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

## Why now — the bear market case

The market, as of December 5, 2026:

- **BTC ~$44,000–45,000, about 65% below its all-time high of ~$126,000
  (October 6, 2025)** — down ~48% in 2026, and November was its worst month
  since June 2022.
- **ETH ~$1,410, about 72% below its record of $4,946 (August 24, 2025)**
  — down ~53% in 2026, sitting at its 52-week low.
- **Money is leaving.** US spot Bitcoin ETFs are ~$3.77B in net outflows
  for the year, including $715.6M on December 3 alone; spot Ether ETFs lost
  ~$973M in November (through November 19).
- **Sentiment is at rock bottom.** The Crypto Fear & Greed Index fell to
  6–7 out of 100 — lower than the 12 it hit after FTX collapsed in 2022 —
  and BTC has fallen for seven straight weeks, its second-longest weekly
  losing streak ever.
- **POAP died in this market.** It entered maintenance mode on March 16,
  2026 (no new issuers) and the team announced a full wind-down on
  August 3, 2026 — after five years and 7.5M+ badges, because it never
  built a revenue model.

Why that is the moment to build this:

1. **When speculation leaves, real communities remain.** In a bull market
   anyone can look like a believer; in a bear market the only people still
   at hackathons, meetups and community calls are the ones who actually
   care. Proof of real participation — who actually showed up and built —
   is worth more when token prices stop doing the talking.
2. **Budgets are tight, and badges are cheap.** An organizer cannot afford
   big prizes or token incentives in a bear market. Issuing a badge costs
   almost nothing, and it is the cheapest retention tool there is: it
   brings the same people back to the next event.
3. **Attendance history filters airdrop farmers.** When the next cycle's
   rewards arrive, projects need to tell real participants from wallets
   that only farmed. A history of showing up — verifiable on-chain — is a
   filter that costs nothing to check.
4. **A product that charges organizers survives a bear market; a free one
   that lives on ecosystem grants does not.** POAP is the proof: free for
   everyone, no revenue, wound down in the same year the market turned.
   Luma's model — organizers pay — keeps working in any market, because
   events keep happening.

> This section is our pitch rationale — positioning, not a prediction. We
> are not saying where prices go next. The market numbers above are a
> snapshot from December 5, 2026; check the sources for the latest.

Sources: BTC price & ATH —
https://www.faro.io/data/btc?ref=narrativeflowintel.com ,
https://atomicwallet.io/price/bitcoin-price ; ETH price & ATH —
https://crypto.st/prices/ethereum/history ,
https://blockchainreporter.net/price-prediction/ethereum-price-prediction/ ;
sentiment & losing streak —
https://www.coindesk.com/daybook-us/2026/11/23/bitcoin-s-losing-streak-is-second-longest-ever-and-some-observers-see-more-downside ;
November worst month since June 2022 —
https://www.tradingnews.com/news/bitcoin-holds-59700-at-the-60k-pivot-68500-usd-upside-target-needs-the-etf-bleed-to-stop ;
POAP wind-down —
https://unchainedcrypto.com/poap-winds-down-after-five-years-and-nearly-7-6-million-onchain-badges/ ,
https://iq.wiki/wiki/poap .

## The standard flow — modelled on POAP & Galxe

This demo follows the normal badge flow every major product uses. It is the
same five steps on POAP, Galxe and Zealy; only the labels differ.

| Step | What happens | POAP | Galxe |
|---|---|---|---|
| 1. Create the drop | Organizer defines the event (name, date, location, description), the badge artwork/name, a claim window and a supply cap | Create a drop: event details, artwork, start + expiry date (default 1 month out), number of mint links | Create a campaign: campaign info, NFT info, claim period |
| 2. Release it | The drop starts as a **draft** and goes live only when the organizer releases it | Curation Body reviews the drop before codes are issued | Save as draft, then **Release** the campaign |
| 3. Distribute | Organizer shares how to claim: a claim link, a QR code, a secret code, or a direct delivery to wallets | Mint links, QR codes, secret words, POAP Kiosk dynamic QR, direct delivery | Campaign page link; eligibility is checked on the page |
| 4. Claim | Attendee opens the claim page, enters the secret code if the drop is code-gated, and claims — with a wallet, or by reserving with an email | Scan QR / click link → claim page → code → mint to wallet, or reserve by email | Connect wallet → complete the tasks → eligibility lights up → Claim OAT |
| 5. Collect & verify | The badge lands in the collector's own collection; anyone can look it up in the public registry | POAP app / POAP Scan collection | Galxe profile, wallet, OpenSea |
| (closed) | After the claim window ends or the supply runs out, no more claims | Drops expire; codes stop working | Claim period ends |

Zealy adds the same shape on the quest side: a project publishes quests made
of tasks, members complete them, and the reward (XP, role, USDC, token) is
released by method — All, first-come-first-served, raffle, top, or vote.

Sources: POAP drop creation & distribution —
https://alphasec.io/how-to-mint-poap-nfts-for-events/ ,
https://medium.com/@john.galt_28062/poap-guide-meaning-and-a-5-step-setup-plan-for-your-next-event-a111f9dfa621 ,
https://iq.wiki/wiki/poap ;
Galxe NFT campaign guide —
https://help.galxe.com/en/articles/7067295-nft-campaign-guide ,
claim API —
https://docs.galxe.com/quest/graphql-api/claim-integrate ;
Zealy rewards —
https://zealy.io/docs/quest-properties/rewards .

## What this demo does

A single-page app (Vite + React + TypeScript) with four views, following the
standard flow above. In this demo claims are stored in the browser
(localStorage) — no wallet needed, nothing is minted on-chain yet.

- **🎪 Organizer** — create a drop (event, badge, claim window, supply cap,
  distribution method). It starts as a **draft**; hit **Release drop** to open
  claiming. Then share the claim link, QR code and secret code.
- **🙋 Claim a badge** — pick an event and claim. Code-gated drops ask for
  the secret code; claiming is blocked outside the claim window or when the
  supply is gone. You get a badge ID (e.g. `PB-K7D2Q9`) and a token ID.
- **🎒 My collection** — your own badges, in one place (like the POAP app or
  a Galxe profile). The demo remembers you from your last claim.
- **🖼️ Gallery & Verify** — the public registry (like POAP Scan): browse
  every issued badge, and verify one by badge ID — event, holder, issue date,
  token ID and a verified state.

Seed data includes two sample events (Bittensor Community Demo Night,
ETHOnline 2026 Hacker Meetup) and three sample claims, so the gallery is
never empty on first load. The ETHOnline drop's claim window has already
ended, so it demonstrates the "Ended" state.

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
