# ProjectSite App

This is the real app conversion path for the static `ProjectSite` prototype.

Why this exists:

- the old site duplicates HTML, CSS, and JS across many pages
- the new app centralizes layout, nav, guide, ledger, and page themes
- the remaining static pages can now be migrated into structured data instead of copied markup

Recommended boundary:

- keep this app isolated from the rest of `.openclaw`
- do not put runtime state, secrets, credentials, or session logs into this app
- if `.openclaw` becomes a git repo later, use a strong root `.gitignore`

Getting started:

- `cd /Users/jakeaaron/.openclaw/ProjectSiteApp`
- `npm install`
- `npm run dev`
- `npm run typecheck`
- `npm run build`

Current migration state:

- shared shell, left rail, themed hero system, guide panel, and architecture ledger are now centralized in React
- the first hub pages are fully ported into structured data: business overview, scheduling, auth overview, tools, and settings
- the remaining pages already route in the app and carry placeholder structured content so we can replace the legacy HTML incrementally
- legacy source-of-truth files still live in `/Users/jakeaaron/.openclaw/ProjectSite` while the migration continues

Next migration targets:

1. port the remaining business pages into structured blocks
2. add a dedicated ledger index/search surface
3. move the guide calls behind a controlled backend when hosting
