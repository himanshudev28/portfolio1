<div align="center">

# Himanshu Singh — Portfolio v1

**Interactive personal developer portfolio featuring a procedural 3D robot, Framer Motion reveals, and a coral-rose on charcoal design system.**

[![Live Site](https://img.shields.io/badge/Live_Demo-himanshudev1.vercel.app-F43F5E?style=for-the-badge&logo=vercel&logoColor=white)](https://himanshudev1.vercel.app/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Live Demo](https://himanshudev1.vercel.app/) · [Features](#features) · [Flow](#site-flow) · [Tech Stack](#tech-stack) · [Run Locally](#getting-started)

<br>

<img src="docs/banner.jpg" width="840" alt="Portfolio v1 — React, Three.js, Framer Motion">

</div>

---

## Site Flow

```mermaid
flowchart LR
    H["Hero (3D Robot)"] --> T["Tech Strip"]
    T --> P["Featured Projects"]
    P --> E["Experience"]
    E --> A["About & Skills"]
    A --> C["Achievements & Contact"]
```

## Features

- **Procedural 3D robot** built purely from Three.js primitives — zero external model downloads
- **Mouse-tracked rotation** on head & body with smooth spring lerp
- **Coral-rose palette (`#F43F5E`)** on pure charcoal, paired with Syne, Inter, and JetBrains Mono
- **Scroll-triggered reveals** via Framer Motion `whileInView`
- **Seamless tech marquee**, responsive down to `375px`, with code-split `React.lazy` 3D canvas

## Featured Projects

| Project | Description | Link |
| :--- | :--- | :--- |
| **SeatSync** | Full-stack event ticketing with live seat selection & admin dashboard | [Live](https://seat-sync-five.vercel.app/) |
| **ChapterWave** | AI-powered eBook writing platform with drag-and-drop chapter management | [Repo](https://github.com/himanshudev28/chapterwave) |
| **Fried & Crispy** | Responsive restaurant storefront, cart, tracking & POS | [Live](https://friedandcrispy.vercel.app/) |

## Getting Started

```bash
git clone https://github.com/himanshudev28/portfolio1.git
cd portfolio1
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
```

<details>
<summary><b>Tech stack breakdown</b></summary>

| Layer | Tools |
| :--- | :--- |
| **Framework** | React 18 · TypeScript · Vite 5 |
| **3D Scene** | React Three Fiber · `@react-three/drei` · Three.js |
| **Animation** | Framer Motion |
| **Styling** | Tailwind CSS v3.4 |
| **Typography** | Syne · Inter · JetBrains Mono |

</details>

---

<div align="center">

Built by **[Himanshu Singh](https://github.com/himanshudev28)** · [Live Portfolio](https://himanshudev1.vercel.app/)

</div>
