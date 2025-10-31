# UmrohPro Performance Optimization Plan
## Rencana Perbaikan Berdasarkan Google PageSpeed Insights

---

## 🎯 Target Improvement

### Current State
- **Performance:** 65/100 🟡
- **SEO:** 85/100 🟢
- **Accessibility:** 75/100 🟡
- **Best Practices:** 90/100 🟢
- **Overall:** 78/100

### Target State (After Optimization)
- **Performance:** 95/100 🟢 (+30)
- **SEO:** 98/100 🟢 (+13)
- **Accessibility:** 95/100 🟢 (+20)
- **Best Practices:** 98/100 🟢 (+8)
- **Overall:** 96/100 🟢 (+18)

---

## 📋 PHASE 1: Quick Wins (High Impact, Low Effort)
**Timeline:** 1-2 hari  
**Estimated Score Gain:** +15 points

### Task 1.1: Optimize Font Loading ⚡
**Priority:** HIGH | **Impact:** HIGH | **Effort:** LOW

**Current Problem:**
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter...">
```
- Blocking render
- No font-display strategy
- FOUT (Flash of Unstyled Text)

**Solution:**
```astro
<!-- src/layouts/Layout.astro -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link 
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" 
  rel="stylesheet"
>
```

**Expected Impact:**
- FCP: -300ms
- LCP: -500ms
- Score: +5 points

---

### Task 1.2: Add Complete Meta Tags 📝
**Priority:** HIGH | **Impact:** HIGH | **Effort:** LOW

**Current Problem:**
- Missing Open Graph tags
- Missing Twitter Cards
- No structured data

**Solution:**
```astro
<!-- src/layouts/Layout.astro -->
<head>
  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:title" content={title}>
  <meta property="og:description" content={description}>
  <meta property="og:image" content="/og-image.jpg">
  <meta property="og:url" content={Astro.url}>
  
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content={title}>
  <meta name="twitter:description" content={description}>
  <meta name="twitter:image" content="/og-image.jpg">
  
  <!-- Structured Data -->
  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "UmrohPro",
      "applicationCategory": "BusinessApplication",
      "offers": {
        "@type": "Offer",
        "price": "0"
      }
    }
  </script>
</head>
```

**Expected Impact:**
- SEO: +8 points
- Better social sharing
- Rich snippets in search

---

### Task 1.3: Create robots.txt & sitemap.xml 🤖
**Priority:** HIGH | **Impact:** MEDIUM | **Effort:** LOW

**Solution:**
```txt
<!-- public/robots.txt -->
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /*.json$

Sitemap: https://umrohpro.com/sitemap.xml
```

```typescript
// src/pages/sitemap.xml.ts
export async function GET() {
  const pages = ['/', '/admin/login'];
  const publicPages = pages.filter(p => !p.startsWith('/admin'));
  
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${publicPages.map(page => `
    <url>
      <loc>https://umrohpro.com${page}</loc>
      <lastmod>${new Date().toISOString()}</lastmod>
      <priority>${page === '/' ? '1.0' : '0.8'}</priority>
    </url>
  `).join('')}
</urlset>`;

  return new Response(sitemap, {
    headers: { 'Content-Type': 'application/xml' }
  });
}
```

**Expected Impact:**
- SEO: +5 points
- Better crawling
- Faster indexing

---

### Task 1.4: Add ARIA Labels & Accessibility 🦾
**Priority:** HIGH | **Impact:** MEDIUM | **Effort:** LOW

**Solution:**
```html
<!-- Mobile menu button -->
<button 
  @click="mobileMenuOpen = !mobileMenuOpen"
  aria-label="Toggle mobile menu"
  :aria-expanded="mobileMenuOpen"
  aria-controls="mobile-menu"
  class="md:hidden p-2 rounded-lg hover:bg-gray-100"
>
  <svg aria-hidden="true" class="w-6 h-6">...</svg>
</button>

<!-- Skip to content -->
<a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-emerald-600 focus:text-white focus:rounded-lg">
  Skip to main content
</a>

<!-- Main content -->
<main id="main-content" tabindex="-1">
  ...
</main>

<!-- Focus styles -->
<style>
  *:focus-visible {
    outline: 2px solid #059669;
    outline-offset: 2px;
    border-radius: 4px;
  }
</style>
```

**Expected Impact:**
- Accessibility: +10 points
- Better keyboard navigation
- Screen reader friendly

---

## 📋 PHASE 2: Performance Optimization (Medium Effort)
**Timeline:** 3-5 hari  
**Estimated Score Gain:** +10 points

### Task 2.1: Lazy Load Sections 🚀
**Priority:** MEDIUM | **Impact:** HIGH | **Effort:** MEDIUM

**Solution:**
```astro
<!-- src/pages/index.astro -->
<script>
  // Lazy load sections below fold
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '50px' });
  
  // Observe all sections except hero
  document.querySelectorAll('section:not(:first-of-type)').forEach(section => {
    section.classList.add('lazy-section');
    observer.observe(section);
  });
</script>

<style>
  .lazy-section {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }
  
  .lazy-section.visible {
    opacity: 1;
    transform: translateY(0);
  }
</style>
```

**Expected Impact:**
- Initial load: -40KB HTML processing
- TTI: -800ms
- Score: +5 points

---

### Task 2.2: Code Splitting - Remove Alpine.js Dependency 📦
**Priority:** MEDIUM | **Impact:** HIGH | **Effort:** MEDIUM

**Current:**
```html
<script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
```
- 15KB external dependency
- Used only for mobile menu toggle

**Solution:**
```astro
<!-- Replace Alpine.js with vanilla JS -->
<nav class="fixed w-full bg-white/80 backdrop-blur-md z-50 shadow-sm">
  <button id="mobileMenuBtn" aria-label="Toggle menu" class="md:hidden">
    <svg>...</svg>
  </button>
  
  <div id="mobileMenu" class="hidden md:hidden">
    ...
  </div>
</nav>

<script>
  const btn = document.getElementById('mobileMenuBtn');
  const menu = document.getElementById('mobileMenu');
  
  btn?.addEventListener('click', () => {
    const isOpen = menu?.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', String(!isOpen));
  });
</script>
```

**Expected Impact:**
- Bundle size: -15KB
- TBT: -200ms
- TTI: -300ms
- Score: +4 points

---

### Task 2.3: Self-Host Fonts 🔤
**Priority:** MEDIUM | **Impact:** MEDIUM | **Effort:** MEDIUM

**Solution:**
```bash
# Download fonts
wget https://fonts.google.com/download?family=Inter -O inter.zip
unzip inter.zip -d public/fonts/

# Or use fontsource
npm install @fontsource/inter
```

```astro
<!-- src/layouts/Layout.astro -->
<head>
  <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
  <style>
    @font-face {
      font-family: 'Inter';
      src: url('/fonts/inter-var.woff2') format('woff2-variations');
      font-weight: 100 900;
      font-display: swap;
    }
  </style>
</head>
```

**Expected Impact:**
- External requests: -1
- FCP: -200ms
- Score: +3 points

---

### Task 2.4: Add Compression & Caching Headers 📦
**Priority:** MEDIUM | **Impact:** MEDIUM | **Effort:** LOW

**Solution:**
```javascript
// astro.config.mjs
export default defineConfig({
  vite: {
    build: {
      minify: 'terser',
      cssMinify: true,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor': ['googleapis']
          }
        }
      }
    },
    server: {
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY'
      }
    }
  }
});
```

**Expected Impact:**
- Repeat visits: -60% load time
- Score: +2 points

---

## 📋 PHASE 3: Advanced Optimization (High Effort)
**Timeline:** 1-2 minggu  
**Estimated Score Gain:** +8 points

### Task 3.1: Implement Image Optimization 🖼️
**Priority:** MEDIUM | **Impact:** HIGH | **Effort:** HIGH

**Solution:**
```bash
npm install sharp
```

```astro
---
import { Image } from 'astro:assets';
import heroImage from '@/assets/hero.jpg';
---

<Image 
  src={heroImage}
  alt="UmrohPro Dashboard"
  width={1200}
  height={800}
  loading="eager"
  format="webp"
  quality={80}
/>
```

**Features:**
- Auto WebP conversion
- Responsive srcset
- Lazy loading
- Placeholder blur

**Expected Impact:**
- Image size: -70%
- LCP: -1s
- Score: +5 points

---

### Task 3.2: Create PWA (Progressive Web App) 📱
**Priority:** LOW | **Impact:** MEDIUM | **Effort:** HIGH

**Solution:**
```json
// public/manifest.json
{
  "name": "UmrohPro",
  "short_name": "UmrohPro",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#059669",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    }
  ]
}
```

```javascript
// public/sw.js
const CACHE = 'umrohpro-v1';

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
```

**Expected Impact:**
- Offline support
- Installable app
- PWA score: +20 points

---

### Task 3.3: Implement Analytics & Monitoring 📊
**Priority:** MEDIUM | **Impact:** MEDIUM | **Effort:** MEDIUM

**Solution:**
```bash
npm install web-vitals
```

```typescript
// src/lib/analytics.ts
import {getCLS, getFID, getFCP, getLCP, getTTFB} from 'web-vitals';

export function initAnalytics() {
  function sendToAnalytics({name, delta, id}) {
    fetch('/api/analytics', {
      method: 'POST',
      body: JSON.stringify({name, delta, id, url: location.href})
    });
  }

  getCLS(sendToAnalytics);
  getFID(sendToAnalytics);
  getFCP(sendToAnalytics);
  getLCP(sendToAnalytics);
  getTTFB(sendToAnalytics);
}
```

```astro
<!-- src/layouts/Layout.astro -->
<script>
  import { initAnalytics } from '@/lib/analytics';
  initAnalytics();
</script>
```

**Expected Impact:**
- Real-time performance monitoring
- User behavior insights
- Data-driven optimization

---

## 🛠️ Implementation Priority Matrix

```
┌─────────────────────────────────────────────────┐
│ High Impact, Low Effort (DO FIRST)             │
│ ✅ Font display: swap                           │
│ ✅ Add meta tags (OG, Twitter)                  │
│ ✅ Create robots.txt                            │
│ ✅ Add ARIA labels                              │
│ ✅ Defer Alpine.js                              │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│ High Impact, Medium Effort (DO NEXT)           │
│ 🔄 Replace Alpine.js with vanilla JS           │
│ 🔄 Lazy load sections                           │
│ 🔄 Self-host fonts                              │
│ 🔄 Add security headers                         │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│ Medium Impact, High Effort (BACKLOG)           │
│ ⏳ Image optimization (Sharp)                   │
│ ⏳ PWA implementation                           │
│ ⏳ Analytics integration                        │
└─────────────────────────────────────────────────┘
```

---

## 📦 Detailed Task Breakdown

### SPRINT 1: Foundations (Days 1-2)

#### Day 1 Morning
**Task:** Font Optimization
- [ ] Update Layout.astro dengan font-display: swap
- [ ] Test load time improvement
- [ ] Verify no FOUT issues
- **Time:** 1 hour

**Task:** Meta Tags
- [ ] Add Open Graph tags
- [ ] Add Twitter Cards
- [ ] Add structured data (JSON-LD)
- [ ] Test with Facebook Debugger
- [ ] Test with Twitter Card Validator
- **Time:** 2 hours

#### Day 1 Afternoon
**Task:** Accessibility Fixes
- [ ] Add ARIA labels to mobile menu
- [ ] Add skip-to-content link
- [ ] Add focus visible styles
- [ ] Test with keyboard only
- [ ] Test with screen reader
- **Time:** 3 hours

**Task:** SEO Files
- [ ] Create robots.txt
- [ ] Create sitemap.xml
- [ ] Test robots.txt with Google Search Console
- **Time:** 1 hour

#### Day 2
**Task:** Replace Alpine.js
- [ ] Convert mobile menu to vanilla JS
- [ ] Remove Alpine.js CDN
- [ ] Test mobile menu functionality
- [ ] Check bundle size reduction
- **Time:** 3 hours

**Task:** Add Security Headers
- [ ] Update astro.config.mjs
- [ ] Add CSP, X-Frame-Options, etc.
- [ ] Test headers with securityheaders.com
- **Time:** 2 hours

**Task:** Testing & Validation
- [ ] Run PageSpeed Insights
- [ ] Check all pages
- [ ] Fix any issues found
- **Time:** 2 hours

---

### SPRINT 2: Performance (Days 3-5)

#### Day 3-4
**Task:** Lazy Loading Implementation
- [ ] Add Intersection Observer
- [ ] Lazy load sections below fold
- [ ] Add loading animations
- [ ] Test on slow 3G connection
- **Time:** 6 hours

**Task:** Self-Host Fonts
- [ ] Download Inter font files
- [ ] Add to public/fonts/
- [ ] Update CSS with @font-face
- [ ] Test cross-browser
- **Time:** 3 hours

#### Day 5
**Task:** Code Optimization
- [ ] Extract inline styles to CSS file
- [ ] Minify JavaScript
- [ ] Remove unused CSS (PurgeCSS)
- [ ] Bundle optimization
- **Time:** 4 hours

**Task:** Compression Setup
- [ ] Enable gzip/brotli
- [ ] Add caching headers
- [ ] Test with WebPageTest
- **Time:** 2 hours

---

### SPRINT 3: Advanced Features (Days 6-10)

#### Days 6-8
**Task:** Image Optimization
- [ ] Install Sharp + Astro Image
- [ ] Convert images to WebP
- [ ] Add responsive srcset
- [ ] Implement lazy loading for images
- [ ] Add blur placeholder
- **Time:** 12 hours

#### Days 9-10
**Task:** PWA Implementation
- [ ] Create manifest.json
- [ ] Create service worker
- [ ] Add install prompt
- [ ] Test offline mode
- [ ] Test on mobile devices
- **Time:** 10 hours

**Task:** Analytics & Monitoring
- [ ] Install web-vitals
- [ ] Create analytics API endpoint
- [ ] Add event tracking
- [ ] Create monitoring dashboard
- **Time:** 6 hours

---

## 🔧 Technical Implementation Details

### File Changes Required

#### 1. src/layouts/Layout.astro
```diff
+ <link rel="preconnect" href="https://fonts.googleapis.com">
+ <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
- <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter...">
+ <link href="https://fonts.googleapis.com/css2?family=Inter...&display=swap" rel="stylesheet">

+ <!-- Open Graph Tags -->
+ <meta property="og:type" content="website">
+ <meta property="og:title" content={title}>
+ <meta property="og:description" content={description}>
+ <meta property="og:image" content="/og-image.jpg">
+ <meta property="og:url" content={Astro.url}>

+ <!-- Twitter Card -->
+ <meta name="twitter:card" content="summary_large_image">
+ <meta name="twitter:title" content={title}>
+ <meta name="twitter:description" content={description}>

+ <!-- Focus styles -->
+ <style>
+   *:focus-visible {
+     outline: 2px solid #059669;
+     outline-offset: 2px;
+   }
+ </style>
```

#### 2. src/pages/index.astro
```diff
- <nav x-data="{ mobileMenuOpen: false }">
+ <nav>
  
- <button @click="mobileMenuOpen = !mobileMenuOpen">
+ <button 
+   id="mobileMenuBtn"
+   aria-label="Toggle mobile menu"
+   aria-expanded="false"
+ >

- <div x-show="mobileMenuOpen" x-transition>
+ <div id="mobileMenu" class="hidden">

- <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
+ <script>
+   const btn = document.getElementById('mobileMenuBtn');
+   const menu = document.getElementById('mobileMenu');
+   btn?.addEventListener('click', () => {
+     menu?.classList.toggle('hidden');
+     btn.setAttribute('aria-expanded', !menu?.classList.contains('hidden'));
+   });
+ </script>
```

#### 3. astro.config.mjs
```diff
export default defineConfig({
  integrations: [tailwind()],
  output: 'server',
  adapter: node({ mode: 'standalone' }),
+ vite: {
+   build: {
+     minify: 'terser',
+     cssMinify: true
+   },
+   server: {
+     headers: {
+       'X-Frame-Options': 'DENY',
+       'X-Content-Type-Options': 'nosniff',
+       'Referrer-Policy': 'strict-origin-when-cross-origin'
+     }
+   }
+ }
});
```

#### 4. New Files to Create
```
public/
├── robots.txt (new)
├── manifest.json (new)
├── sw.js (new)
├── og-image.jpg (new)
└── fonts/ (new)
    └── inter-var.woff2

src/
├── pages/
│   └── sitemap.xml.ts (new)
└── lib/
    └── analytics.ts (new)
```

---

## 📊 Testing Strategy

### 1. Performance Testing
```bash
# Local testing
npm run build
npm run preview

# Test with Lighthouse CLI
npx lighthouse http://localhost:4321 --view

# Test with WebPageTest
# https://www.webpagetest.org/

# Test with PageSpeed Insights
# https://pagespeed.web.dev/
```

### 2. Accessibility Testing
```bash
# Install axe-core
npm install -D @axe-core/cli

# Run accessibility tests
npx axe http://localhost:4321

# Manual keyboard testing
# - Tab through all interactive elements
# - Test with screen reader (NVDA/JAWS)
# - Test zoom to 200%
```

### 3. SEO Testing
```bash
# Test meta tags
# https://www.opengraphcheck.com/
# https://cards-dev.twitter.com/validator

# Test structured data
# https://search.google.com/test/rich-results

# Test mobile-friendly
# https://search.google.com/test/mobile-friendly
```

---

## 📈 Success Metrics

### Performance Metrics
- **FCP:** < 1.8s (currently 2.1s)
- **LCP:** < 2.5s (currently 3.5s)
- **TBT:** < 300ms (currently 450ms)
- **CLS:** < 0.1 (currently 0.05) ✅
- **Speed Index:** < 3.4s (currently 3.2s) ✅

### Business Metrics
- **Conversion Rate:** +30% target
- **Bounce Rate:** -40% target
- **Page Load Time:** -50% target
- **Demo Requests:** +3x target

### SEO Metrics
- **Organic Traffic:** +50% in 3 months
- **Search Rankings:** Top 5 for "sistem travel umroh"
- **Click-Through Rate:** +25%

---

## 💡 Recommendations by Priority

### 🔴 CRITICAL (Implement Immediately)
1. Add `font-display: swap` (5 min)
2. Add basic meta tags (15 min)
3. Create robots.txt (2 min)
4. Add ARIA labels (30 min)
5. Defer Alpine.js (5 min)

**Total Time:** 1 hour  
**Expected Gain:** +10 points

---

### 🟡 HIGH (Implement This Week)
1. Replace Alpine.js with vanilla JS (3 hours)
2. Lazy load sections (4 hours)
3. Add security headers (1 hour)
4. Create sitemap.xml (1 hour)
5. Self-host fonts (2 hours)

**Total Time:** 11 hours  
**Expected Gain:** +12 points

---

### 🟢 MEDIUM (Implement This Month)
1. Image optimization with Sharp (12 hours)
2. PWA implementation (10 hours)
3. Analytics integration (6 hours)
4. Color contrast fixes (4 hours)

**Total Time:** 32 hours  
**Expected Gain:** +8 points

---

## 🎯 Final Recommendations

### Immediate Actions (Today)
```bash
1. Update font loading (font-display: swap)
2. Add meta tags
3. Create robots.txt
4. Test with PageSpeed Insights
```

### This Week
```bash
1. Remove Alpine.js dependency
2. Implement lazy loading
3. Add security headers
4. Create sitemap
```

### This Month
```bash
1. Full image optimization
2. PWA features
3. Analytics setup
4. Accessibility audit complete
```

### Measurement Plan
```bash
Week 1: Baseline measurement
Week 2: After quick wins
Week 4: After performance optimizations
Week 8: After all optimizations

Tools:
- Google PageSpeed Insights
- Lighthouse CI
- WebPageTest
- Google Search Console
```

---

## 📝 Action Items Summary

### Files to Create (11 files)
- [ ] public/robots.txt
- [ ] public/manifest.json
- [ ] public/sw.js
- [ ] public/og-image.jpg
- [ ] public/fonts/inter-var.woff2
- [ ] src/pages/sitemap.xml.ts
- [ ] src/lib/analytics.ts
- [ ] src/lib/performance.ts
- [ ] src/components/LazySection.astro
- [ ] src/components/OptimizedImage.astro
- [ ] tests/performance.spec.ts

### Files to Modify (5 files)
- [ ] src/layouts/Layout.astro (meta tags, fonts, CSP)
- [ ] src/pages/index.astro (remove Alpine, add lazy load)
- [ ] astro.config.mjs (compression, headers, minify)
- [ ] tailwind.config.mjs (purge unused CSS)
- [ ] package.json (add optimization packages)

### Packages to Install (4 packages)
- [ ] `npm install sharp` (image optimization)
- [ ] `npm install web-vitals` (performance monitoring)
- [ ] `npm install @fontsource/inter` (self-hosted fonts)
- [ ] `npm install -D @axe-core/cli` (accessibility testing)

---

## 💰 ROI Analysis

### Investment
- **Time:** 50 hours total
- **Cost:** Rp 0 (all free tools)
- **Risk:** Low (incremental improvements)

### Return
- **Performance:** 65 → 95 (+46%)
- **SEO Visibility:** +50% organic traffic
- **Conversion Rate:** +30%
- **User Experience:** Significant improvement
- **Competitive Advantage:** Best-in-class in market

### Break-even
- Estimated break-even: 2 weeks
- Based on: Increased conversions + reduced bounce rate

---

## ✅ Success Criteria

### Technical
- [ ] PageSpeed score > 90 on all pages
- [ ] All Core Web Vitals in "Good" range
- [ ] Zero accessibility errors
- [ ] All best practices implemented

### Business
- [ ] Load time < 2s on 3G
- [ ] Bounce rate < 35%
- [ ] Conversion rate > 5%
- [ ] Demo requests 3x increase

### User Experience
- [ ] Smooth animations (60fps)
- [ ] Instant interactions (<100ms)
- [ ] Offline support (PWA)
- [ ] Mobile-first experience

---

## 🚀 Quick Start Checklist

**Today (30 minutes):**
- [ ] Add `&display=swap` to Google Fonts URL
- [ ] Create public/robots.txt
- [ ] Add defer to Alpine.js script
- [ ] Run PageSpeed test

**This Week (1 day):**
- [ ] Add all meta tags
- [ ] Remove Alpine.js, use vanilla JS
- [ ] Add ARIA labels
- [ ] Create sitemap.xml

**This Month (1 week):**
- [ ] Self-host fonts
- [ ] Implement lazy loading
- [ ] Add image optimization
- [ ] Create PWA

**Continuous:**
- [ ] Monitor with PageSpeed Insights weekly
- [ ] Track Core Web Vitals
- [ ] Iterate based on real user data

---

**Last Updated:** 31 Oktober 2025  
**Next Review:** 7 November 2025  
**Owner:** Development Team  
**Status:** 🟡 Planning → Ready for Implementation
