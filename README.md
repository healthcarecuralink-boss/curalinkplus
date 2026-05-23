# CuralinkPlus — Agency Operations Platform
### Hyderabad Home Healthcare · Free for agencies

---

## What this does
- Agency registers and logs in
- Adds their nurses with phone, area, services, equipment
- Each nurse gets a unique location-sharing link
- Nurse opens link on phone → taps "Share Location" → appears on agency map live
- Agency sees all nurses on map, who's available, who's on a job
- ETA calculator — find closest nurse to any patient address
- Assign jobs, mark complete, track history

---

## Deploy (same steps as Curalink)

### Step 1 — Run schema in Neon SQL Editor
Paste contents of `backend/schema.sql` into Neon SQL editor and Run.

### Step 2 — Deploy backend on Vercel
- Import `curalinkplus` repo → Root Directory: `backend`
- Environment variables:
  - `DATABASE_URL` = your Neon connection string
  - `JWT_SECRET` = curalinkplus_secret_2025
  - `NODE_ENV` = production
  - `TWILIO_SID` = your Twilio SID
  - `TWILIO_TOKEN` = your Twilio token

### Step 3 — Deploy frontend on Vercel
- Import same repo → Root Directory: `frontend`
- Environment variables:
  - `VITE_API_URL` = https://your-backend.vercel.app/api
  - `VITE_FRONTEND_URL` = https://your-frontend.vercel.app

---

## How nurses share location
1. Agency adds nurse → gets a unique link
2. Agency sends link to nurse on WhatsApp
3. Nurse opens link in Safari on their iPhone
4. Taps "Start Sharing Location"
5. Their dot appears on agency map instantly
6. Updates every 30 seconds automatically

No app download needed. Works on any phone with a browser.

---

## Hyderabad areas supported
500001 Abids, 500003 Secunderabad, 500004 Begumpet,
500007 Ameerpet, 500016 Somajiguda, 500018 Jubilee Hills,
500033 Banjara Hills, 500034 Panjagutta, 500038 Madhapur,
500049 Gachibowli, 500050 Kondapur, 500072 Kukatpally,
500081 KPHB, 500082 Miyapur, 500084 Manikonda and more.
