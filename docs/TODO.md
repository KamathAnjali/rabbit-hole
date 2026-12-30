# Project TODO

A running backlog for The Curious Mind website. These are follow-up tasks, not blockers for every visit. Check items off as they are completed.

## High priority — correctness and reliability

- [ ] **Fix the Notion data-source ID mismatch.** `README.md` documents one ID, while `.github/workflows/notion-sync.yml` currently passes a different hard-coded ID to the sync script. Choose one source of truth and make the workflow use the documented `NOTION_DATA_SOURCE_ID` repository secret (or update the documentation if the other ID is the intended one).
- [ ] **Verify the Notion sync end to end.** Run the GitHub Actions workflow manually and confirm that it fetches all pages, writes `data/entries.json`, and deploys the expected entry count.
- [ ] **Add a clear failure signal for sync/deploy.** Make it easy to tell whether the latest scheduled sync succeeded, and avoid silently presenting an old feed as current.
- [ ] **Review public-data boundaries.** The site publishes the synced Notion entries and their page content. Decide which Notion statuses or properties should be public, and consider an explicit publish/visibility property so private drafts never appear on the public site.

## UX and content


- [ ] **Make topic content collapsible/on-demand.** Do not show all topic text upfront in the page; show a concise topic preview and reveal the full description/content only when the user clicks or opens that topic. Keep the initial page uncluttered and easy to scan.
- [ ] **Finish the portrait-image enrichment** for the Hollywood & American Pop Culture directory, with consistent image sizing, useful alt text, and source/credit notes where appropriate.
- [ ] **Improve research filtering.** Make topic filtering robust to the actual shape and spelling of Notion topic values; consider a clear-filters action and an empty-state message.
- [ ] **Add pagination or progressive loading** if the research archive becomes long, so the reading room remains quick to browse.
- [ ] **Improve topic content presentation.** Refine the formatting and structure of topic text with clearer headings, sections, spacing, lists, and emphasis; also ensure images render reliably and are placed cleanly within the content.
- [ ] **Improve the entry reader.** Render headings, lists, links, and other Notion block types with semantic markup instead of flattening everything into plain text.
- [ ] **Review mobile layouts** for the reading room, chapter index, rabbit-hole board, and entry reader at narrow viewport widths.
- [ ] **Add accessible interaction states.** Check keyboard navigation, visible focus styles, button labels, heading order, and contrast.
- [ ] **Make local notes clearer.** Explain that the “Add something you discovered” form stores entries in the current browser only, and consider export/import or a durable storage option.

## Maintenance and developer experience

- [ ] **Document local development.** Add prerequisites and commands for running the site and the Notion sync script locally, including how to preview generated `data/entries.json` without exposing secrets.
- [ ] **Add validation for the sync output.** Check required fields and JSON shape before deployment; report malformed or unexpectedly empty results.
- [ ] **Add automated checks.** Validate JavaScript syntax and the generated feed in GitHub Actions before publishing.
- [ ] **Review dependency/action versions** periodically and update pinned GitHub Actions versions deliberately.
- [ ] **Remove or consolidate legacy styling and scripts** once the current editorial layout is stable; document which file owns each part of the page.
- [ ] **Add a lightweight backup/export routine** for the Notion archive or generated feed, with a clear retention policy.

## Backlog notes

- Keep Notion as the source of truth for synced research entries.
- Keep the website static and suitable for GitHub Pages unless there is a concrete reason to introduce a backend.
- Do not commit API tokens, private notes, or other secrets.
