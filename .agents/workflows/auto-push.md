---
description: Automatically push changes to GitHub after any modification
---

// turbo-all
Whenever changes are made to the codebase in the `ganaroperder` repository, they MUST be immediately synced to GitHub to ensure Cloudflare deployments are triggered.

1. Add all changes:
   `git add .`
2. Commit changes with a descriptive message:
   `git commit -m "Automatic update: [describe changes]"`
3. Push to the main branch:
   `git push origin main`
