# CSG GmbH — Design System (`design.md`)

> Derived from **[csg-24.de](https://www.csg-24.de)** for consistent UI, branding, and styling across `csg-tools` applications.

---

## 1. Brand Aesthetic & Visual Principles

- **Positioning**: Authoritative, trustworthy, and structured corporate aesthetic tailored to German security & facility management (*"Vertrauen & Präsenz"*).
- **High-Contrast Clarity**: Crisp white primary surfaces (`#FFFFFF`) and soft off-white alternating section bands (`#F5F5F5`) anchored by deep **CSG Forest Green** (`#005208`) and **Dark Slate Navy-Charcoal** (`#252B37`) for headers, banners, and footers.
- **Green-Tinted Depth**: Instead of generic cold grays, borders (`#DAE7DC`) and elevation shadows (`rgba(0, 82, 8, 0.2)`) carry a subtle tint of the primary brand green for cohesive warmth and identity.
- **Clean Iconography**: Thin-to-medium stroke icons using **Lucide** (`24×24` viewBox, `stroke-width: 2`, rounded caps/joins), paired with soft circular primary-tinted containers (`bg-primary/10` on light surfaces, `bg-accent/90` over photography).
- **Logo Usage**: Horizontal lockup featuring the hexagonal interlocking shield mark + serif `CSG GmbH` wordmark over a solid `#005208` bar reading `SECURITY & FACILITY MANAGEMENT`. Displayed on `#FFFFFF` at `224px` (`w-56`) width in desktop navigation with generous breathing room.
- **Imagery & Overlays**:
  - Photography uses clean rounded corners (`rounded-lg`, `8px`) and soft elevation shadows.
  - Full-bleed hero imagery is screened with a directional brand-green gradient overlay (`from-primary/95 via-primary/80 to-primary/50 lg:to-primary/30`) to guarantee white text legibility.
  - Card thumbnails (`h-48`) use a bottom dark vignette (`from-black/60 to-transparent`) with subtle hover zoom (`scale-110`, `500ms`).

---

## 2. Color Palette

### Primary Brand & Gradients
| Role | Hex | HSL (Token Value) | Usage |
|---|---|---|---|
| **Primary / Accent** | `#005208` | `126 100% 16%` | Primary CTAs, active nav links, icon accents, outline button text/borders, focus rings, checkboxes, dropdown highlights |
| **Primary Hover (Solid)** | `rgba(0, 82, 8, 0.9)` | `126 100% 16% / 0.9` | Hover background for solid primary buttons (`bg-primary/90`) |
| **Primary Tint (Subtle)** | `rgba(0, 82, 8, 0.1)` | `126 100% 16% / 0.1` | Icon badge backgrounds, ghost/outline button hover (`bg-primary/10`) |
| **Gradient Hero Stop** | `#007A0C` | `126 100% 24%` | End stop of `--gradient-hero` (`135deg`, `#005208 → #007A0C`) |
| **Gradient Accent Stop** | `#00850D` | `126 100% 26%` | End stop of `--gradient-accent` (`135deg`, `#005208 → #00850D`) |

### Surfaces & Backgrounds
| Role | Hex | HSL (Token Value) | Usage |
|---|---|---|---|
| **Page & Card Surface** | `#FFFFFF` | `0 0% 100%` | Main background, cards, popovers, dropdowns, sticky navbar |
| **Secondary / Muted Band** | `#F5F5F5` | `0 0% 96%` | Alternating content sections, subtle panel fills, CTA bands |
| **Dark Slate Surface** | `#252B37` | `220 20% 18%` | Footer background, subpage hero/header banners |

### Typography & Neutrals
| Role | Hex / RGBA | HSL (Token Value) | Usage |
|---|---|---|---|
| **Primary Foreground** | `#1F242E` | `220 20% 15%` | Headings, primary body text, nav items, form labels |
| **Muted Foreground** | `#626D84` | `220 15% 45%` | Lead paragraphs, secondary descriptions, placeholders, metadata |
| **On-Primary / On-Dark** | `#FFFFFF` | `0 0% 100%` | Button labels on primary fills, headings on hero/dark banners & footer |
| **On-Dark Body** | `rgba(255, 255, 255, 0.8)` | — | Footer body copy and navigation links (`text-white/80`) |
| **On-Dark Icons** | `rgba(255, 255, 255, 0.7)` | — | Icons on dark slate surfaces (`text-white/70`) |
| **On-Dark Subtle** | `rgba(255, 255, 255, 0.6)` | — | Copyright notices and legal links (`text-white/60`) |

### Borders, Overlays & Semantic Status
| Role | Hex / RGBA | HSL (Token Value) | Usage |
|---|---|---|---|
| **Border & Input Border** | `#DAE7DC` | `126 20% 88%` | Card borders, navbar bottom border, form inputs, dividers |
| **Focus Ring** | `#005208` | `126 100% 16%` | Keyboard `focus-visible` rings (`ring-2 ring-offset-2`) |
| **Destructive / Error** | `#EF4444` | `0 84.2% 60.2%` | Validation errors, destructive actions, required field asterisks (`*`) |
| **Dark Surface Divider** | `rgba(255, 255, 255, 0.3)` | — | Footer top rule, hero glass pill borders (`border-white/30`) |
| **Glass Pill Surface** | `rgba(255, 255, 255, 0.15)` | — | Translucent hero pills paired with `backdrop-blur-sm` |

---

## 3. CSS Design Tokens (Tailwind / shadcn-Compatible)

The source site uses Tailwind CSS + shadcn/ui HSL channel tokens. Drop these directly into your global stylesheet (`index.css` / `globals.css`):

```css
:root {
  /* Surfaces */
  --background: 0 0% 100%;           /* #FFFFFF */
  --foreground: 220 20% 15%;         /* #1F242E */
  --card: 0 0% 100%;                 /* #FFFFFF */
  --card-foreground: 220 20% 15%;    /* #1F242E */
  --popover: 0 0% 100%;              /* #FFFFFF */
  --popover-foreground: 220 20% 15%; /* #1F242E */

  /* Brand */
  --primary: 126 100% 16%;           /* #005208 */
  --primary-foreground: 0 0% 100%;   /* #FFFFFF */
  --accent: 126 100% 16%;            /* #005208 */
  --accent-foreground: 0 0% 100%;    /* #FFFFFF */

  /* Neutrals & Dark Chrome */
  --secondary: 0 0% 96%;             /* #F5F5F5 */
  --secondary-foreground: 220 20% 15%;
  --muted: 0 0% 96%;                 /* #F5F5F5 */
  --muted-foreground: 220 15% 45%;   /* #626D84 */
  --footer-bg: 220 20% 18%;          /* #252B37 */
  --footer-foreground: 0 0% 100%;    /* #FFFFFF */

  /* Status & Controls */
  --destructive: 0 84.2% 60.2%;      /* #EF4444 */
  --destructive-foreground: 0 0% 100%;
  --border: 126 20% 88%;             /* #DAE7DC */
  --input: 126 20% 88%;              /* #DAE7DC */
  --ring: 126 100% 16%;              /* #005208 */
  --radius: 0.5rem;                  /* 8px */

  /* Gradients, Elevation & Motion */
  --gradient-hero: linear-gradient(135deg, hsl(126, 100%, 16%) 0%, hsl(126, 100%, 24%) 100%);
  --gradient-accent: linear-gradient(135deg, hsl(126, 100%, 16%) 0%, hsl(126, 100%, 26%) 100%);
  --shadow-elegant: 0 10px 30px -10px hsl(126 100% 16% / 0.2);
  --shadow-hover: 0 20px 40px -15px hsl(126 100% 16% / 0.3);
  --transition-smooth: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Optional Deep-Forest Dark Theme (defined in csg-24.de stylesheet) */
.dark {
  --background: 126 100% 10%;        /* #003305 */
  --foreground: 0 0% 100%;           /* #FFFFFF */
  --card: 126 100% 14%;              /* #004707 */
  --card-foreground: 0 0% 100%;
  --popover: 126 100% 14%;
  --popover-foreground: 0 0% 100%;
  --primary: 0 0% 100%;              /* #FFFFFF */
  --primary-foreground: 126 100% 16%;/* #005208 */
  --secondary: 126 100% 12%;         /* #003D06 */
  --secondary-foreground: 0 0% 100%;
  --muted: 126 100% 12%;
  --muted-foreground: 126 30% 70%;   /* #9CC9A0 */
  --accent: 126 100% 20%;            /* #00660A */
  --accent-foreground: 0 0% 100%;
  --border: 126 100% 20%;            /* #00660A */
  --input: 126 100% 20%;
  --ring: 126 100% 30%;              /* #00990F */
}
```

---

## 4. Typography

### Font Families
csg-24.de self-hosts two sans-serif families (`font-display: swap`):

1. **Primary & Heading Font**: **Inter** — weights `400`, `500`, `600`, `700`, `800`
2. **Secondary / Fallback Body Font**: **Open Sans** — weights `400`, `500`, `600`

```css
/* Base stack */
html {
  font-family: 'Inter', 'Open Sans', system-ui, -apple-system, sans-serif;
  line-height: 1.5;
}

/* Headings (.font-heading) */
.font-heading {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}
```

> **Note**: Prefer self-hosting `.woff2` files (GDPR/DSGVO-compliant for German deployments, matching csg-24.de) rather than hotlinking Google Fonts CDN in production.

### Type Scale
| Role | Font | Size (Mobile → Desktop) | Line Height | Weight | Tracking | Transform | Color |
|---|---|---|---|---|---|---|---|
| **Hero `h1`** | Inter | `30px` → `36px` (`sm`) → `48px` (`lg`) | `1.25` (`leading-tight`) | `700` | `-0.025em` | None | `#FFFFFF` |
| **Subpage Banner `h1`** | Inter | `24px` → `30px` (`md`) → `36px` (`lg`) | `32px` → `36px` → `40px` | `700` | `0` | None | `#FFFFFF` |
| **Section `h2`** | Inter | `30px` → `36px` (`md`) | `36px` → `40px` | `700` | `0` | None | `#1F242E` |
| **Footer Brand `h2`** | Inter | `24px` (`1.5rem`) | `32px` (`2rem`) | `700` | `0` | None | `#FFFFFF` |
| **Card Title `h3`** | Inter | `20px` (`1.25rem`) | `28px` (`1.75rem`) | `600` | `0` | None | `#1F242E` |
| **Feature / Footer `h3`** | Inter | `18px` (`1.125rem`) | `28px` (`1.75rem`) | `600` | `0` | None | `#1F242E` / `#FFFFFF` |
| **Lead / Intro Copy** | Inter | `18px` (`1.125rem`) *(CTA: `20px`)* | `1.625` (`leading-relaxed`) | `400` | `0` | None | `#626D84` |
| **Body Copy** | Inter | `16px` (`1rem`) | `24px` (`1.5rem`) | `400` | `0` | None | `#1F242E` / `#626D84` |
| **Top Nav Links** | Inter | `18px` (`1.125rem`) | `28px` (`1.75rem`) | `500` *(CTA: `600`)* | `+0.025em` | `UPPERCASE` | `#1F242E` (active `#005208`) |
| **Buttons** | Inter | `14px` *(Hero: `16px`)* | `20px` / `24px` | `600` *(secondary: `500`)* | `0` | None *(Nav CTA: `UPPERCASE`)* | By variant |
| **Form Labels / Footer** | Inter | `14px` (`0.875rem`) | `20px` (`1.25rem`) | `500` (labels) / `400` (footer) | `0` | None | `#1F242E` / `white/80` |
| **Hero Phone Highlight** | Inter | `18px` → `20px` (`lg`) → `24px` (`xl`) | `28px` / `32px` | `700` | `+0.025em` | None | `#FFFFFF` |

---

## 5. Layout, Grid & Spacing

### Breakpoints
| Token | Min-Width | Primary Role |
|---|---|---|
| `sm` | `640px` | Small tablet / large phone typography & spacing step |
| `md` | `768px` | 2-column forms, 2–3 column card & footer grids |
| `lg` | `1024px` | 3-column service grids, full hero type scale |
| `xl` | `1280px` | Mobile drawer → full desktop horizontal navigation bar |
| `2xl` | `1400px` | Container max-width cap |

### Container & Vertical Rhythm
- **Container**: Centered (`margin: 0 auto`), `max-width: 1400px`, horizontal padding `16px` (`px-4`) to `32px` (`2rem`).
- **Header Height**: `80px` (`h-20`) + `1px` bottom border (`#DAE7DC`), sticky (`sticky top-0 z-50`).
- **Section Padding**:
  - Standard content sections: `64px` vertical (`py-16`).
  - Subpage dark banners: `40px`–`48px` vertical (`py-10 md:py-12`).
  - Homepage hero: `64px` → `96px` → `128px` vertical (`py-16 sm:py-24 lg:py-32`), `min-h-[560px]`.
  - Footer: `48px` vertical (`py-12`), legal bar separated by `32px` (`mt-8 pt-8`).
- **Grid Gaps**:
  - Card & footer grids: `32px` (`gap-8`), 1 col mobile → 2–3 cols on `md`/`lg`.
  - Paired form fields & checklist columns: `16px` (`gap-4`).

---

## 6. Radii, Elevation & Motion

### Border Radii
| Token / Class | Value | Usage |
|---|---|---|
| `rounded-lg` (`--radius`) | `8px` (`0.5rem`) | Cards, elevated content panels, photo frames |
| `rounded-md` | `6px` (`--radius - 2px`) | Buttons, text inputs, selects, textareas, dropdown menus |
| `rounded-sm` | `4px` (`--radius - 4px`) | Checkboxes, dropdown menu items |
| `rounded-full` | `9999px` | Icon badges, hero pills, floating scroll-to-top button |

### Shadows
| Token / Class | Value | Usage |
|---|---|---|
| `shadow-sm` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | Default bordered cards (service cards) |
| `shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)` | Popovers and navigation dropdowns |
| `shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)` | Sticky navigation bar, primary CTA buttons |
| `shadow-elegant` | `0 10px 30px -10px hsl(126 100% 16% / 0.2)` | Feature cards, form containers, elevated white panels |
| `shadow-hover` | `0 20px 40px -15px hsl(126 100% 16% / 0.3)` | Card hover state, floating back-to-top button |

### Motion & Transitions
- **Default Transition**: `all 0.3s cubic-bezier(0.4, 0, 0.2, 1)` (`--transition-smooth`).
- **Card Hover**: Slight upward lift (`hover:-translate-y-1`) + `shadow-elegant` → `shadow-hover`.
- **Image Hover**: Smooth zoom (`group-hover:scale-110 transition-transform duration-500`).
- **Button Icon Nudge**: Trailing `ArrowRight` shifts right on hover (`group-hover:translate-x-1`).
- **Entrance Keyframes**:
  - `fade-in` (`500ms ease-out`): `opacity: 0; translateY(20px)` → `opacity: 1; translateY(0)`.
  - `slide-up` (`500ms ease-out`): `opacity: 0; translateY(30px)` → `opacity: 1; translateY(0)`.
  - `scale-in` (`300ms ease-out`): `opacity: 0; scale(0.95)` → `opacity: 1; scale(1)`.

---

## 7. Component Specifications

### Navigation Bar
- Sticky white bar (`bg-white shadow-lg border-b border-border h-20`).
- Desktop nav (`xl:flex`, `space-x-8`): uppercase links (`text-lg font-medium uppercase tracking-wide`), active item in `#005208`, default `#1F242E` hovering to `#005208`.
- Embedded primary CTA button (`h-11 px-4 rounded-md bg-primary text-white font-semibold uppercase tracking-wide text-lg`).
- Dropdown menu (`bg-card border border-border rounded-md p-1 shadow-md min-w-[260px]`): items use `rounded-sm`, Lucide icons (`h-5 w-5 text-primary`), inverting to `bg-primary text-white` on focus/hover.
- Mobile (`<1280px`): hamburger toggle with full-width stacked uppercase links (`min-h-[44px]`), expandable accordions, and full-width primary CTA.

### Buttons
All interactive buttons enforce a minimum touch target of `44px` (`h-11` or `h-12`) and `rounded-md` (`6px`).

| Variant | Classes / Styling | Use Case |
|---|---|---|
| **Primary Solid** | `bg-[#005208] text-white hover:bg-[#005208]/90 font-semibold h-12 px-8 rounded-md shadow-lg` | Main conversion & form submit CTAs |
| **Secondary Outline** | `bg-white border-2 border-[#005208] text-[#005208] hover:bg-[#005208] hover:text-white font-semibold h-12 px-8 rounded-md` | Secondary CTAs on light surfaces |
| **Card Action Outline** | `w-full h-11 px-4 border border-[#005208] bg-white text-[#005208] hover:bg-[#005208]/10 text-sm font-medium rounded-md` | Card footer links (`Mehr erfahren →`) |
| **Hero Inverted Solid** | `bg-white text-[#005208] hover:bg-white/90 font-semibold h-11 px-6 rounded-md shadow-xl` | Primary CTA on green/dark hero backgrounds |
| **Hero Ghost Outline** | `bg-transparent border-2 border-white text-white hover:bg-white hover:text-[#005208] font-semibold h-11 px-6 rounded-md` | Secondary CTA on green/dark hero backgrounds |
| **Floating Action (Back-to-Top)** | `fixed bottom-8 right-8 h-12 w-12 rounded-full bg-[#005208] text-white shadow-hover` | Scroll utility button |

### Cards & Content Panels
- **Elevated Feature / Form Card**: `bg-white rounded-lg p-6` (or `p-8` for forms/checklists) with `shadow-elegant`. Feature cards include a `bg-primary/10 p-4 rounded-full` top icon circle (`h-8 w-8 text-primary`).
- **Service Card**: `bg-white rounded-lg border border-border shadow-sm overflow-hidden hover:shadow-hover transition-all`, featuring a `h-48` image with bottom gradient vignette (`from-black/60 to-transparent`), a floating `bg-primary/90 backdrop-blur-sm p-3 rounded-full` white icon badge (`bottom-4 left-4`), `p-6` body, and `p-6 pt-0` full-width outline CTA.
- **Checklist Card**: White `rounded-lg shadow-elegant p-8` panel with bold `h3` heading and 2-column checklist (`grid-cols-1 md:grid-cols-2 gap-4`) using green outline `CheckCircle2` icons (`text-primary`) beside `#1F242E` text.

### Forms & Inputs
- **Field Group**: `space-y-2`; labels `text-sm font-medium text-foreground` with red required marker `<span class="text-destructive">*</span>`.
- **Text Input & Select**: `h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm placeholder:text-muted-foreground`.
- **Textarea**: Same styling with `min-h-[80px]`.
- **Checkbox**: `h-4 w-4 rounded-sm border border-primary` filling with `bg-primary text-white` when checked.
- **Focus State (All Controls)**: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`.

### Subpage Banner & Footer
- **Subpage Header Banner**: Full-width `#252B37` (`bg-[hsl(220,20%,18%)]`), `py-10 md:py-12`, white `h1` (`text-white`), optional translucent rounded square icon badge (`bg-white/10`) left of title.
- **Footer**: Full-width `#252B37`, `py-12`, 3-column grid (`grid-cols-1 md:grid-cols-3 gap-8`) for Brand Summary, Quick Links, and Contact Info (Lucide `MapPin`, `Phone`, `Mail` in `text-white/70`), followed by a `border-t border-white/30 mt-8 pt-8` legal bar (`text-sm text-white/60`).

---

## 8. Implementation Rules & Guardrails for `csg-tools`

- **Do** use `#005208` as the single dominant brand accent across buttons, active navigation states, focus rings, checkboxes, and icons.
- **Do** alternate white (`#FFFFFF`) and light neutral (`#F5F5F5`) bands to create visual hierarchy without heavy dividing lines.
- **Do** use `#DAE7DC` (`--border`) and `--shadow-elegant` for cards, tables, and form containers so tools feel unified with the main corporate site.
- **Do** preserve `>= 44px` height on primary interactive controls and `focus-visible` green rings for keyboard accessibility.
- **Do** ensure text on `#252B37` dark slate banners and footers is always `#FFFFFF` (or `white/80` for secondary links) to maintain strong contrast.
- **Don't** introduce unrelated neon accents or heavy pure-black drop shadows—stick to `#005208`, `#252B37`, `#F5F5F5`, `#DAE7DC`, and `#EF4444` (for destructive/error states only).
- **Don't** replace Inter/Open Sans with decorative display fonts; keep typography clean, geometric, and utilitarian.
