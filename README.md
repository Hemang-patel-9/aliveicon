<h1>
  <a href="https://aliveicon.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Hemang-patel-9/aliveicon/main/.github/assets/banner-dark.png" />
      <img src="https://raw.githubusercontent.com/Hemang-patel-9/aliveicon/main/.github/assets/banner-light.png" alt="aliveicon: animated SVG icons for React" width="100%" />
    </picture>
  </a>
</h1>

> Same icon names and `size`, `color`, `strokeWidth` props as lucide-react, so moving over is mostly a change of import.

<p align="left">
  <a href="https://www.npmjs.com/package/aliveicon"><img src="https://img.shields.io/npm/v/aliveicon.svg?color=blue" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/aliveicon"><img src="https://img.shields.io/npm/dm/aliveicon.svg?color=blue" alt="npm downloads" /></a>
  <a href="https://github.com/Hemang-patel-9/aliveicon/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/aliveicon.svg?color=green" alt="license" /></a>
  <img src="https://img.shields.io/badge/icons-2158-orange" alt="icon count" />
  <img src="https://img.shields.io/badge/types-included-blue" alt="typescript" />
</p>

`aliveicon` is a set of **2158 animated SVG icons** for React. Each icon is a component that animates its strokes with [Framer Motion](https://motion.dev). Drop one in and it comes alive on hover, on click, or as soon as it mounts.

Browse and try every icon at **[aliveicon.dev](https://aliveicon.dev)**.

---

## ✨ Features

- 🎬 **Animated out of the box**: strokes draw, bounce, spin or wiggle using Framer Motion.
- 🖱️ **Trigger it your way**: hover, click, mount, loop while hovered, or drive it from a parent through a `ref`.
- 🎨 **Inherits your color**: icons use `currentColor`, so they match the surrounding text.
- 📏 **`size`, `color` and `strokeWidth` props**, the same ones `lucide-react` has.
- 🌳 **Tree-shakeable**: each icon is its own module, so your bundle only contains the icons you import.
- 🔠 **TypeScript**: full prop types, plus `AnimatedIconProps` and `AnimatedIconHandle` for your own code.
- ⚛️ **React 18/19 and Next.js App Router**: every module ships with `'use client'`, so you can import icons from Server Components.

---

## 📦 Installation

```bash
npm install aliveicon framer-motion
```

```bash
# or
yarn add aliveicon framer-motion
pnpm add aliveicon framer-motion
bun add aliveicon framer-motion
```

### Peer dependencies

| Package | Version |
| ------- | ------- |
| `react` | `>=18.0.0` |
| `framer-motion` | `>=10.0.0` |

`aliveicon` itself depends on `clsx` and `tailwind-merge`. Tailwind is not required.

### Next.js

Every module starts with `'use client'`, so icons can be imported straight into Server Components. Importing from `'aliveicon'` is tree-shaken in production builds. To keep development builds fast as well, let Next.js rewrite the barrel import:

```js
// next.config.js
module.exports = {
  experimental: {
    optimizePackageImports: ['aliveicon'],
  },
};
```

---

## 🚀 Quick start

```tsx
import { Activity, BellRing, Rocket } from 'aliveicon';

export default function App() {
  return (
    <div style={{ display: 'flex', gap: 16, color: '#6366f1' }}>
      {/* Animates on hover by default */}
      <Activity size={32} />

      {/* Keeps looping while hovered, stops when the pointer leaves */}
      <BellRing size={32} loopOnHover />

      {/* Plays when clicked, not on hover */}
      <Rocket size={32} animateOnClick hoverable={false} />
    </div>
  );
}
```

---

## 🎛️ Props

Every icon has the same API. All props are optional, and any other props (`onClick`, `aria-label`, `id`, …) are passed to the wrapping `<div>`.

| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `size` | `number \| string` | `28` | Width and height. A number is pixels; a string can be any CSS length, such as `"1.5em"`. |
| `color` | `string` | — | Icon color. Without it the icon uses the surrounding text color. |
| `strokeWidth` | `number \| string` | `2` | Stroke width of the lines. |
| `hoverable` | `boolean` | `true` | Play when the pointer enters the icon. Ignored while a `ref` is attached (see below). |
| `loopOnHover` | `boolean` | `false` | Keep replaying while hovered; stops when the pointer leaves. |
| `animateOnClick` | `boolean` | `false` | Play when the icon is clicked. Hover still plays too; add `hoverable={false}` for click only. |
| `autoAnimateOnLoad` | `boolean` | `false` | Play once when the component mounts. |
| `className` | `string` | — | Classes for the wrapper. Merged with [`tailwind-merge`](https://github.com/dcastil/tailwind-merge), so conflicting Tailwind classes resolve cleanly. |
| `style` | `React.CSSProperties` | — | Inline styles for the wrapper. |
| `...props` | `React.HTMLAttributes<HTMLDivElement>` | — | Any other div attribute. |

---

## 🕹️ Controlling an icon from a parent

Pass a `ref` to start and stop the animation yourself, for example when the whole button is hovered rather than just the icon:

```tsx
import { useRef } from 'react';
import { ArchiveX, type AnimatedIconHandle } from 'aliveicon';

export function DeleteButton() {
  const icon = useRef<AnimatedIconHandle>(null);

  return (
    <button
      onMouseEnter={() => icon.current?.startAnimation()}
      onMouseLeave={() => icon.current?.stopAnimation()}
    >
      <ArchiveX ref={icon} size={18} /> Delete
    </button>
  );
}
```

| Method | What it does |
| ------ | ------------ |
| `startAnimation()` | Plays the animation once, then returns to rest. |
| `stopAnimation()` | Stops any running animation and returns to rest. |

While a `ref` is attached the icon ignores its own hover, so the parent is in charge. `animateOnClick` and `autoAnimateOnLoad` still work.

---

## 🎨 Styling & color

Icons are drawn with `stroke="currentColor"`, so they take the **text color** of their container:

```tsx
<Activity color="#e11d48" />

<Activity style={{ color: '#e11d48' }} />

<div style={{ color: 'tomato' }}>
  <Activity />
</div>

<Activity className="text-emerald-500" />
```

The wrapper is `inline-block`, with or without Tailwind. A Tailwind display class in `className` (`hidden`, `flex`, `md:hidden`, …) takes over; for anything else, set `style={{ display: … }}`.

---

## 🔁 Coming from lucide-react

Icon names are the same, including Lucide's older names, and `size`, `color` and `strokeWidth` work the same way. Two things differ:

- Each icon is wrapped in a `<div>`. `className`, `style` and other attributes go to that wrapper, not to the `<svg>`, and an icon can't sit directly inside a `<p>`.
- `absoluteStrokeWidth` is not supported.

---

## ♿ Accessibility

The SVG inside each icon has `aria-hidden="true"`, so screen readers skip decorative icons. When an icon carries meaning on its own, label the wrapper:

```tsx
<Bell role="img" aria-label="Notifications" />
```

Icons respect `prefers-reduced-motion`: when it is on, they stay still. Turning the setting on or off applies straight away, without a reload.

On touch screens a tap plays the animation once, including with `loopOnHover`.

---

## ⚠️ Known limitations

These would be breaking changes, so they are planned for 2.0.0:

- The wrapper is a `<div>`, so an icon inside a `<p>` (even through a `<span>`) is invalid HTML and React warns about it. Keep icons out of paragraphs, for example by using a `<div>` for that line of text.
- A `ref` gives you `startAnimation` / `stopAnimation`, not the DOM element, and attaching one turns off the icon's own hover.

---

## 📚 Available icons

`aliveicon` ships **2158 icons**, and more are being added. Import any icon by its PascalCase name:

```tsx
import { CircleCheck, ChartLine, Wifi } from 'aliveicon';
```

| Group | Count | Examples |
| ----- | ----- | -------- |
| **A** | 127 | `Activity`, `Airplay`, `AlarmClock`, `Anchor`, `Anvil`, `ArrowRight`, `ArrowUpRight`, `Atom`, `Award` |
| **B** | 170 | `Battery`, `Bell`, `Bluetooth`, `Book`, `Bot`, `Brain`, `Broom`, `Bug`, `Building` |
| **C** | 343 | `Calendar`, `Camera`, `Car`, `ChartLine`, `Check`, `Circle`, `Clock`, `Cloud`, `Cog`, `Copy` |
| **D** | 65 | `Database`, `Dice1`, `Diamond`, `Disc`, `DoorOpen`, `Download`, `Droplet`, `Dumbbell` |
| **E** | 33 | `Earth`, `Egg`, `Eject`, `Ellipsis`, `Eraser`, `Euro`, `Expand`, `Eye` |
| **F** | 140 | `Factory`, `Fan`, `Feather`, `File`, `Film`, `Fish`, `Flag`, `Flame`, `Flower`, `Folder`, `Forklift`, `Funnel` |
| **G** | 74 | `Gamepad`, `Gauge`, `Gem`, `Ghost`, `Gift`, `GitBranch`, `Github`, `Globe`, `Grid3x3`, `Guitar` |
| **H** | 65 | `Hammer`, `Hand`, `Hash`, `Headphones`, `Heart`, `Hourglass`, `House` |
| **I** | 24 | `IceCreamCone`, `IdCard`, `Image`, `Import`, `Inbox`, `Info`, `Instagram`, `Italic` |
| **J** | 3 | `JapaneseYen`, `Joystick` |
| **K** | 9 | `Kanban`, `Kayak`, `Key`, `KeyRound`, `Keyboard`, `KeyboardMusic` |
| **L** | 127 | `Lamp`, `Laptop`, `Layers`, `Leaf`, `Lightbulb`, `Link`, `Linkedin`, `Lock`, `LogIn` |
| **M** | 157 | `Mail`, `Mango`, `Map`, `MapPin`, `Medal`, `Megaphone`, `Mic`, `Monitor`, `Moon`, `Mountain` |
| **N** | 20 | `Navigation`, `Network`, `Newspaper`, `Notebook`, `NotebookDot`, `Nut` |
| **O** | 11 | `Octagon`, `Omega`, `Opacity`, `Option`, `Orbit`, `Origami` |
| **P** | 118 | `Package`, `Paintbrush`, `Palette`, `PanelLeft`, `Paperclip`, `Pause`, `PawPrint`, `Pen`, `Phone`, `Plane`, `Play`, `Plus`, `Power`, `Printer`, `Puzzle` |
| **Q** | 4 | `Quote`, `QrCode`, `QuestionMark` |
| **R** | 79 | `Rabbit`, `Radar`, `Radio`, `Receipt`, `RefreshCw`, `Rocket`, `RotateCcw` |
| **S** | 327 | `Save`, `Search`, `Send`, `Settings`, `Share`, `Shield`, `ShoppingCart`, `Sparkles`, `Star`, `Sun` |
| **T** | 116 | `Table`, `Tag`, `Target`, `Telescope`, `Tent`, `Terminal`, `Thermometer`, `ThumbsUp`, `Ticket`, `Timer`, `Trash`, `Trophy`, `Truck`, `Type` |
| **U** | 50 | `Umbrella`, `Undo`, `Unplug`, `Upload`, `User`, `UserGroup`, `Users`, `Utensils` |
| **V** | 27 | `Van`, `Variable`, `Vault`, `Video`, `Virus`, `Volume`, `Vote` |
| **W** | 48 | `Wallet`, `Wand`, `Watch`, `Waves`, `Webcam`, `Whatsapp`, `Whistle`, `Wifi`, `Wind`, `Wrench` |
| **X** | 3 | `X`, `XLineTop`, `XTwitter` |
| **Y** | 1 | `YouTube` |
| **Z** | 17 | `Zap`, `ZodiacAries`, `ZodiacLeo`, `ZodiacTaurus`, `ZoomIn`, `ZoomOut` |

The full list lives in [`src/index.ts`](src/index.ts), and your editor's autocomplete will show every icon as you type.

### Renamed icons

These names were misspelled in earlier versions. The old names still work but are deprecated and will be removed in the next major version.

| Old name | Use instead |
| -------- | ----------- |
| `AccessibilityActivity` | `Accessibility` |
| `AudioWaveForm` | `AudioWaveform` |
| `BadgeIndianRuppee` | `BadgeIndianRupee` |
| `BookMark`, `BookMarkCheck`, `BookMarkMinus` | `Bookmark`, `BookmarkCheck`, `BookmarkMinus` |
| `CCTV` | `Cctv` |
| `QRCode` | `QrCode` |
| `USB` | `Usb` |
| `WebhooksOff` | `WebhookOff` |

### Lucide aliases

Lucide renamed these icons, and `aliveicon` follows the new names. The old names are kept as aliases, the same as in `lucide-react`, so they are not deprecated and will keep working.

| Alias | Name |
| ----- | ---- |
| `BadgeAlert` | `BadgeExclamationPoint` |
| `BatteryWarning` | `BatteryExclamationPoint` |
| `BookAlert` | `BookExclamationPoint` |
| `CircleAlert` | `CircleExclamationPoint` |
| `ClockAlert` | `ClockExclamationPoint` |
| `CloudAlert` | `CloudExclamationPoint` |
| `MailWarning` | `MailExclamationPoint` |
| `MessageCircleWarning` | `MessageCircleExclamationPoint` |
| `MessageSquareWarning` | `MessageSquareExclamationPoint` |
| `OctagonAlert` | `OctagonExclamationPoint` |
| `SearchAlert` | `SearchExclamationPoint` |
| `ShieldAlert` | `ShieldExclamationPoint` |
| `TriangleAlert` | `TriangleExclamationPoint` |

Every other old name that `lucide-react` exports works too, such as `Home`, `Edit`, `Loader2`, `CheckCircle`
and `MoreHorizontal`, so imports copied from `lucide-react` keep their names. The full list is in
[`src/aliases.ts`](src/aliases.ts), and the documentation site shows them with the "Show aliases" setting.

---

## 🎬 How the animation works

Each icon is an inline SVG whose strokes are Framer Motion elements (`motion.path`, `motion.circle`, …) with two variants: a resting state and an `animate` state. A shared hook, `useAnimatedIcon`, decides *when* to play: on hover, click, mount, in a loop, or when a parent calls the `ref` methods. It plays the `animate` variant and then settles back to rest.

---

## 🤝 Contributing

```bash
npm install
npm run check   # index up to date, icon lint, formatting, type-check
npm run build
npm test        # renders every icon from the built package
```

New icons go in `src/icons/<first letter>/<IconName>.tsx` and use `useAnimatedIcon` from `src/lib`. Run `npm run generate` afterwards to add them to `src/index.ts`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full guide, and please follow the [Code of Conduct](CODE_OF_CONDUCT.md). Security issues go through [SECURITY.md](SECURITY.md).

---

## 🙏 Credits

Icon shapes are based on [Lucide](https://lucide.dev) (ISC). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## 📄 License

[MIT](LICENSE) © Hemang Baldha
