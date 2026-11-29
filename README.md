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

**Phones.** Three things are handled for iPhones in particular, so keep
them if you add a video:

- Each film sits on top of its still as a separate image (`<file>.jpg`), and
  fades in once it is playing. The video `poster` attribute is not used:
  iPhones fit a poster inside the frame instead of filling it, which leaves
  empty bands beside it.
- A phone in Low Power Mode will not start a video until the page has been
  touched. Films that should be running carry `data-auto`, and
  `src/components/PlayOnTouch.tsx` starts any that are on screen when the
  page is tapped. Until then the walkaround shows "Tap to play".
- Press and drag follows a finger with touch events and only takes hold
  once the finger has moved sideways, so a vertical swipe over the clip
  still scrolls the page. The rail under the clip takes hold at once.
  Both are in `useDrag` in `src/components/Walkaround.tsx`.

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

## Team and exotics

The team section's names and roles are `site.team` in `src/config/site.ts`.
Its photograph and the three in the "Exotics" section are in
`public/images/team` (resized, with camera location data removed). The team
photo is a wide crop with its shadows opened slightly, because both men are
standing in shade; nothing else in it was changed.

## Prices

Every price is in `src/data/services.ts`, copied from the price list Josh
supplied on 29 November 2026: the four services and the full detail by
vehicle size (sedan, SUV, truck), the add-ons, and the three maintenance
plans from his plan sheet. The services page, the
homepage list and the booking form all read from that one file, so a price
is changed in one place.

## Deposit

Booking a day takes a deposit (`site.deposit` in `src/config/site.ts`:
amount, whether it comes off the price, and the notice needed to move or
cancel and keep it). The site shows every price but only ever charges the deposit.

**How it works.** The last step of the booking form sends the booking to
`/api/checkout`, which checks it again, makes sure the day is still open and
asks Stripe for a payment page. The customer pays on Stripe's page (Stripe
Checkout), so no card details touch this site. Stripe then sends them to
`/booking/confirmed`, which asks Stripe whether the deposit was paid and
only then says the day is held. The code is `src/lib/stripe.ts`.

**To switch it on.** Create a Stripe account for the business, then put its
secret key in `.env.local` as `STRIPE_SECRET_KEY` (and in the live site's
environment settings). Use the test key first: with a test key, Stripe's
test card `4242 4242 4242 4242` pays without moving money. Without a key
the form says card payments are not connected and offers email instead.

**What Josh sees.** Each deposit appears in Stripe under Payments with the
booking attached: day, service, vehicle size, listed price, vehicle,
location, name, phone and notes. Turn on "Successful payments" under
Stripe's email notifications to be emailed for each one. The customer's
email is on the payment, and Stripe sends them a receipt.

**Held days.** There is no database: Stripe is the record. A day shows as
taken on the calendar when a deposit for it is paid, or while someone is on
the payment page for it (about half an hour). To free a day, refund the
deposit in Stripe. To move a booking, change `date` (as `YYYY-MM-DD`) in the
payment's metadata in Stripe. Connect the work calendar as well (below), or
the site can take a deposit for a day Josh is already busy.

**Not built.** Photos can no longer be attached in the form (the
confirmation page asks for them by email), and nothing emails Josh from the
site itself: the notification comes from Stripe.

## Policies

The clean-out fee and the travel charge beyond 20 miles are worded in
`src/components/Policies.tsx` from the values in `site.policies`. Set the
amounts and the place the radius is measured from there.

## Booking form

Three short steps: the car (service, vehicle size, which shows the listed
price), the day and place, then contact details and the deposit. It checks
each step, keeps progress in the browser (localStorage) and ends on Stripe's
payment page (see "Deposit"). If the payment page cannot be opened it says
plainly that no payment was taken and offers a real `mailto:` hand-off.

## Before launch

See the TODOs in `src/config/site.ts`, plus: connect Stripe with the live
key and try a real booking, connect the work calendar, full
review text, a favicon from the original logo artwork, and privacy policy
and terms pages.
