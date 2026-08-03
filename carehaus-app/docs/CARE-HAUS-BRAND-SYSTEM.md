# Care Haus Brand System

## Approved logo

The approved source asset is:

`/Users/directoressence/Downloads/care-haus-site/Logo final 1.png`

- SHA-256: `6146c4201a6c6e53c055a69c6cdc98f683e056ddea29a635288864b35ae06e36`
- 1536 × 1024 pixels; RGBA PNG; 2,053,496 bytes.
- Visible artwork: black, widely tracked `CARE HAUS` lettering with the
  supplied dimensional shadow treatment.
- The source has a large presentation canvas. Approximate visible artwork,
  including shadow, occupies x 250–1295 and y 390–640.
- The source aspect ratio is 3:2; the actual horizontal lockup is approximately
  4:1.

The original pixels remain unchanged. The canonical web derivative is:

`public/brand/care-haus-logo-primary.png`

- 1280 × 320 transparent RGBA PNG; 70,908 bytes.
- Prepared only by a centered 1280 × 320 crop of the source canvas.
- Crop bounds in the source are x 128–1408 and y 352–672.
- No visible logo element, colour, letter, spacing, proportion, or shadow was
  redrawn or changed.

Supporting faithful raster derivatives:

- `public/brand/care-haus-social-preview.png` — 1200 × 630 light presentation
  canvas containing the approved lockup.
- `src/app/icon.png` — 512 × 512 light canvas containing the complete lockup.
- `src/app/apple-icon.png` — 180 × 180 light canvas containing the complete
  lockup.

The square derivatives are honest interim assets: the complete horizontal logo
is preserved rather than cropped or replaced with an invented monogram. They
are technically valid but not ideal at small icon sizes.

## Authoritative component and placement

`src/components/Logo.tsx` is the only active visual-logo component. It always
loads `/brand/care-haus-logo-primary.png`, declares its 1280 × 320 intrinsic
size, prevents layout shift, and exposes an accessible text fallback only after
an image-load failure.

- Public and patient header:
  - 390 px viewport: 132 × 33 CSS pixels.
  - 430–767 px: 144 × 36 CSS pixels.
  - 768–1023 px: 160 × 40 CSS pixels.
  - 1024–1399 px: 184 × 46 CSS pixels.
  - 1400 px and above: 200 × 50 CSS pixels.
- Homepage hero:
  - 390–429 px: 240 × 60 CSS pixels.
  - 430–767 px: 264 × 66 CSS pixels.
  - 768–1023 px: 320 × 80 CSS pixels.
  - 1024–1399 px: 384 × 96 CSS pixels.
  - 1400 px and above: 416 × 104 CSS pixels.
- Staff login: 36 px.
- Staff workspace header: 28 px.
- Telehealth dark shell: approved logo inside a 36 px light plate.
- Footer: approved logo inside a 40 px light plate.
- Login dark panel: approved logo inside a 40 px light plate.

The full approved logo remains visible on mobile. No invented `CH` compact mark
is permitted.

The homepage uses two intentional placements from this same component. The
header instance is the accessible home identity. The centered hero instance is
decorative (`alt=""` and `aria-hidden`) so screen readers do not announce the
same brand twice before the heading. Both reserve their exact responsive box
before the image loads, preventing cumulative layout shift.

## Surface and responsive rules

- On cream, white, and other light surfaces, render the transparent primary
  derivative without a decorative container.
- On dark surfaces, use the standard light brand plate supplied by the shared
  component. Do not invert, filter, recolour, or substitute a legacy wordmark.
- Preserve the 4:1 artwork ratio and use `object-fit: contain`.
- Do not display below 132 CSS pixels wide in current public navigation.
- The hero lockup is centered above the welcome eyebrow with 28–36 CSS pixels
  of separation from the content grid, depending on viewport.
- Maintain clear space of at least one-quarter of the displayed artwork height
  around the lockup. The dark plate includes controlled internal clear space.
- Do not display the 1280 × 320 raster above 416 × 104 CSS pixels in current
  layouts. This keeps the source comfortably above a 3× pixel-density ratio at
  its largest use.
- Mobile places the clinician image after the assessment link and before the
  trust points, keeping the primary action and a meaningful image crop visible
  without shrinking the hero logo.
- Never stretch, squash, trace, retype, or crop into the approved artwork.
- Text “Care Haus” is normal prose when used in sentences and labels; it is not
  an alternative visible wordmark.

## Screens covered

The shared component appears in public navigation and footer, mobile menu
header, login, patient portal, remote entry, staff login, every authenticated
staff role, telehealth/visit entry, loading, error, and 404 states. Metadata,
structured organization data, manifest icons, Apple icon, and social preview
also use faithful derivatives.

## Legacy treatment

The previous active assets were removed from runtime/public paths:

- `wordmark-ink.png`
- `wordmark-cream.png`
- invented `CH` `icon.svg`
- `favicon.ico`
- `care-haus_clinic.png`, whose photographed wall contained a competing legacy
  lockup

They are retained only under `docs/historical-assets/` for provenance. No
canonical application code references them.

## Core design tokens

- Cream `#F4F0E8`: brand background.
- Surface `#FBF9F4`: editorial inset.
- Ink `#2A2520`: primary text/dark surface.
- Body `#5C544B`; muted `#8C8478`.
- Clay `#B26A4B`: action/accent, not a clinical status.
- Olive `#7E8466`: restrained secondary accent.
- Semantic success `#2F7650`, warning `#7A5A1E`, error `#9A4631`, and info
  `#3B6E86`, each with a dedicated soft background.

Fraunces supports editorial headings and Inter supports UI/body typography.
Logo lettering is always supplied by the approved raster; it is never recreated
with a web font.

### Typography decision: Avenir Next

No Avenir Next font files, webfont license, or client-supplied delivery rights
were found in the canonical project. Care Haus therefore does not download,
imitate, or self-host Avenir Next. Inter remains the legally available,
high-legibility UI and body family, paired with Fraunces for warm editorial
headings. This pairing supports the client direction without making clinical
interfaces decorative. If the client later supplies licensed web files and
documented delivery rights, the change should be tested across public, patient,
and staff surfaces before adoption.

Public typography uses restrained weights, readable line lengths, and responsive
scales. Patient forms retain clear labels and comfortable mobile sizing. Dense
staff interfaces retain Inter rather than adopting an editorial display face.

Public surfaces remain editorial, patient surfaces task-first, and staff
surfaces operationally dense. All share focus, semantic colour, spacing,
radius, and demo-governance rules.

## Remaining designer deliverables

These remain desirable but do not block use of the approved raster:

- True SVG/vector master.
- Transparent high-resolution master without presentation canvas.
- Approved monochrome light and dark masters.
- Approved compact mark.
- Dedicated favicon and square application-icon artwork.
- Apple touch icon source.
- Approved social-preview composition.
- Formal minimum-size and clear-space rules.
