# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- A webcam
- Modern browser (Chrome/Edge recommended)

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Download ML models (required)
npm run download-models

# 3. Set up database
npm run db:generate
npm run db:push

# 4. Start development server
npm run dev
```

## First Run

1. Open [http://localhost:3000](http://localhost:3000)
2. Allow camera permissions when prompted
3. Wait for models to load (first time only, ~5-10 seconds)
4. Click "Start Detection"
5. Position yourself in front of the camera
6. Watch your emotions detected in real-time!

## What You'll See

- **Left side**: Live video feed with face detection overlay
- **Right side**: Current emotion card with confidence score
- **Bottom**: Session controls and timeline charts

## Features to Try

1. **Privacy Modes**: Switch between on-device only, save summaries, or save timeline
2. **Low Power Mode**: Reduces FPS to save battery
3. **Export Data**: Export your session as JSON or CSV
4. **Insights Page**: View saved sessions and analyze patterns
5. **Face Quality Feedback**: Get tips to improve detection accuracy

## Troubleshooting

**Models not loading?**
- Check browser console for errors
- Verify `public/models/` contains model files
- Try refreshing the page

**Camera not working?**
- Grant camera permissions
- Try a different browser
- Check if another app is using the camera

**Database errors?**
- Run `npm run db:generate` again
- Delete `dev.db` and run `npm run db:push`

## Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Check [SETUP.md](./SETUP.md) for advanced setup
- Review [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md) before deploying

## Need Help?

- Check the browser console for errors
- Review the troubleshooting section in README.md
- Ensure all dependencies are installed correctly

Enjoy detecting emotions! 😊

