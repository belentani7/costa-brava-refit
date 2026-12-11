# BELENTANI Motion 2027

Locally vendored official GSAP 3.15.1 Core, ScrollTrigger and SplitText (unmodified upstream files concatenated with separators). License: https://gsap.com/standard-license/ ; commercial site usage permitted; proprietary headers retained. Source: https://github.com/greensock/GSAP/tree/master/dist . Upstream blob SHAs: gsap: c6d5f8578c41d46a6624e94aaa44b8b9ef779461; ScrollTrigger: 4c89ae342b8189dbcc9b1eea65c5a76de40686cc; SplitText: b52c9f915ba3e33e50a060ea3c175b8453b6ff28.

The existing static site remains functional without the optional animation library. Motion only enhances wide, non-reduced-motion devices after load/idle; skips data saver and low core counts. Headline animation excludes the LCP hero. No custom scrolling, duplicate engines, new web fonts, analytics or paid services. WebGL review restriction remains. CSS uses perceptual mixing with existing design tokens. Existing SEO and booking preserved.

Agent skills are project-local, not installed into global agent clients. Additional NPM libraries are optional, not installed: colorjs.io, culori, @adobe/leonardo-contrast-colors, three, postprocessing, ogl, lenis, @playwright/test, @axe-core/playwright, lighthouse, sharp. Only add after compatibility, licensing and bundle-budget review. Do not combine Lenis with ScrollSmoother.

QA pending: npm test, npm run build, node scripts/verify-motion.mjs, live browser reduced-motion/normal-motion screenshots, real booking and chat flows, Lighthouse and axe. The source syntax has been checked at authoring, no runtime browser results asserted. Firebase review redeployment blocked by PowerShell safety preflight; do not bypass it. Existing live URLs remain unchanged.
