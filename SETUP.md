# HouseTrack Setup Guide

HouseTrack is a full-stack PWA for tracking items stored around your home. Follow these steps to get it running.

## Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works great)
- A modern web browser

## Setup Steps

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up or log in
2. Create a new project
3. Choose a region close to you
4. Wait for your project to be ready
5. Note your project URL and anon key (you'll need these in step 4)

### 2. Run Database Schema

1. Go to your Supabase dashboard
2. Navigate to the SQL Editor
3. Create a new query and paste the contents of `supabase/schema.sql`
4. Click "Run" to execute

This will create all necessary tables with proper relationships and RLS policies.

### 3. Create Storage Bucket

1. In your Supabase dashboard, go to Storage
2. Create a new bucket named `item-images`
3. Make it public
4. Click the bucket and update CORS policy if needed:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "POST", "PUT", "DELETE"],
       "AllowedOrigins": ["*"],
       "ExposeHeaders": [""],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

### 4. Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`
2. Fill in your Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL (from Settings > API)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your anon key (from Settings > API)
   - `NEXT_PUBLIC_APP_URL`: http://localhost:3000 for local development

### 5. Install Dependencies

```bash
npm install
```

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 7. Create Your Account

1. Click "Sign up"
2. Enter your email and password
3. Verify your email address (check your inbox)
4. Log in with your account

You're all set! Start creating your home inventory.

## Features

- **Floors & Rooms**: Organize your home by floor and room
- **Locations**: Add shelves, boxes, and drawers within rooms
- **Items**: Track items with quantity, description, images, and QR codes
- **Search**: Quickly find items by name
- **Mobile Ready**: Works great on phones and tablets
- **Offline Support**: Basic offline caching for app shell
- **NFC/QR**: Support for NFC tags and QR codes for item identification

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy!

### Enable RLS in Supabase (Important for Security)

Make sure Row Level Security is enabled on all tables. This is included in the schema.sql file, but verify in your Supabase dashboard:

1. Go to Authentication > Policies
2. Ensure policies are enabled for all tables (floors, rooms, locations, items)

## Troubleshooting

### Issue: "Unauthorized" when creating items
- Verify you're logged in
- Check environment variables are correct
- Ensure RLS policies are enabled in Supabase

### Issue: Images not uploading
- Check the `item-images` bucket exists and is public
- Verify CORS is configured
- Check bucket name in API route matches your bucket name

### Issue: Can't log in
- Check email verification - look in your email spam folder
- Verify Supabase project is active
- Check anon key is correct in .env.local

### Issue: App is slow
- First load with new query client can be slow - this is normal
- Check your Supabase API isn't rate limited

## Database Structure

```
floors (level, name)
  ├── rooms (name, description)
  │    ├── locations (name, type: shelf|box|drawer)
  │    │    └── items (nested in locations)
  │    └── items (direct items in room)
```

## File Structure

```
housetrack/
├── src/
│   ├── app/
│   │   ├── (app)/          # Protected routes
│   │   ├── (auth)/         # Auth pages
│   │   └── api/            # API routes
│   ├── components/         # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities and configurations
│   └── types/              # TypeScript types
├── public/                 # Static files & PWA manifest
├── supabase/               # Database schema
└── SETUP.md               # This file
```

## Support

For issues or feature requests, create an issue in your repository or consult the Next.js and Supabase documentation.

Happy tracking!
