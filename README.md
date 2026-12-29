<div align="center">

# Himanshu Singh — Portfolio v1

**Interactive personal developer portfolio featuring an interactive 3D dot portrait that breaks into code, scroll-driven motion, and a coral-rose on charcoal design system.**

[![Live Site](https://img.shields.io/badge/Live_Demo-himanshudev1.vercel.app-F43F5E?style=for-the-badge&logo=vercel&logoColor=white)](https://himanshudev1.vercel.app/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![WebGL](https://img.shields.io/badge/WebGL-990000?style=for-the-badge&logo=webgl&logoColor=white)](https://developer.mozilla.org/docs/Web/API/WebGL_API)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Live Demo](https://himanshudev1.vercel.app/) · [Features](#features) · [Flow](#site-flow) · [Tech Stack](#tech-stack) · [Run Locally](#getting-started)

<br>

<img src="public/og.jpg" width="840" alt="Himanshu Singh portfolio: hero with a portrait made of dots">

</div>

---

## Site Flow

```mermaid
flowchart LR
    H["Hero (Dot Portrait)"] --> T["Tech Strip"]
    T --> P["Featured Projects"]
    P --> E["Experience"]
    E --> A["About & Skills"]
    A --> C["Achievements & Contact"]
```

## Features

- **3D dot portrait** in raw WebGL: 6,500 dots placed from a photo and its depth map, in a 45 KB file
- **Reacts to cursor and touch**: dots scatter, turn into code characters, and spring back into the face
- **Coral-rose palette (`#F43F5E`)** on pure charcoal, paired with Syne, Inter, and JetBrains Mono
- **Scroll-driven motion**: the portrait dissolves into code, headings build word by word, the tech strip follows scroll speed
- **Dark and light themes**, responsive layout, and full `prefers-reduced-motion` support

## Featured Projects

| Project | Description | Link |
| :--- | :--- | :--- |
| **SeatSync** | Full-stack event ticketing with live seat selection & admin dashboard | [Live](https://seat-sync-five.vercel.app/) |
| **ChapterWave** | AI-powered eBook writing platform with drag-and-drop chapter management | [Repo](https://github.com/himanshudev28/chapterwave) |
| **Fried & Crispy** | Responsive restaurant storefront, cart, tracking & POS | [Live](https://friedandcrispy.vercel.app/) |

Also built, with AI coding tools: [DroidDock](https://github.com/himanshudev28/MacDroid), [Kharcha](https://github.com/himanshudev28/kharcha) and [FastDrop](https://github.com/himanshudev28/FastDrop).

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
| **3D Portrait** | Raw WebGL points with a CPU spring simulation |
| **Animation** | Framer Motion |
| **Styling** | Tailwind CSS v3.4 |
| **Typography** | Syne · Inter · JetBrains Mono |

</details>

---

<div align="center">

Built by **[Himanshu Singh](https://github.com/himanshudev28)** · [Live Portfolio](https://himanshudev1.vercel.app/)

</div>
