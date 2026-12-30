# The Curious Mind — Notion sync

A static GitHub Pages site that refreshes from two Notion data sources every hour and on every push/manual run:

- **Rabbit Hole chapters** — chapter pages and their body content.
- **The Curious Mind — Reading & Research** — research entries and their metadata.

Notion is the source of truth for content that is synced. The website remains static and is deployed with GitHub Pages.

## Publishing control

Both Notion databases have a **Published** checkbox. Only pages with this checkbox enabled are included in the generated public feeds. Unchecked pages are skipped. New pages default to unpublished.

Published chapter pages update a matching hand-curated chapter or add a new chapter card. Published research pages appear in the research area. Existing hand-curated website content remains available as starter content.

## Public-data boundary

Anything marked Published is copied into the public GitHub Pages artifact and can be read by anyone. Do not publish passwords, private journal entries, sensitive personal information, or anything you do not want public. Unchecking Published removes that page from the next generated feed; the next successful deployment updates the site.

## GitHub Actions secret

Create one repository secret:

- `NOTION_TOKEN`: API token for the Notion internal connection. It must have read-content access to both databases.

The two data-source IDs are configured in `.github/workflows/notion-sync.yml`:

- Chapters: `4136ccd4-ca21-80d9-af40-000b3bef6017`
- Research: `43f6ccd4-ca21-818b-8fb4-000becd37dc4`

Never commit the token or put it in browser JavaScript.

## Run and verify

1. In GitHub, open Settings → Secrets and variables → Actions and add `NOTION_TOKEN`.
2. Confirm GitHub Pages is configured to deploy using **GitHub Actions**.
3. Open Actions → **Sync Notion entries and publish site** → Run workflow.
4. Check the workflow log for the published chapter and research-entry counts.
5. The workflow also runs hourly at 17 minutes past the hour.

Generated files:

- `data/chapters.json`
- `data/entries.json`

The workflow is read-only with respect to Notion: it never edits Notion pages or toggles their Published checkboxes.
