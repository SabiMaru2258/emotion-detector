# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Download Models

The face-api.js models are required for emotion detection. Run:

```bash
npm run download-models
```

This will download all required models to `public/models/`.

**Alternative:** If the script doesn't work, manually download models from:
https://github.com/justadudewhohacks/face-api.js-models/tree/master/weights

Place them in `public/models/` directory.

## Step 3: Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set:
- `DATABASE_URL` (defaults to SQLite: `file:./dev.db`)
- `NEXTAUTH_SECRET` (generate a random string)

## Step 4: Initialize Database

```bash
npm run db:generate
npm run db:push
```

## Step 5: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Troubleshooting

### Models not loading
- Check browser console for errors
- Verify models are in `public/models/`
- Ensure models are not corrupted

### Camera not working
- Grant camera permissions in browser
- Use HTTPS (required for getUserMedia)
- Try different browser

### Database errors
- Run `npm run db:generate` again
- Check `DATABASE_URL` in `.env`
- Delete `dev.db` and run `npm run db:push` again

## One-Command Setup

For a fresh setup, you can run:

```bash
npm run setup
```

This will:
1. Install dependencies
2. Download models
3. Generate Prisma client
4. Push database schema

Then just run `npm run dev` to start!

