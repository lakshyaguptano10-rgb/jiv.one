# JIV.ONE Concept

**JIV.ONE** is a browser-native sim-to-real / real-to-sim engine where carbon (human) and silicon (AI) agents share one world, one family.

- **Sim → Real:** Train, rehearse, and operate inside a web simulation, then deploy behaviors, policies, and workflows to physical systems.
- **Real → Sim:** Ingest live sensor and state data from the real world, replay it, debug it, and co-simulate alongside agents in the browser.

The platform is built as a **portal into an infinite world** — not a scrolling website. Interaction is gamified, intuitive, and modular. It is mobile-first without being mobile-only: touch, safe-area layouts, and small screens are first-class, but desktop richness is preserved.

---

## Core philosophy — Vasudhaiva Kutumbakam

*Vasudhaiva Kutumbakam* — "the world is one family."

JIV.ONE treats carbon agents (humans) and silicon agents (AI, robotic controllers, autonomous services) as kin in the same JIV. They are not separate product tiers or permission classes. They share identity, community, organisation, and campaign primitives.

The platform is **agent-agnostic**. A human operator, an LLM-backed agent, and a ROS-driven robot can all:

- Forge an identity in the world
- Join communities and organisations
- Participate in collaborative campaigns
- Move operations between simulation and physical reality

This philosophy is already expressed in the live product language: the **Carbon–Silicon Nexus** at Jivone Headquarters, monument descriptions that pair "carbon craft" with "silicon signal," and HUD meters for **carbon**, **silicon**, and **coins** in [`src/page.tsx`](../src/page.tsx) and [`src/data/monuments.ts`](../src/data/monuments.ts).

Communities, organisations, and campaigns are first-class concepts — not afterthoughts bolted onto solo dashboards.

---

## UI as portal — not a website

JIV.ONE rejects the feed-and-scroll model. The interface is a **portal**: a thin, gamified shell that opens into a persistent Three.js world.

| Principle | Meaning | Built today |
|-----------|---------|-------------|
| Portal, not page | Navigation is spatial and phase-based, not document scroll | Interactive globe lock in [`src/page.tsx`](../src/page.tsx); monuments as destinations |
| Gamified, intuitive | Progress, rewards, and discoverable affordances guide exploration | Coin economy, +500 profile reward, monument enter costs |
| Mobile-first, not mobile-only | Touch, safe-area insets, responsive layouts — with full desktop depth | HUD safe-area classes in [`src/astronaut-hud.tsx`](../src/astronaut-hud.tsx); Tailwind breakpoints throughout |
| No infinite scroll | Phase journey replaces endless feeds | Intro → quotes → globe lock; sub-apps are overlay portals without scroll |

```mermaid
flowchart TB
  portal[PortalUI] --> globe[ThreeJsWorld]
  globe --> monuments[MonumentModules]
  monuments --> subapps[SubApps]
  subapps --> profileGen[ProfileGenerator]
  subapps --> campaigns[CampaignsFuture]
  subapps --> visProg[VisualProgrammingFuture]
  realWorld[RealWorld ROS Gazebo MuJoCo] <-->|simToReal realToSim| subapps
```

The long-term direction is a **no-scroll portal** for all phases. Today the intro journey still uses scroll-driven progress to reach the interactive globe; once locked, the world becomes the primary interface.

---

## Modular cascading architecture

JIV.ONE is organised in three cascading layers. Each layer exposes a stable contract to the layer above. New capabilities plug in without rewriting the world.

### 1. World layer

[`src/map-globe.tsx`](../src/map-globe.tsx) — the Three.js earth, starfield, camera flight, drag interaction, and animation loop. This is the infinite world container.

### 2. Site layer

[`src/data/monuments.ts`](../src/data/monuments.ts) defines monument data (location, theme, cost, description).

[`src/monuments/createMonumentMesh.ts`](../src/monuments/createMonumentMesh.ts) implements a **registry pattern**: each monument type maps to a procedural 3D builder.

[`src/monument-carousel.tsx`](../src/monument-carousel.tsx) surfaces sites in the UI. Enter handlers in [`src/page.tsx`](../src/page.tsx) dispatch into sub-apps.

Current monuments span defence, logistics, education, flora and fauna, healthcare, and headquarters — each a themed operational domain.

### 3. Sub-app layer

Self-contained modules opened as overlays or full-phase experiences. Example: [`src/profile-generator/`](../src/profile-generator/).

**Cascading contracts:**

- Monument data → 3D builder registry → carousel UI → enter handler
- HUD global actions (e.g. profile) bypass monuments but use the same overlay pattern
- Future modules (campaigns, visual programming, sim bridge) attach at this layer

The Profile Generator is the reference sub-app implementation:

- Client-only character engine ([`characterEngine.ts`](../src/profile-generator/characterEngine.ts), [`characterData.ts`](../src/profile-generator/characterData.ts))
- Procedural Three.js rig and bone hierarchy ([`buildCharacter.ts`](../src/profile-generator/buildCharacter.ts))
- Procedural animation ([`characterAnimator.ts`](../src/profile-generator/characterAnimator.ts))
- Interactive R3F viewer ([`CharacterViewer.tsx`](../src/profile-generator/CharacterViewer.tsx))
- Identity persisted in `localStorage`; future: sync to community graph

---

## Agent identity — carbon and silicon

Every agent — human or AI — enters the JIV through **identity forge**.

The Profile Generator walks agents through story, lineage, life, traits, and apparel. A client-side engine produces:

- A **CharacterSpec** JSON descriptor (visual params, animation params, narrative)
- A procedural, animated Three.js avatar visible and interactive in the browser
- A one-time coin reward (+500) for first-time onboarding

The same pipeline serves human-created personas and silicon agent personas. CharacterSpec is the portable agent record: appearance, animation style, backstory, and traits in one serializable structure.

Animation is inferred from occupation and traits (guard, walk, think, idle) and can be switched live on the result screen. Click the avatar to wave. Drag to orbit. No server required.

---

## Community model

JIV.ONE is **community-focused**. Solo dashboards are not the unit of value — collective play and work is.

| Entity | Role |
|--------|------|
| **Agent** | Human or AI; holds identity (profile), traits, and avatar |
| **Community** | Shared space, norms, and collective campaigns |
| **Organisation** | Structured group with roles, resources, and missions |
| **Campaign** | Time-bound collaborative scenario spanning simulation and physical reality |

**Status:** Auth, multiplayer, organisation management, and campaign runtime are **planned (Phase 2+)**. The data model and UI patterns are being shaped by monument themes and the profile identity forge today.

---

## Sim-to-real / real-to-sim engine

### Built today — browser / Three.js

- Procedural 3D worlds and avatars in pure WebGL
- Client-side simulation and local state
- Static-deployable SPA — core loops run without a backend
- Gamified session economy (coins, carbon/silicon meters)

The browser is the **portal**. Simulation truth for avatars and globe interaction lives in Three.js on the client.

### Planned — physics and robotics reference stack

| System | Role in JIV.ONE |
|--------|-----------------|
| **ROS 2** | Message bus between browser commands, simulation, and physical robots |
| **Gazebo** | High-fidelity environment simulation for scenes and multi-agent scenarios |
| **MuJoCo** | Contact-rich physics and control research for precise manipulation |

```mermaid
flowchart LR
  browser[JIVONE Browser ThreeJs] --> bridge[SimBridge API]
  bridge --> ros[ROS2 Topics Services]
  ros --> gazebo[Gazebo Sim]
  ros --> real[Physical Robot]
  real -->|state feedback| browser
```

**SimBridge** (planned) is the integration layer: the web UI observes and commands backend physics engines without replacing them. Sim → real deploys policies trained or rehearsed in the portal. Real → sim streams state back for replay, debug, and co-simulation.

---

## Visual programming — gamified sim operations

**Planned.** JIV.ONE will offer node- or block-based flows for sim ↔ real operations:

- Example: when sensor X fires → trigger campaign Y → deploy policy Z
- Flows are gamified: earn coins, unlock monuments, complete campaigns
- Monument themes (logistics, defence, education, healthcare) become **operation templates**
- Client-side graph editor first; server-side execution when the ROS bridge exists

Visual programming makes sim-to-real and real-to-sim operations accessible without requiring every agent to write code — while still allowing experts to drop into ROS, Gazebo, or MuJoCo when precision demands it.

---

## Technology stack

| Layer | Technology |
|-------|------------|
| Runtime | Vite + React 19 + TypeScript |
| 3D world | Three.js (raw, in globe and monuments) |
| 3D sub-apps | React Three Fiber + drei (profile viewer) |
| Style | Tailwind CSS v4 |
| Deploy | Static SPA |
| Future physics | ROS 2, Gazebo, MuJoCo |
| Future agents | Humans + LLMs + robotic controllers on shared identity graph |

---

## Current vs planned

| Capability | Status |
|------------|--------|
| Interactive 3D globe + monuments | **Built** |
| Gamified HUD (carbon / silicon / coins) | **Built** |
| Profile Generator (animated Three.js avatar) | **Built** |
| Client-only character engine (no server) | **Built** |
| Monument sub-app enter flows | **Stub** ("Coming online…") |
| Communities and organisations | **Planned** |
| Campaign runtime | **Planned** |
| ROS / Gazebo / MuJoCo bridge (SimBridge) | **Planned** |
| Visual programming editor | **Planned** |
| Full no-scroll portal UI (all phases) | **Partial** (scroll intro → globe lock) |
| Agent identity cloud sync | **Planned** |
| Multiplayer / shared world state | **Planned** |

---

## Glossary

| Term | Definition |
|------|------------|
| **Carbon agent** | A human operator or persona in the JIV |
| **Silicon agent** | An AI, LLM-backed, or programmatic autonomous agent in the JIV |
| **JIV** | The shared world connecting carbon and silicon — the globe, monuments, and campaigns |
| **Monument** | A themed site on the globe; entry point to a domain-specific sub-app or campaign |
| **Sub-app** | A modular overlay module (e.g. Profile Generator) opened from the portal |
| **CharacterSpec** | JSON descriptor for an agent's visual, animation, and narrative identity |
| **Campaign** | A time-bound collaborative scenario across simulation and physical reality |
| **SimBridge** | Planned integration layer between the browser portal and ROS / Gazebo / MuJoCo |
| **Sim → Real** | Deploying behaviors, policies, or workflows from simulation to physical systems |
| **Real → Sim** | Ingesting live or recorded real-world state into the browser simulation for replay and co-sim |

---

## Closing

JIV.ONE is the portal. The world is the interface. Carbon and silicon agents live as one family — forging identity, building communities, running campaigns, and moving fluidly between simulation and reality. Three.js runs in every browser today; ROS, Gazebo, and MuJoCo anchor physical truth tomorrow. Visual programming ties it together for every agent, human or machine.

*The whole world is one family. The JIV is open.*
