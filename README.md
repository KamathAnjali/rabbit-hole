# The Curious Mind — Notion sync

A static GitHub Pages site that refreshes from the Notion **The Curious Mind — Reading & Research** data source every hour and on every push/manual run. This site is hosted from `KamathAnjali/rabbit-hole`.

## What is public

This implementation publishes **every row** in the configured Notion data source, including title, topics, source type, status, date added, source URL, AI synthesis, open questions, My position, and page body. Anyone who can access the public website can read this material. Do not put passwords, private journal entries, sensitive personal information, or anything you do not want public in this database.

## Required GitHub repository secrets

- `NOTION_TOKEN`: API token from the Notion internal connection `Curious Mind Website Sync`.
- `NOTION_DATA_SOURCE_ID`: `43f6ccd4-ca21-818b-8fb4-000becd37dc4`.

The Notion connection must have read-content access to **The Curious Mind — Reading & Research**. Never commit the token or put it in browser JavaScript.

## Finish setup

1. In GitHub: Settings → Secrets and variables → Actions → New repository secret. Add `NOTION_TOKEN` and `NOTION_DATA_SOURCE_ID`.
2. In GitHub: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Open Actions → **Sync Notion entries and publish site** → Run workflow.
4. GitHub Pages will show the public site URL under Settings → Pages.

The workflow also runs hourly. It does not write back to Notion.
