# Production Launch Checklist

## Pre-Launch

### Environment Setup
- [ ] Set up PostgreSQL database (or preferred production database)
- [ ] Configure all environment variables in production
- [ ] Generate secure `NEXTAUTH_SECRET` (if using auth)
- [ ] Set `NEXTAUTH_URL` to production domain
- [ ] Verify `DATABASE_URL` is correct

### Database
- [ ] Run `npx prisma generate` in production
- [ ] Run `npx prisma migrate deploy` (or `db push` for initial setup)
- [ ] Verify database connection
- [ ] Test session creation and retrieval

### Models & Assets
- [ ] Verify face-api.js models are accessible at `/models/`
- [ ] Test model loading in production environment
- [ ] Ensure models are served with correct MIME types
- [ ] Check model file sizes (should be ~5-10MB total)

### Security
- [ ] Review API routes for proper input validation
- [ ] Add rate limiting to API endpoints (recommended)
- [ ] Verify CORS settings if needed
- [ ] Check HTTPS is enforced
- [ ] Review privacy policy page content

### Performance
- [ ] Test on slow network connections
- [ ] Verify PWA caching works
- [ ] Test low-power mode functionality
- [ ] Check bundle size (should be reasonable)
- [ ] Test on mobile devices

### Browser Compatibility
- [ ] Test on Chrome/Edge (primary)
- [ ] Test on Firefox
- [ ] Test on Safari (if targeting)
- [ ] Test on mobile browsers (iOS Safari, Chrome Mobile)
- [ ] Verify camera permissions work on all browsers

### Features
- [ ] Test camera start/stop
- [ ] Verify emotion detection works
- [ ] Test session tracking
- [ ] Verify export (JSON/CSV) functionality
- [ ] Test saving sessions to server
- [ ] Verify insights page loads saved sessions
- [ ] Test privacy mode switching
- [ ] Verify face quality feedback

### UI/UX
- [ ] Test responsive design on mobile
- [ ] Verify all buttons and controls work
- [ ] Check accessibility (keyboard navigation, ARIA labels)
- [ ] Test error messages display correctly
- [ ] Verify loading states
- [ ] Check dark mode (if implemented)

### Legal & Compliance
- [ ] Privacy policy is complete and accurate
- [ ] Terms of service (if applicable)
- [ ] Cookie consent (if applicable)
- [ ] GDPR compliance (if targeting EU)
- [ ] Responsible use disclaimer is visible

### Monitoring & Analytics
- [ ] Set up error tracking (e.g., Sentry)
- [ ] Set up analytics (optional, privacy-respecting)
- [ ] Monitor API response times
- [ ] Set up database monitoring
- [ ] Create alerts for critical errors

### Documentation
- [ ] README is up to date
- [ ] API documentation is clear
- [ ] Deployment instructions are accurate
- [ ] Troubleshooting guide is helpful

## Post-Launch

### Monitoring
- [ ] Monitor error rates
- [ ] Check database performance
- [ ] Monitor API usage
- [ ] Track user feedback
- [ ] Monitor model loading success rate

### Maintenance
- [ ] Set up regular database backups
- [ ] Plan for model updates (if needed)
- [ ] Schedule dependency updates
- [ ] Monitor security advisories

## Optional Enhancements

- [ ] Add user authentication (NextAuth)
- [ ] Implement session sharing
- [ ] Add email notifications
- [ ] Create admin dashboard
- [ ] Add more emotion categories
- [ ] Implement calibration feature
- [ ] Add export to PDF
- [ ] Create mobile app (React Native)

## Rollback Plan

- [ ] Document rollback procedure
- [ ] Keep previous deployment accessible
- [ ] Test rollback process
- [ ] Have database backup ready

