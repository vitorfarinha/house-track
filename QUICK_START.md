# HouseTrack - Quick Start Guide

## 5-Minute Setup

### Prerequisites
- Node.js 18+ installed
- A Supabase account (free at supabase.com)

### Step 1: Clone/Access the Project
```bash
cd /sessions/lucid-sharp-babbage/tmp/housetrack
```

### Step 2: Create Supabase Project
1. Go to https://supabase.com
2. Create a new project
3. Note the URL and anon key from Settings > API

### Step 3: Setup Database
1. In Supabase dashboard, go to SQL Editor
2. Create new query and paste contents of `supabase/schema.sql`
3. Click Run

### Step 4: Create Storage Bucket
1. Go to Storage > New Bucket
2. Name it `item-images`
3. Make it public

### Step 5: Configure Environment
```bash
cp .env.local.example .env.local
# Edit .env.local and add:
# NEXT_PUBLIC_SUPABASE_URL=your_url_here
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key_here
```

### Step 6: Run Locally
```bash
npm run dev
# Open http://localhost:3000
```

### Step 7: Create Account & Start Using
1. Click "Sign up"
2. Enter email and password
3. Verify email
4. Start tracking items!

## Common Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Key Features

- **Dashboard**: View stats and rooms at a glance
- **Floors & Rooms**: Organize your home structure
- **Locations**: Add shelves, boxes, drawers
- **Items**: Track items with images, descriptions, QR codes
- **Search**: Find items quickly
- **Mobile**: Full mobile app support with PWA

## File Structure Quick Reference

```
housetrack/
├── src/components/          # Reusable components
├── src/app/                 # Pages and API routes
├── src/lib/                 # Utilities and config
├── public/                  # Static assets
├── supabase/                # Database schema
├── .env.local               # Environment (create from example)
├── SETUP.md                 # Detailed setup guide
└── QUICK_START.md          # This file
```

## Troubleshooting

### "Can't create items"
- Check you're logged in
- Verify Supabase credentials in .env.local
- Check RLS policies are enabled

### "Images not uploading"
- Verify `item-images` bucket exists and is public
- Check bucket name in src/app/api/upload/route.ts

### "Can't log in"
- Check email verification (spam folder)
- Verify auth is enabled in Supabase

## Deployment

### To Vercel
```bash
git push origin main
# In Vercel dashboard:
# 1. Import your repo
# 2. Add env vars (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)
# 3. Deploy!
```

## Database Structure

```
Users
 └── Floors
      └── Rooms
           ├── Locations (Shelf/Box/Drawer)
           │   └── Items
           └── Items (direct)
```

## Support

For more details, see SETUP.md for comprehensive documentation.

Enjoy tracking your home inventory!
