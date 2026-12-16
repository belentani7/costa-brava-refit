# Google-ready 2027 — preview policy

Based on Google Search Central and web.dev guidance available 11 December 2026, not a future Google certification.

Implemented: language-specific canonical URLs and reciprocal hreflang; metadata and social cards; truthful WebSite/WebPage JSON-LD; local favicon; custom 404; crawlable noindex preview; explicit image alt labels retained; decorative WebGL disabled in review builds to avoid needless GPU work. Existing localized pages and booking workflows retained. Production sitemap candidate kept in source, not published/submitted on preview hosts. No Google tracking or advertising tags installed; no account or consent configuration presumed.

Before launch: confirm production domains, access, official photos, business identity, booking provider and legal texts; regenerate canonical/hreflang/social/JSON-LD for approved domain; remove preview noindex both HTML and server headers; make robots and sitemap consistent; verify Search Console ownership and submit only canonical production sitemap; map legacy URL redirects individually; test Rich Results where applicable (WebPage/WebSite alone do not guarantee rich results); use Google Business Profile only with owner authorization; configure GA4/Consent Mode only with verified IDs and lawful consent. Core Web Vitals targets at p75: LCP <=2.5s, INP <=200ms, CLS <=0.1. Field metrics require real traffic; do not claim lab tests are field metrics. AI Search: useful original visible content and normal SEO, no ranking guarantees or special AI schema.

Sources:
https://developers.google.com/search/docs/essentials
https://developers.google.com/search/docs/specialty/international/localized-versions
https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
https://web.dev/articles/vitals
