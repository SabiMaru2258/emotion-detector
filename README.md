# Emotion Detector - Real-time Facial Emotion Detection

A production-ready web application that uses your webcam to detect facial emotions in real-time. Built with privacy-first principles - all processing happens on your device.

## Features

### Core Features (MVP)
- ✅ Real-time emotion detection using webcam
- ✅ Live FPS display and performance monitoring
- ✅ Controlled inference rate (5-10 FPS, configurable)
- ✅ Multi-face detection (tracks largest face)
- ✅ Modern, clean dashboard UI
- ✅ Session tracking with statistics
- ✅ Export data as JSON or CSV
- ✅ Privacy-first design (no video frames uploaded)

### Additional Features
- ✅ **Modern "Live Studio" UI**: Premium design with glass morphism, emotion-based accents, and professional layout
- ✅ **Flip Camera**: Switch between front and back cameras (mobile) or select from multiple devices (desktop)
- ✅ **Mirror Toggle**: Horizontal flip for selfie view (default ON for front camera, OFF for back)
- ✅ **Privacy Modes**: On-device only, save summaries, save timeline
- ✅ **Emotion Insights Page**: Charts, distribution analysis, mood volatility
- ✅ **Face Quality Feedback**: Detects lighting, distance, and blur issues
- ✅ **Smoothing & Stability**: Temporal smoothing to avoid rapid flicker
- ✅ **Low Power Mode**: Reduces FPS automatically
- ✅ **Settings Panel**: Slide-over panel with camera, performance, and privacy controls
- ✅ **Theme System**: Dark mode (default) and light mode with emotion-based accent colors
- ✅ **PWA Support**: Works offline, models cached
- ✅ **Responsible Use Guardrails**: Clear disclaimers

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript
- **Styling**: TailwindCSS with custom theme system
- **Animations**: Framer Motion
- **ML**: face-api.js for emotion detection
- **Charts**: Recharts
- **Database**: SQLite (dev) / PostgreSQL (production)
- **ORM**: Prisma
- **Deployment**: Vercel-ready

## Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone and install dependencies:**

```bash
npm install
```

2. **Download face-api.js models:**

The models need to be downloaded to `public/models/`. You can either:

**Option A: Use the download script (recommended)**
```bash
node scripts/download-models.js
```

**Option B: Manual download**
Download models from [face-api.js-models](https://github.com/justadudewhohacks/face-api.js-models/tree/master/weights) and place them in `public/models/`:
- `tiny_face_detector_model-weights_manifest.json`
- `tiny_face_detector_model-shard1`
- `face_landmark_68_model-weights_manifest.json`
- `face_landmark_68_model-shard1`
- `face_recognition_model-weights_manifest.json`
- `face_recognition_model-shard1`
- `face_recognition_model-shard2`
- `face_expression_model-weights_manifest.json`
- `face_expression_model-shard1`

3. **Set up environment variables:**

```bash
cp .env.example .env
```

Edit `.env` and set:
- `DATABASE_URL` (defaults to SQLite for dev)
- `NEXTAUTH_SECRET` (generate a random string)

4. **Initialize database:**

```bash
npx prisma generate
npx prisma db push
```

5. **Run development server:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

```env
# Database
DATABASE_URL="file:./dev.db"  # SQLite for dev
# DATABASE_URL="postgresql://user:password@localhost:5432/emotion_detector?schema=public"  # PostgreSQL for production

# NextAuth (optional, for authentication)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

## Deployment

### Vercel (Recommended)

1. **Push your code to GitHub**

2. **Import project in Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your repository

3. **Configure environment variables:**
   - Add `DATABASE_URL` (use PostgreSQL for production)
   - Add `NEXTAUTH_SECRET` (generate a secure random string)
   - Add `NEXTAUTH_URL` (your Vercel deployment URL)

4. **Deploy:**
   - Vercel will automatically build and deploy
   - Models should be committed to the repository or served from a CDN

### Render

1. **Create a new Web Service**

2. **Build settings:**
   - Build Command: `npm run build`
   - Start Command: `npm start`

3. **Environment variables:**
   - Set `DATABASE_URL` (use Render's PostgreSQL)
   - Set `NEXTAUTH_SECRET`
   - Set `NEXTAUTH_URL`

### Database Setup (Production)

For production, use PostgreSQL:

1. **Create PostgreSQL database** (Vercel Postgres, Render, or other provider)

2. **Update `prisma/schema.prisma`:**
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. **Run migrations:**
   ```bash
   npx prisma migrate deploy
   ```

## Project Structure

```
├── app/
│   ├── api/
│   │   └── sessions/        # API routes for session management
│   ├── insights/            # Insights page
│   ├── privacy/             # Privacy policy page
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Dashboard (main page)
│   └── globals.css          # Global styles
├── components/
│   ├── CameraView.tsx        # Webcam component
│   ├── EmotionCard.tsx      # Current emotion display
│   ├── TimelineChart.tsx    # Charts component
│   ├── SessionControls.tsx  # Session controls
│   ├── PrivacyBanner.tsx    # Privacy notice
│   └── LoadingSpinner.tsx  # Loading indicator
├── lib/
│   ├── emotionEngine.ts     # ML model wrapper
│   ├── smoothing.ts         # Temporal smoothing
│   ├── session.ts           # Session tracking
│   ├── types.ts             # TypeScript types
│   └── db.ts                # Prisma client
├── prisma/
│   └── schema.prisma        # Database schema
└── public/
    └── models/              # face-api.js models
```

## API Endpoints

### `GET /api/sessions`
Get all saved sessions (limited to 100 most recent).

### `POST /api/sessions`
Save a session summary.

**Request body:**
```json
{
  "startedAt": "2024-01-01T00:00:00Z",
  "endedAt": "2024-01-01T00:05:00Z",
  "summaryJson": "{...}"
}
```

### `GET /api/sessions/:id`
Get a specific session by ID.

### `DELETE /api/sessions/:id`
Delete a session.

## Privacy & Security

- **No video frames are uploaded** - all processing happens in the browser
- **Session summaries only** - only aggregated data is saved (if user opts in)
- **Privacy modes** - users can choose what data is stored
- **Clear disclaimers** - responsible use warnings included

See [Privacy Policy](/privacy) for more details.

## Performance

- Inference runs at 5-10 FPS (configurable)
- Low Power Mode reduces to 3 FPS
- Temporal smoothing prevents rapid flicker
- Models are cached in browser
- PWA support for offline use

## Browser Support

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari (best effort)
- ✅ Mobile browsers (best effort)

## Camera Features

### Flip Camera
- **Mobile**: Automatically detects front/back cameras and provides a switch button
- **Desktop**: Shows camera source dropdown if multiple devices are available
- Uses `facingMode` API when supported, falls back to device enumeration
- Automatically mirrors front camera (selfie view), unmirrors back camera

### Mirror Toggle
- Horizontal flip for selfie view
- Default: ON for front camera, OFF for back camera
- Applies to both video feed and detection overlay
- Can be toggled manually in settings or control dock

### Known Limitations
- Some browsers may not support `facingMode` - app falls back to device enumeration
- Camera switching requires user permission each time on some browsers
- Mirror mode applies CSS transform - overlay coordinates are automatically adjusted

## Troubleshooting

### Models not loading
- Ensure models are in `public/models/`
- Check browser console for errors
- Verify model files are not corrupted

### Camera not working
- Check browser permissions
- Ensure HTTPS (required for getUserMedia)
- Try different browser

### Database errors
- Run `npx prisma generate`
- Run `npx prisma db push`
- Check `DATABASE_URL` in `.env`

## Development

### Running tests
```bash
npm test
```

### Database management
```bash
npx prisma studio  # Open database GUI
npx prisma db push # Push schema changes
```

## Production Checklist

- [ ] Set up PostgreSQL database
- [ ] Configure environment variables
- [ ] Test camera permissions on different browsers
- [ ] Verify models are accessible
- [ ] Test PWA installation
- [ ] Review privacy policy
- [ ] Set up error monitoring (optional)
- [ ] Configure rate limiting (optional)
- [ ] Test on mobile devices

## License

MIT

## Responsible Use

⚠️ **Important**: Emotion detection technology is imperfect and should not be used for:
- Medical or diagnostic decisions
- Legal or hiring decisions
- Any critical decision-making

This tool is for entertainment and personal insight purposes only.

## Contributing

Contributions welcome! Please open an issue or submit a pull request.

