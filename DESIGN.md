---
name: Himanshu Singh — Portfolio
description: A coral-on-charcoal developer portfolio with an interactive 3D dot portrait, glow-lit interactions, and playful, energetic motion.
colors:
  rose: "#F43F5E"
  rose-lit: "#FB7185"
  rose-pale: "#FDA4AF"
  rose-deep: "#C4183C"
  gold: "#F59E0B"
  signal-green: "#4ADE80"
  bg-deep: "#080808"
  bg-base: "#0F0F0F"
  bg-card: "#141414"
  bg-surface: "#1C1C1C"
  bg-hover: "#212121"
  ink: "#F2EEE8"
  ink-sub: "#8C8880"
  ink-muted: "#4A4640"
  paper-base: "#FCFBF9"
  paper-ink: "#0E0B08"
typography:
  display:
    fontFamily: "Syne, sans-serif"
    fontSize: "clamp(40px, 5.5vw, 86px)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Syne, sans-serif"
    fontSize: "clamp(2rem, 4.5vw, 3.8rem)"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Syne, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "clamp(0.9rem, 1.4vw, 1.08rem)"
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: "normal"
  label:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.66rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.16em"
rounded:
  chip: "5px"
  soft: "12px"
  card: "16px"
  pill: "9999px"
spacing:
  gutter: "20px"
  block: "48px"
  section: "80px"
  section-lg: "128px"
components:
  button-primary:
    backgroundColor: "{colors.rose}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.rose-lit}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-sub}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-ghost-hover:
    backgroundColor: "transparent"
    textColor: "{colors.rose-lit}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  card-project:
    backgroundColor: "{colors.bg-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "32px"
  tag:
    backgroundColor: "{colors.bg-hover}"
    textColor: "{colors.ink-sub}"
    rounded: "{rounded.chip}"
    padding: "4px 10px"
  nav-pill:
    backgroundColor: "{colors.bg-deep}"
    textColor: "{colors.ink-sub}"
    rounded: "{rounded.pill}"
    padding: "8px 8px"
---

# Design System: Himanshu Singh — Portfolio

## 1. Overview

**Creative North Star: "The After-Hours Arcade"**

This is a portfolio built at night. The surface is near-black charcoal, and everything that matters glows: a coral-rose accent that behaves like light, not paint. A 3D portrait made of dots watches from the hero, floating badges drift, a tech marquee tickers past, and a custom shimmer sweeps the nav pill on hover. The energy is playful and inventive — a creative engineer showing that they build things that feel *alive*, not a template someone filled in. Restraint is not the goal here; presence is. The design is itself the argument: "a creative engineer, not a generic dev."

The system runs on one strong idea — **coral light on charcoal** — and refuses to hedge it. Rose is used generously as glow, edge lines, hover states, and gradient fills, while the base stays disciplined and dark so the accent reads as radiance. Type is confident and geometric (Syne) over calm humanist body (Inter), with a monospace (JetBrains Mono) reserved for labels and metadata to signal "engineer" without costume. Motion is a first-class material, not decoration: reveals, parallax, floating cards, and glow-on-hover are woven into the build. A light theme exists (warm off-white, not cream) and mirrors every treatment as dark-on-paper.

This system explicitly rejects the **generic AI-generated landing template** — the violet-and-gradient SaaS default was deliberately abandoned for coral-rose. It rejects **corporate/enterprise stiffness** (no blue-gray, no boardroom neutrality) and **boring over-minimalism** (empty restraint reads as forgettable here). Effects always serve the work; they never tip into flashy-for-its-own-sake.

**Key Characteristics:**
- Coral-rose (`#F43F5E`) treated as light — glows, edge lines, gradient fills — on a pure charcoal base.
- Motion is structural: dot portrait, scroll-driven reveals, parallax, floating badges, hover glows, marquee.
- Syne display + Inter body + JetBrains Mono labels; pills and generous radii.
- Dark by default, with a full warm-paper light theme (never cream).
- Bento project grid: one featured card spans two columns; the rest read as a set.

## 2. Colors

A single saturated accent behaving as light against a disciplined charcoal field — a Committed color strategy, not a restrained one.

### Primary
- **Coral Rose** (`#F43F5E`): The brand's voice and light source. Primary CTAs, the "HIMANSHU" gradient fill, edge lines, scrollbar, focus glow, live-demo links, breathing status dots. Everywhere the eye should be pulled.
- **Lit Rose** (`#FB7185`): The hover / active brighter step of the accent, and the `SINGH` outline stroke. Used for hover text and focus rings (`:focus-visible` is a 2px `#FB7185` outline).
- **Pale Rose** (`#FDA4AF`): The light end of the coral gradient (`#FDA4AF → #F43F5E → #FB7185`) used on the hero name and logo wordmark.
- **Deep Rose** (`#C4183C`): The light-theme substitute for pale rose text, so coral stays legible on warm paper.

### Secondary
- **Signal Gold** (`#F59E0B`): The brand's second hue — the ChapterWave/trophy accent, plus the warm side of ambient washes (hero blob, nav rose→gold tint, project hover overlays). A supporting warmth, not a co-lead with coral.

### Tertiary
- **Signal Green** (`#4ADE80`): The "Available" pulse dot and the "certified" achievement accent. Status/semantic, not palette.

### Neutral
- **Ink** (`#F2EEE8`): Primary text — a warm off-white, not pure white, so it sits kindly on charcoal.
- **Ink Sub** (`#8C8880`): Secondary/body-support text, nav links, metadata.
- **Ink Muted** (`#4A4640`): Tertiary text, section numbers, the faintest labels.
- **Charcoal Ramp** (`#080808` deep → `#0F0F0F` base → `#141414` card → `#1C1C1C` surface → `#212121` hover): The five-step dark surface stack. Depth is built by tonal layering, not borders.
- **Warm Paper** (`#FCFBF9` base / `#0E0B08` ink): The light theme. A warm true off-white, deliberately *not* cream/sand.

### Named Rules
**The Coral-Is-Light Rule.** The accent is treated as emitted light, not filled paint. It appears as glows (`box-shadow` in rose), gradient text, hairline edge lines, and hover radiance — rarely as a large flat fill except on the primary CTA. Its job is to make the charcoal feel lit.

**The No-Violet Rule.** Violet is banned outright — it is *the* AI-template tell this brand was built to reject. Ambient washes (hero blob, nav tint, project hover overlays) are tinted rose or gold, never purple/blue. If any element reads as "purple," it has broken the brand.

## 3. Typography

**Display Font:** Syne (700/800) — with `sans-serif` fallback
**Body Font:** Inter (400/500/600) — with `system-ui, sans-serif` fallback
**Label/Mono Font:** JetBrains Mono (400/500) — with `monospace` fallback

**Character:** Syne is geometric, wide, and slightly eccentric — assertive and a little playful, which is exactly the "inventive builder" note. Inter keeps the running prose calm and legible so the display can shout. JetBrains Mono carries every label, tag, kicker, and stat unit — the engineer's fingerprint, used for short strings only, never body copy.

### Hierarchy
- **Display** (Syne 800, `clamp(40px, 5.5vw, 86px)`, line-height 0.9, tracking -0.03em): The hero name only. Split treatment — "HIMANSHU" in a coral gradient fill, "SINGH" as an outlined stroke.
- **Headline** (Syne 700, `clamp(2rem, 4.5vw, 3.8rem)`, line-height ~1.06, tracking -0.03em): Section headlines ("Ready to build something together?", "Things I've built").
- **Title** (Syne 700, `1.35rem`, tracking -0.01em): Project and card titles.
- **Body** (Inter 400, `clamp(0.9rem, 1.4vw, 1.08rem)`, line-height 1.8): Descriptions and prose. Kept to ~380–500px measure (well under 75ch). `#8C8880` sub-ink on charcoal for support text; step up to `#F2EEE8` for emphasis.
- **Label** (JetBrains Mono 500, `0.6–0.7rem`, tracking 0.08–0.2em, UPPERCASE): Kickers, tags, stat units, nav links, availability text.

### Named Rules
**The Mono-For-Metadata Rule.** JetBrains Mono is reserved for short, uppercase, tracked labels and numbers. It never sets a sentence. Mono as running text would read as costume, not craft.

**The Split-Name Rule.** The hero wordmark is always two treatments on one line: a coral gradient fill and an outlined stroke. It is the signature; don't flatten it to a single fill.

## 4. Elevation

Surfaces are **flat and tonal at rest**; depth comes from the five-step charcoal ramp, not from resting shadows. Shadows appear almost exclusively as a **response to state** — and when they do, they are colored coral, functioning as glow rather than gray drop-shadow. The two exceptions to the flat rule are the frosted-glass nav pill and floating badges, which use `backdrop-filter: blur()` plus layered inset highlights to read as lifted glass.

### Shadow Vocabulary
- **Rose glow — CTA** (`box-shadow: 0 8px 32px rgba(244,63,94,0.55)`): Primary button hover. The button appears to switch a light on.
- **Rose glow — card** (`box-shadow: 0 0 60px var(--glow), 0 20px 50px rgba(0,0,0,0.6)`): Project card hover, paired with a `-translate-y-1` lift. `--glow` is per-card (rose, gold, or amber-tinted).
- **Rose glow — contact** (`box-shadow: 0 12px 40px rgba(244,63,94,0.25)`): Email CTA hover, softer and wider.
- **Glass elevation — nav** (layered `inset 0 1px 0 rgba(255,255,255,0.14)`, `inset 0 -1px 0 rgba(0,0,0,0.25)`, `0 8px 40px rgba(0,0,0,0.55)`, plus a rose ring): The scrolled nav pill; frosted glass with a lit top edge.

### Named Rules
**The Flat-Until-Touched Rule.** Cards, sections, and pills are flat at rest. Elevation is earned by interaction (hover, focus, scroll). A resting gray drop-shadow is prohibited; if a surface needs separation at rest, deepen its charcoal step instead.

**The Glow-Not-Gray Rule.** State shadows are coral, not black-gray. Depth reads as light in the dark, consistent with the North Star.

## 5. Components

### Buttons
- **Shape:** Fully pill (`rounded-full`, 9999px). No square buttons.
- **Primary:** Solid coral (`#F43F5E`) with white text, `padding: 12px 24px`, weight 500. Often carries a small inline arrow icon.
- **Hover / Focus:** Brightens to Lit Rose (`#FB7185`) and fires the CTA rose-glow shadow; `active:scale-95` for a tactile press. Focus-visible is a 2px `#FB7185` ring, 3px offset.
- **Ghost / Secondary:** Transparent with a `1px rgba(255,255,255,0.10)` hairline border and sub-ink text. Hover shifts the border to `rgba(244,63,94,0.40)`, the text to coral, and adds a faint rose tint (`bg-rose-950/20`). Used for "Get In Touch" alongside the primary.

### Chips & Tags
- **Section kicker** (`.section-chip`): JetBrains Mono, 0.66rem, tracked 0.16em, uppercase, coral, preceded by a 20px coral hairline rule. The single deliberate kicker system — one named brand device, not an eyebrow on every block.
- **Tech tag** (`.tag`): Mono 0.65rem, `padding: 4px 10px`, 5px radius, faint surface fill and hairline border, muted text. Hover lifts text to Lit Rose and warms the border. Used in dense wraps under projects.
- **Status badge:** Per-project mono pill (e.g. `Team · Live`) tinted to that project's accent (emerald / amber / rose) at ~10% fill with a matching border.

### Cards / Containers
- **Corner Style:** 16px (`rounded-2xl`) on project cards; 12px on floating glass badges.
- **Background:** `#141414` card charcoal, one step above the section base.
- **Border:** `1px rgba(255,255,255,0.07)` hairline at rest; hover warms it toward the card's accent.
- **Shadow Strategy:** Flat at rest; on hover, `-translate-y-1` lift + per-card rose/gold glow (see Elevation).
- **Internal Padding:** 20px mobile → 32px desktop (`p-5 sm:p-8`).
- **Signature layout:** Bento grid (`grid md:grid-cols-2`), where the featured card spans both columns and reveals a bulleted feature list; secondary cards stack their bullets inline.

### Glass Surfaces
- **Nav pill & floating badges** (`.glass`): `background: rgba(255,255,255,0.025)`, `backdrop-filter: blur(24–28px) saturate(180%)`, hairline border, plus a lit top edge and (on the nav) a one-shot liquid-shimmer sweep on mouse-enter. This is the *only* place glassmorphism is sanctioned — it is purposeful, not decorative default.

### Navigation
- **Style:** A single centered, floating frosted pill (not a full-width bar). Mono uppercase links in sub-ink, hover to ink with a faint fill; a circular theme toggle; a coral "Hire Me" pill CTA.
- **States:** Transparent-tinted at top, frosted + shadowed once scrolled past 40px.
- **Mobile:** Collapses to a hamburger that opens a full-screen blurred overlay with large Syne links staggered in.

### Forms / Inputs
No text inputs exist — contact is a `mailto:` email CTA plus social pills. If a form is added later, follow the ghost-button treatment: charcoal surface fill, hairline border, coral focus glow, pill or 12px radius.

### Signature Component: The Dot Portrait
Himanshu's photo as 6,500 dots with real depth, drawn in raw WebGL (`DotField.tsx`, `portrait.ts`). Dots pushed off the face by a cursor or finger, or by scrolling away, turn into code characters (`{ } < / >`) and spring back. On dark the dots are the light in the photo; on light they are the ink. Reduced motion shows the still portrait; without WebGL a 2D canvas draws it. It is the centerpiece proof of "creative engineer"; the face must always be recognisable at rest.

## 6. Do's and Don'ts

### Do:
- **Do** treat coral (`#F43F5E`) as light — glows, edge hairlines, gradient fills, hover radiance — against disciplined charcoal.
- **Do** build depth from the five-step charcoal ramp (`#080808 → #212121`); keep surfaces flat until touched.
- **Do** make state shadows coral, not gray (`0 8px 32px rgba(244,63,94,0.55)` and kin).
- **Do** keep JetBrains Mono for short uppercase labels, tags, and numbers only.
- **Do** honor `prefers-reduced-motion`: the global reset kills durations; the dot portrait, parallax, and marquee must degrade to a calm static state (WCAG AA).
- **Do** keep body text at `#F2EEE8`/`#8C8880` on charcoal for ≥4.5:1 contrast; use Deep Rose (`#C4183C`) for coral text on the light theme.
- **Do** ship real motion as part of the build — reveals, floating badges, hover glows — it *is* the portfolio's argument.

### Don't:
- **Don't** let this drift into a **generic AI-generated landing template** — the violet-gradient SaaS default was rejected on purpose. No violet gradients as brand color, no glassmorphism-by-default, no identical icon-heading-text card grids.
- **Don't** go **corporate/enterprise stiff** — no blue-gray palette, no boardroom neutrality, no flat safe layout.
- **Don't** go **boring or over-minimal** — empty restraint reads as forgettable here; the surface must have presence.
- **Don't** use violet or blue anywhere — not as an accent, dot, icon, gradient stop, or ambient wash (No-Violet Rule). It reads as the AI-template default this brand rejects.
- **Don't** set body copy or sentences in JetBrains Mono — mono is metadata only.
- **Don't** add resting gray drop-shadows; if a surface needs separation at rest, deepen its charcoal step.
- **Don't** flatten the split-name hero wordmark to a single fill, or add a tracked mono eyebrow above *every* section — the one `.section-chip` device is the sanctioned kicker, not a per-section reflex.
- **Don't** replace the dot portrait with a static image "for performance" — it is the signature, and it already pauses off-screen.
