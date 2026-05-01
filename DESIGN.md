# Design Brief

## Purpose
Maternal health platform for high-risk pregnancy classification and health support. Warm, nurturing, trustworthy. Designed to make expectant mothers feel supported, informed, and cared for. Professional healthcare authority with accessible compassion.

## Tone & Differentiation
Warm maternal aesthetics replace clinical sterility. Every interaction feels supportive, not sterile. Soft maternal colors (warm pinks, gentle purples, cream), rounded corners, soft shadows. Caring, not clinical. Professional yet human-centered. Risk classifications remain clear—green for reassurance, warm coral-red for alerts—but toned in warmth not harshness.

## Color Palette

| Role | Light OKLCH | Dark OKLCH | Purpose |
|------|-------------|-----------|---------|
| Primary (Warm Pink) | `0.63 0.16 15` | `0.68 0.18 15` | CTA, navigation, maternal authority |
| Secondary (Soft Purple) | `0.66 0.13 290` | `0.72 0.15 290` | Supporting elements, secondary actions |
| Success (Soft Jade) | `0.65 0.10 142` | `0.70 0.12 142` | Low-risk reassurance, wellness |
| Destructive (Warm Coral) | `0.55 0.18 14` | `0.62 0.16 14` | Alert, caution, high-risk (not harsh red) |
| Background | `0.97 0.02 40` | `0.14 0.01 35` | Warm cream/beige base (not stark white/black) |
| Card | `0.99 0.01 40` | `0.18 0.01 35` | Elevated surfaces, data containers |
| Foreground | `0.15 0 0` | `0.94 0 0` | Body text, primary content |
| Muted | `0.90 0.02 40` | `0.22 0.01 35` | Secondary text, disabled state |
| Border | `0.92 0.01 40` | `0.26 0.02 35` | Warm-tinted subtle lines |

## Typography
- **Display**: Fraunces (serif, elegant maternal warmth and authority)
- **Body**: Figtree (warm humanistic sans, approachable and accessible)
- **Mono**: Lora (soft serif monospace, readable without clinical edge)

## Elevation & Depth
- **Cards**: Soft shadow-md + 1px border with warm undertone
- **Inputs**: Focus ring uses warm pink with 2px, smooth transition
- **Layering**: Card > Sidebar > Header via z-index and background depth

## Structural Zones

| Zone | Light Bg | Dark Bg | Treatment |
|------|----------|---------|-----------|
| Header/Nav | Card (0.99) | Card (0.18) | Border-b with warm pink, logo + user menu |
| Sidebar | Sidebar (0.97) | Sidebar (0.18) | Border with warm undertone, icon + label nav |
| Main Content | Background (0.97) | Background (0.14) | Warm cream, card sections for data |
| Card Sections | Card (0.99) | Card (0.18) | Border divider, rounded-lg, soft shadows |
| Footer | Muted (0.90) | Muted (0.22) | Border-t, smaller text, icon links |

## Component Patterns
- **Risk Badges**: Full-width on results, warm pink for actionable alerts, soft jade for reassurance
- **Result Probability**: Monospace (Lora), 3.5rem size, warm pink primary color
- **Form Inputs**: healthcare-input utility with warm undertones, smooth focus transitions
- **Tables**: Color-coded rows (soft jade tint for low-risk, warm coral tint for high-risk)
- **Buttons**: Primary (warm pink), Secondary (soft purple), both with caring shadow

## Spacing & Rhythm
- **Gap unit**: 1.5rem baseline (slightly more generous)
- **Card padding**: px-6 py-5
- **Inputs**: px-4 py-3 with rounded-lg
- **Sections**: mb-8 or gap-8 between cards

## Motion
- **Transition default**: 0.3s cubic-bezier(0.4, 0, 0.2, 1)
- **Result entry**: Fade-in + slide-up on badges
- **Focus states**: Smooth pink ring expansion
- **Hover**: Subtle lift via shadow increase

## Constraints
- Light mode: Warm cream background (0.97), avoid harsh white. All borders and accents carry warm undertone.
- Dark mode: Soft charcoal base (0.14), warm accent undertones maintain color story.
- Chart colors: Soft jade for wellness, warm coral for alerts, warm pink for primary, soft purple for secondary.
- No clinical coldness: Every detail reinforces warmth and support, not sterility.

## Signature Detail
Warm pink primary with soft purple secondary create cohesive maternal identity. Soft jade success badges for reassurance; warm coral-red alerts that feel supportive not harsh. Maternal gradient subtle accents lift cards. Rounded corners and soft shadows throughout replace clinical edges with caring warmth.
