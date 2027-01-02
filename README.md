# 🌊 Fluid Portfolio

A premium, highly interactive portfolio designed to showcase creative development work with a focus on aesthetics, smooth interactions, and a macOS-inspired user experience.

Live Demo: https://kmt-pa1.vercel.app/

## Overview

Built by **Pawan Kamat**, a Front End Developer with a keen eye for modern design systems. This portfolio isn't just a list of projects; it's a fluid experience featuring:

- **Interactive macOS Dock**: A custom-built dock with magnification effects and real-time interaction.
- **Immersive Project Deep-dives**: Detailed views for each project including technical storyboards, tech stacks, and color palettes.
- **Seamless Theme Switching**: Fully integrated Dark/Light mode support with smooth transitions.
- **Premium Aesthetics**: Glassmorphism, high-precision typography, and OLED-optimized dark modes.

---

## Tech Stack

- **Framework**: Next.js App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animation**: Framer Motion
- **Icons**: Lucide React

---

## Featured Projects

### 1. Gradii AI

**AI Powered Recruitment Engine**

- Architected a modern front-end system for smart AI voice screening.
- Optimized performance, slashing page load times from 3s to 0.5s.
- [Live Demo](https://gradii.ai)

### 2. Gita GPT

**Spiritual AI Companion**

- 1st Place Winner at SIES GST’s Cognition.
- Fused ancient philosophy with real-time empathetic AI using Hume AI.
- [Live Demo](https://gita-gpt-gold.vercel.app)

### 3. Made by Nothing Series

**LinkedIn & Instagram Redesigns**

- Redesigning popular platforms through the lens of Nothing’s iconic design language (dot-matrix typography, monochrome base, OLED blacks).
- [LinkedIn Redesign](https://made-by-nothing-linkedin.vercel.app/) | [Instagram Redesign](https://made-by-nothing-instagram.vercel.app/)

---

## Author

**Pawan Kamat**

- [Resume](https://drive.google.com/file/d/1g3xoGs944mBZ6kO9BpB6Hoe-VTa5iixL/view?usp=sharing)
- [LinkedIn](https://linkedin.com/in/pawankamat)

---

## Routes

- `/` and `/magazine`: the public site, filled from Supabase
- `/admin`: add, edit, reorder and archive projects and magazine pages (password)
- `/life`: private planner (password)
- `/events`: event websites for agencies, with four demos at `/events/wedding`, `/events/corporate`, `/events/festival` and `/events/celebration`

## Events section

- **Edit first:** `data/events/site.ts` holds the contact email, WhatsApp number and turnaround
- **Words and dates:** the other files in `data/events`
- **Colours and type:** one file per page in `app/events/styles`
- **Motion:** `components/events/shared/motion.tsx` and `smooth-scroll.tsx` (Lenis). Both switch off for visitors who prefer reduced motion
- **Styles stay separate:** the portfolio's `app/globals.css` skips the events folders, and `app/events/events.css` loads only under `/events`. Link between the two with a plain `<a>`, not `<Link>`
- **Logo:** `components/events/shared/logo.tsx` on the site, `app/events/icon.svg` and `apple-icon.png` for the favicon, and ready-made files in `public/events/brand`
- **Photo sources:** `data/events/image-credits.json`

## Database

1. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
2. Set these in `.env.local` and in Vercel:
   - `LIFE_PASSWORD`: the password for `/admin` and `/life`
   - `SUPABASE_URL`: your project URL
   - `SUPABASE_SECRET_KEY`: a secret key (server only, never prefix it with `NEXT_PUBLIC_`)
3. Open `/admin` and choose **Import current content**.

Without a database, the public site shows the starter content in `constants.ts` and `data/magazine.ts`.

## Controlling it from Muse

`/api/mcp` is an MCP server that can edit everything in `/life` and `/admin`: log a day, attach links, songs and photos, manage habits, goals and the wishlist, and add, change, reorder, archive or delete projects and magazine pages.

1. Set `MUSE_API_KEY` in `.env.local` and in Vercel, then redeploy. It must be at least 32 characters; `openssl rand -hex 32` makes one. Change it to cut off access.
2. In Muse, ask for a custom connector to `https://<your domain>/api/mcp` (remote MCP server, streamable HTTP, bearer token). Enter the key only in the secure prompt, never in the chat. Use the domain the site ends up on, since a redirect can drop the key.

The same tools work over plain HTTP, for iPhone Shortcuts or scripts. `GET /api/tools` lists them with their inputs:

```sh
curl -X POST https://<your domain>/api/tools/log_day \
  -H "Authorization: Bearer $MUSE_API_KEY" -H "Content-Type: application/json" \
  -d '{"habits": {"Train": true}, "journal": "Bench 3x8 at 60 kg"}'
```

The journal covers 2027 only. Before then, pass `"test": true` to write to the planner's test mode.

## The 3D room

The public site plays on the monitor of a 3D room (`components/room`). To stay smooth on slow computers, the browser does no lighting at all: a path tracer works it out ahead of time and the result ships as images in `public/room`. A still room draws nothing.

| To change | Edit | Rebuild the room? |
| --- | --- | --- |
| Words shown with each find, book list | `components/room/curios.ts`, `spots.ts` | Only if a book's cover or size changes |
| Camera positions, what can be clicked | `components/room/spots.ts` | No |
| Brightness and colour of day and night | `SKY` and `animate` in `components/room/Room.tsx` | No |
| Furniture, colours, pictures | `components/room/model` | Yes |
| Where lamps and fairy lights are | `scripts/bake-room/bake.py`, `components/room/fairyLights.ts` | Yes |

To rebuild the room:

1. Run `npm run dev` and open `/dev-room`, which downloads `room-source.glb`. The page doesn't exist in production.
2. With Python 3.11, run `pip install bpy==4.5.* pillow` once (about 800 MB).
3. Run `python scripts/bake-room/bake.py room-source.glb public/room`. It uses the graphics card if it can. Add `--size 1024 --samples 64` for a quick draft.
4. Run `node scripts/loader-lights.mjs` (Node 22.18 or newer), which tells the loader which fairy lights are in sight.

The city sounds are edited from two recordings by Sukanta Majumdar, both [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), and so are the edited files `public/room/city-day.mp3` and `city-night.mp3`: [morning in Kolkata](https://archive.org/details/rec_kolkata_chittaranjan_colony.mp3_2021_11_30_00_49_02) and [late night in Pune](https://archive.org/details/rec_mobilemic19_2022_02_23_22_23_16). The credit in the room has to stay visible. The music is generated in `components/room/sound.ts`.

## Local Development

- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Production build: `npm run build`
- Start production server: `npm run start`

## License

This project is open source. Feel free to use the concepts for your own inspiration!
