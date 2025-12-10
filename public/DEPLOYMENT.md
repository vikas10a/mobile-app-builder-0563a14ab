# Image2Biomass Prediction - Deployment Guide

## Production Build

This Progressive Web App (PWA) is production-ready and optimized for deployment.

### Features Implemented

✅ **Performance Optimizations**
- Code splitting with React.lazy()
- Manual chunk splitting for vendors (React, TensorFlow.js, UI components)
- Lazy loading for all routes
- Service Worker with offline caching
- Image compression before upload
- IndexedDB for offline storage

✅ **PWA Configuration**
- Manifest with proper icons (192x192, 512x512)
- Service Worker with Workbox
- Offline functionality
- Auto-update registration
- Background sync support

✅ **Error Handling**
- Error Boundary for graceful error recovery
- Toast notifications for user feedback
- Fallback UI for failed components
- Console error logging

✅ **Production Features**
- TypeScript for type safety
- ESLint for code quality
- Optimized build configuration
- Environment variable support
- Supabase backend integration

## Deployment Steps

### 1. Build the Application

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### 2. Deploy Frontend

The application is automatically deployed through Lovable's infrastructure:

1. Click the **Publish** button in Lovable (top right on desktop)
2. Review changes and click **Update** to deploy
3. Your app will be available at your Lovable subdomain

**Note:** Frontend changes require clicking "Update" to go live. Backend changes (edge functions, database) deploy automatically.

### 3. Custom Domain Setup (Optional)

To connect a custom domain:

1. Go to Project → Settings → Domains in Lovable
2. Click "Connect Domain"
3. Add DNS records at your domain registrar:
   - **A Record** (root): Type: A, Name: @, Value: 185.158.133.1
   - **A Record** (www): Type: A, Name: www, Value: 185.158.133.1
   - **TXT Record**: Type: TXT, Name: _lovable, Value: [provided by Lovable]
4. Wait for DNS propagation (up to 72 hours)
5. SSL is automatically provisioned

**Requirements:** Custom domains require a paid Lovable plan.

### 4. Backend Configuration

The Supabase backend is already configured and deployed:

- **Project ID:** nnwzovcoohdkhyazghzp
- **URL:** https://nnwzovcoohdkhyazghzp.supabase.co
- **Database:** PostgreSQL with Row Level Security (RLS)
- **Storage:** Image buckets for raw/processed images
- **Authentication:** Email/password authentication enabled

Edge functions (if any) deploy automatically when code changes are made.

## Testing Checklist

Before deploying to production:

- [ ] Test all user flows (capture, upload, predict, history)
- [ ] Verify offline functionality
- [ ] Test on mobile devices (iOS and Android)
- [ ] Test in different browsers (Chrome, Safari, Firefox, Edge)
- [ ] Verify authentication works
- [ ] Test image upload and compression
- [ ] Verify predictions are saved correctly
- [ ] Test data export functionality
- [ ] Check model loading and inference
- [ ] Verify responsive design on various screen sizes
- [ ] Test PWA installation on mobile devices
- [ ] Verify service worker caching
- [ ] Test background sync when going offline/online

## Lighthouse PWA Audit

Run a Lighthouse audit to ensure PWA compliance:

1. Open the production site in Chrome
2. Open DevTools (F12)
3. Go to Lighthouse tab
4. Select "Progressive Web App" category
5. Click "Generate report"

**Target Scores:**
- Performance: 90+
- Accessibility: 90+
- Best Practices: 90+
- SEO: 90+
- PWA: All checks passing

## Performance Optimization

### Current Optimizations

1. **Code Splitting**
   - TensorFlow.js in separate chunk (~2.3 MB)
   - React vendor bundle
   - UI components bundle
   - Lazy loaded routes

2. **Caching Strategy**
   - Service Worker caches assets up to 4 MB
   - Network-first strategy for Supabase API
   - Cache-first for static assets
   - 24-hour cache expiration

3. **Image Optimization**
   - Client-side compression before upload
   - Maximum 2 MB per image
   - Automatic resizing for large images
   - JPEG quality optimization

### Further Optimizations (Optional)

- **CDN:** Consider using a CDN for faster global delivery
- **Image CDN:** Use image optimization services for served images
- **Database Indexes:** Add indexes for frequently queried fields
- **Monitoring:** Set up error tracking (Sentry, PostHog)

## Environment Variables

The following environment variables are configured:

```env
VITE_SUPABASE_PROJECT_ID=nnwzovcoohdkhyazghzp
VITE_SUPABASE_PUBLISHABLE_KEY=[anon key]
VITE_SUPABASE_URL=https://nnwzovcoohdkhyazghzp.supabase.co
```

**Security Note:** The Supabase anon key is safe to expose publicly. Row Level Security (RLS) policies protect your data.

## Monitoring & Analytics

Consider adding:

1. **Error Tracking**
   - Sentry for JavaScript error monitoring
   - Custom error logging to Supabase

2. **Analytics**
   - Google Analytics or Plausible
   - Supabase analytics for database queries
   - Custom event tracking for user actions

3. **Performance Monitoring**
   - Web Vitals tracking
   - Lighthouse CI for automated audits
   - Real User Monitoring (RUM)

## Support & Documentation

- **User Guide:** Available at `/help` route
- **Model Status:** Check `/model-status` for AI model information
- **Offline Status:** Monitor at `/offline` route
- **Settings:** Configure app at `/settings` route

## Version Information

- **App Version:** 1.0.0
- **Model Version:** 1.0.0-beta
- **React:** 18.3.1
- **TensorFlow.js:** 4.22.0
- **Vite:** 5.4.19

## Troubleshooting

### Build Issues

**Large chunk size warning:**
- Already configured with increased limit (1000 KB)
- TensorFlow.js is large but necessary for ML inference

**PWA cache size error:**
- Configured to allow 4 MB cache
- TensorFlow.js bundle is ~2.3 MB

### Runtime Issues

**Model not loading:**
- Check browser console for errors
- Verify `/models/model.json` exists
- Check network tab for failed model requests

**Offline sync not working:**
- Verify Service Worker is registered
- Check IndexedDB storage quota
- Look for sync errors in console

**Images not uploading:**
- Check Supabase storage configuration
- Verify user authentication
- Check browser permissions for camera

## Production Checklist

- [x] PWA manifest configured
- [x] Service Worker enabled
- [x] Offline functionality implemented
- [x] Error boundaries added
- [x] Performance optimizations applied
- [x] Responsive design implemented
- [x] Authentication configured
- [x] Database with RLS policies
- [x] Image storage configured
- [x] Code splitting implemented
- [x] Lazy loading enabled
- [ ] Custom domain configured (optional)
- [ ] Error tracking enabled (optional)
- [ ] Analytics configured (optional)

## Contact & Support

For issues or questions:
- Check the `/help` page in the app
- Review Lovable documentation: https://docs.lovable.dev
- Contact project administrator

---

**Last Updated:** 2024-01-15
**Deployment Status:** Production Ready
