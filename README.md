# Family toddy shop website (Next.js)

Pages: Home, Food menu, Our story, Find us (location), and an owner page at /admin.

## Run it on your computer
Needs Node.js 20.9 or newer.

    npm install
    cp .env.example .env.local      (Windows: copy .env.example .env.local)
    npm run dev

Open http://localhost:3000. Set your own ADMIN_PASSWORD in .env.local.
There is no database to install. A local Postgres (PGlite) saves data in the `data` folder.
Delete that folder to start again with the sample content.

## First thing to do: set the location
The pin starts at a sample point in Kottayam district, so the map and directions stay hidden until you save yours.

1. Go to /admin and log in.
2. Either stand at the shop and press "Use my current location", paste a Google Maps link, or click the map.
3. Press "Save location".

"Use my current location" and "How far am I?" work only on localhost or an https address.
Opening your computer's IP address on a phone will not work for these two. Test them after hosting.

## Content to collect from the family
- [ ] Exact shop name, in English and Malayalam
- [ ] Address, landmark, nearest bus stop, parking
- [ ] Phone and WhatsApp number
- [ ] Opening and closing time, weekly holiday
- [ ] Who started the shop, which year, who runs it now
- [ ] Dishes and today's prices
- [ ] Your own photos (food, seating, view), with permission from anyone in them

Most of this is editable in /admin. The three "Good to know" cards (including family seating)
are in app/page.js: change anything that is not true for your shop.

## Check this before going public
Section 55H of the Kerala Abkari Act penalises advertisements that solicit the use of liquor or offer it for sale.
That is why the site has no toddy description, price, photo or ordering. Please keep it that way.
Even the words "toddy shop" in a public website are worth confirming with the local Excise office
or a lawyer before launch. This is not legal advice.

## Going online
Supabase hosts the database, not a Next.js app. Host the app on Vercel (or any Node host).

1. Create a Supabase project.
2. Open Connect and copy the "Transaction pooler" connection string.
3. On your host, set DATABASE_URL (that string) and ADMIN_PASSWORD (long and unique).
   On hosts other than Vercel that use https, also set COOKIE_SECURE=true.
4. Deploy. Tables and sample content are created on the first visit.

Local data is not copied across: enter your details again in the live /admin.

The map uses OpenStreetMap's free tiles, which suit a small site. "Get directions" opens Google Maps.

## Tests
    npm test
