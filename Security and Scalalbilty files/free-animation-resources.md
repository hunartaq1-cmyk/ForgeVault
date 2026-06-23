# Free Animation Resources for Web Developers
> Sources: LogRocket, CareerFoundry, LottieFiles, Animista, CSSAuthor, Creattie, Moonb, cssscript.com, Flaticon, Getloaf, Loading.io, Icons8
> Last updated: Session 1 (extended run)

---

## Lottie Animations

Lottie is a JSON-based animation format created by Airbnb. Animations are designed in Adobe After Effects and exported as lightweight JSON files. They scale perfectly at any resolution, are interactive, and are tiny compared to GIFs or videos.

### LottieFiles
**URL:** https://lottiefiles.com  
**Free tier:** Yes — 800,000+ animations, free account required  
**Formats:** JSON, dotLottie, GIF, MP4  
**License:** Lottie Simple License — free for commercial use  
**Best for:** Loading spinners, success/error states, onboarding animations, hero illustrations  
**How to use:** Download JSON → use `@lottiefiles/lottie-player` web component or `lottie-web` npm package

```html
<!-- Quick embed -->
<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<lottie-player src="https://assets.lottiefiles.com/packages/lf20_success.json"
  background="transparent" speed="1" style="width:300px;height:300px" autoplay>
</lottie-player>
```

---

### Creattie
**URL:** https://creattie.com  
**Free tier:** Yes — limited free downloads, premium plans available  
**Formats:** JSON, GIF, MP4  
**License:** Check per asset  
**Best for:** Premium-quality animations, UI micro-interactions  

---

### Motionelements (Lottie section)
**URL:** https://www.motionelements.com/lottie  
**Free tier:** Yes — free assets available, premium also available  
**Formats:** Lottie JSON  
**Best for:** Professional motion graphics, mixed free/paid catalog  

---

### Flicker.design
**URL:** https://www.flicker.design  
**Free tier:** Yes — dedicated freebies section  
**License:** Explicitly commercial-use licensed on free assets  
**Best for:** High-quality boutique animations, curated selection  

---

## CSS Animation Libraries

### Animate.css
**URL:** https://animate.style  
**Free tier:** Fully free, open source (MIT)  
**What it is:** 80+ pre-built CSS animations via class names — fade, bounce, slide, flip, zoom, shake  
**Bundle size:** ~80KB (use the CDN or import only what you need)  
**Best for:** Adding animations with a single class — no JavaScript needed  

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css">
<div class="animate__animated animate__fadeInUp">Hello</div>
```

---

### Animista
**URL:** https://animista.net  
**Free tier:** Fully free  
**What it is:** Online CSS animation playground — configure and download only the animations you need  
**Best for:** Custom-tuned CSS animations — pick duration, easing, direction, and copy the generated CSS  
**No library install needed** — generates pure CSS keyframes you paste into your stylesheet  

---

### {css}animation
**URL:** https://cssanimation.io  
**Free tier:** Fully free  
**What it is:** 500+ smooth, high-performance CSS animations  
**Best for:** Comprehensive animation coverage without JavaScript  

---

### Magic CSS Animations
**URL:** https://www.minimamente.com/project/magic  
**Free tier:** Fully free (MIT)  
**What it is:** Special-effect animations — magic, puffIn, swap, vanishIn  
**Best for:** Dramatic entrance/exit effects, modals, notifications  

---

### Hover.css
**URL:** https://ianlunn.github.io/Hover  
**Free tier:** Fully free (MIT)  
**What it is:** 100+ CSS hover effects for buttons, links, images  
**Best for:** Button hover effects, link animations, image overlays  

---

## JavaScript Animation Libraries

### GSAP (GreenSock Animation Platform)
**URL:** https://gsap.com  
**Free tier:** Core library is free. Plugins (ScrollTrigger, Draggable, MorphSVG) free for non-commercial; premium for commercial use  
**What it is:** The industry standard for complex JavaScript animations — timelines, SVG, scroll-driven, Three.js  
**Best for:** Complex, sequential animations; scroll-triggered effects; SVG morphing; canvas animations  
**Frameworks:** Vanilla JS, React, Vue, Angular — works everywhere  

```bash
npm install gsap
```
```js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
gsap.from(".hero", { opacity: 0, y: 60, duration: 1, scrollTrigger: ".hero" });
```

---

### Framer Motion
**URL:** https://motion.dev (formerly framer.com/motion)  
**Free tier:** Fully free, open source (MIT)  
**What it is:** Declarative animation library for React — layout animations, gestures, variants, exit animations  
**Best for:** React apps — page transitions, list animations, drag interactions, hover/tap effects  
**Limitation:** React-only (not Vue, Angular, or vanilla JS)  

```bash
npm install framer-motion
```
```jsx
import { motion } from "framer-motion";
<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
  Hello
</motion.div>
```

---

### AOS (Animate On Scroll)
**URL:** https://michalsnik.github.io/aos  
**Free tier:** Fully free, open source (MIT)  
**What it is:** Scroll-triggered animations via data attributes — no JavaScript animation knowledge required  
**Best for:** Landing pages, marketing sites — elements animate as they scroll into view  

```html
<link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet">
<script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>
<div data-aos="fade-up" data-aos-duration="1000">Animates on scroll</div>
<script>AOS.init();</script>
```

---

### Auto-Animate
**URL:** https://auto-animate.formkit.com  
**Free tier:** Fully free, open source (MIT)  
**What it is:** One-line drop-in that automatically animates list additions, removals, and reorders  
**Best for:** Animated lists, todo apps, kanban boards — zero configuration  

```js
import autoAnimate from "@formkit/auto-animate";
autoAnimate(document.querySelector("#list"));
```

---

### Motion One
**URL:** https://motion.dev  
**Free tier:** Fully free (MIT)  
**What it is:** Lightweight (3.8KB) WAAPI-based animation library — fastest JavaScript animation lib  
**Best for:** Performance-critical apps needing smooth animations without large bundles  

---

## SVG Illustrations

### unDraw
**URL:** https://undraw.co/illustrations  
**Free tier:** Fully free — MIT license, no attribution required  
**Format:** SVG, PNG  
**What it is:** Open-source SVG illustrations with a color picker — change the primary color to match your brand  
**Best for:** Product pages, empty states, onboarding screens, error pages  

---

### Storyset by Freepik
**URL:** https://storyset.com  
**Free tier:** Yes — free with attribution  
**Format:** SVG, PNG, Animated SVG  
**What it is:** Customizable illustrated scenes with animation support  
**Best for:** Feature sections, hero illustrations, onboarding flows  

---

### Humaaans
**URL:** https://www.humaaans.com  
**Free tier:** Free for personal and commercial use  
**Format:** SVG  
**What it is:** Mix-and-match people illustrations — customize hair, clothes, body positions  
**Best for:** Team pages, feature illustrations, human-centric product pages  

---

### Manypixels Illustration Gallery
**URL:** https://www.manypixels.co/gallery  
**Free tier:** Fully free — royalty-free, no attribution  
**Format:** SVG, PNG  
**Best for:** SaaS and tech product illustrations  

---

### Open Peeps
**URL:** https://openpeeps.com  
**Free tier:** Fully free — CC0 (public domain)  
**Format:** SVG  
**What it is:** Hand-drawn character illustration library — mix and match poses, outfits, accessories  
**Best for:** Quirky, personal brand illustrations  

---

### Illustrations.co
**URL:** https://illustrations.co  
**Free tier:** Fully free  
**Format:** SVG  
**Best for:** Clean, minimal tech illustrations  

---

### SVGRepo
**URL:** https://www.svgrepo.com  
**Free tier:** Fully free — 300,000+ SVGs, mostly CC0  
**Format:** SVG  
**Best for:** Icons, logos, illustrations — massive variety  
**Note:** Verify individual asset licenses — most are CC0 but some have attribution requirements  

---

## Icon Libraries (Including Animated Icons)

### Flaticon Animated Icons
**URL:** https://www.flaticon.com/animated-icons  
**Free tier:** Yes — with attribution  
**Format:** JSON (Lottie), GIF, SVG, After Effects  
**Count:** 57,000+ animated icons  
**Best for:** Interactive UI icons, button icons, feature icons  

---

### Lordicon
**URL:** https://lordicon.com  
**Free tier:** Yes — 500+ free animated icons  
**Format:** JSON (Lottie), GIF, MP4  
**Best for:** High-quality animated icons for CTAs, features, navigation  

---

### Heroicons
**URL:** https://heroicons.com  
**Free tier:** Fully free (MIT) — by Tailwind CSS creators  
**Format:** SVG, React/Vue components  
**Count:** 292 icons  
**Best for:** Tailwind CSS projects, clean modern UI  

---

### Lucide Icons
**URL:** https://lucide.dev  
**Free tier:** Fully free (MIT) — fork of Feather Icons  
**Format:** SVG, React, Vue, Angular, Svelte components  
**Count:** 1,400+ icons  
**Best for:** Consistent, minimal icon sets — works with shadcn/ui by default  

---

### Phosphor Icons
**URL:** https://phosphoricons.com  
**Free tier:** Fully free (MIT)  
**Format:** SVG, React, Vue components  
**Count:** 9,000+ icons in 6 weights  
**Best for:** Rich, expressive icon sets with weight variants  

---

### Loading.io
**URL:** https://loading.io  
**Free tier:** Yes — basic animations free, premium for advanced  
**Format:** GIF, SVG, APNG, Lottie, MP4, WebM  
**What it is:** Customizable loading spinners and animated icons with 100+ animation styles  
**Best for:** Loading states, spinners, progress indicators  

---

## 3D & WebGL Animation Resources

### Spline
**URL:** https://spline.design  
**Free tier:** Yes — free plan with watermark; paid plan removes watermark  
**What it is:** Browser-based 3D design tool. Export as embed code for website backgrounds, interactive 3D elements  
**Best for:** Hero section 3D backgrounds, interactive product demos  

---

### Three.js Examples
**URL:** https://threejs.org/examples  
**Free tier:** Fully free (MIT)  
**What it is:** Library of WebGL/3D examples with source code  
**Best for:** Complex 3D scenes, particle systems, shader effects  

---

### React Three Fiber (R3F) Examples
**URL:** https://docs.pmnd.rs/react-three-fiber  
**Free tier:** Fully free (MIT)  
**What it is:** React renderer for Three.js — write 3D scenes as React components  
**Best for:** 3D product viewers, interactive 3D in React apps  

---
