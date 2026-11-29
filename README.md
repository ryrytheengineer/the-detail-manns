# The Detail Manns

Rebuilt website for The Detail Manns (Josh Manns, automotive detailing).
Next.js App Router, TypeScript, Tailwind CSS v4, Motion.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:4310. The port is set in the `dev` and `start` scripts in `package.json`, so it does not collide with other projects on 3000. For a one-off different port: `npm run dev -- -p 5000`. Pages: `/`, `/services`, `/contact`.

## Where things live

| What | File |
| --- | --- |
| Business facts, contact details, rating snapshot, nav | `src/config/site.ts` |
| Services, published rates, quote-form options | `src/data/services.ts` |
| Photo slots (file, alt text, crop position) | `src/data/photos.ts` |
| Credentials, gallery order, reviews, before/after pairs | `src/data/content.ts` |
| Quote form transport (demo today) | `src/lib/inquiry.ts` |
| Colour, type and motion tokens | `src/app/globals.css` |

Fields in `site.ts` marked `verified: false` (phone, service area, hours) are
hidden on the site until someone confirms the value and sets `verified: true`.

## Photography

Every photo is a real image from the current thedetailmanns.com. None is stock.

By default they load from the current site's image CDN, so the old site must
stay up. To make this project self-contained:

```bash
npm run images:pull                           # saves originals to public/images
echo "NEXT_PUBLIC_LOCAL_IMAGES=1" >> .env.local
npm run dev
```

To replace a photo, add the new file to `public/images` and change `file` and
`alt` for that slot in `src/data/photos.ts`. If a file is missing, the slot
shows a labelled grey panel naming the slot and file.

**Before / after:** drop pairs into `public/images/before-after` named `<name>-before.jpg` and `<name>-after.jpg`. They appear on the homepage automatically, as two photographs side by side (see `src/lib/beforeAfter.ts`).

## Video

**Walkarounds.** The work section and the services list use Josh's own
walkaround clips (`public/video`, listed in `src/data/clips.ts`). Originals
are 4K HEVC phone clips; each was transcoded for the web with:

```bash
ffmpeg -i IMG_1234.MOV -an -vf "scale=720:-2,fps=30" -c:v libx264 -crf 26 \
  -pix_fmt yuv420p -movflags +faststart public/video/img_1234.mp4
ffmpeg -ss 1.5 -i IMG_1234.MOV -frames:v 1 -vf "scale=900:-2" public/video/img_1234.jpg
```

**Press and drag.** The four clips in `featured` (`src/data/clips.ts`) can be
stepped through by hand on the homepage. Each needs a second copy in
`public/video/scrub` with the same file name, encoded with a key frame every
few frames so the browser can jump to any moment quickly:

```bash
ffmpeg -i public/video/img_1234.mp4 -an -vf "scale=576:-2" -c:v libx264 -crf 24 -g 4 \
  -keyint_min 4 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart public/video/scrub/img_1234.mp4
```

**Opening reel.** The top of the homepage cuts between two pictures
(`src/components/HeroReel.tsx`): the van on the road (`van-road.mp4`, with
`van-road-sm.mp4` for phones and `van-road.jpg` as its still), then the
photograph of Josh at work (photo slot `hero`). The van film is **not real
footage**: it is an AI render made from the two real photos of the wrapped
van. Replace the three `van-road` files if real footage of the van becomes
available.

Clips play only while on screen and do not autoplay for visitors with
reduced motion turned on.

## Booking calendar

The booking form shows a month calendar. A day can be requested when it is a
working day (`site.booking.workdays`), inside the booking window, not in
`site.booking.closedDates`, and has nothing on Josh's calendar.

To connect the calendar, copy `.env.example` to `.env.local`, paste the
calendar's private iCal address as `CALENDAR_ICS_URL` and restart the dev
server. Where to find that address is noted in `.env.example`. The address
never reaches the browser: `/api/availability` returns dates only.

Rule: one vehicle per day. Any event on a day blocks it, including repeating
events. Events marked "free" in the calendar are ignored. The feed is re-read
at most every five minutes, and Google can take a few hours to update its own
feed after an event is added.

Limits to know: picking a day sends a request, it does not write to the
calendar. Josh adds the job to his calendar when he confirms, and the day
closes on the site after that.

## Policies

The clean-out fee and the travel charge beyond 20 miles are worded in
`src/components/Policies.tsx` from the values in `site.policies`. Set the
amounts and the place the radius is measured from there.

## Quote form

The form validates, keeps progress in the browser (localStorage) and, on
submit, states plainly that nothing was sent, then offers a real `mailto:`
hand-off. To go live, implement `submitInquiry` in `src/lib/inquiry.ts` and
return `{ delivered: true }`. The sent state is already built. Photo uploads
collect files in the browser only and need a backend to be delivered.

## Before launch

See the TODOs in `src/config/site.ts`, plus: full review text, a favicon from
the original logo artwork, privacy policy and terms pages, and a decision on
online booking.
