# Stash → SendToNote migration audit

**Decision requested** — Approve a staged rebrand of the existing product at [sendtonote.app](https://sendtonote.app/), keeping the current application and data stores in place wherever possible. Keep invitations restricted until the checks below pass.

**Status** — Planning only. The eight public hostnames serve a temporary holding page. The existing app is still at [stash.foxhq.us](https://stash.foxhq.us/). The marketing site and guided Chat demo are local previews. This document records the earlier read-only review and proposes work for the migration team. Checkboxes indicate work still to do.

## What we know

| Evidence | Finding | Implication |
|---|---|---|
| Signed-in browser | The reviewed account displayed 51 personal items and 3 items in Groups. | These are a spot check for one account. Capture fresh counts across accounts at cutover. |
| Sign-in and Groups | Google sign-in, approved accounts, admin invitations, direct sharing and group membership are in use. | Preserve identity, access rules and invitation history. |
| Chat screens | Video chat offers transcript timestamps. PDF chat links to the document. Library chat has type and tag filters, saved conversations and new chat. | Verify both scopes and their source links. No live prompt was sent during the review. |
| Capture tools | The bookmarklet sends a URL to `https://stash.foxhq.us/?save=…`. The iPhone shortcut posts audio to `https://stash.foxhq.us/api/audio/shortcut` using a personal token. | Installed copies will continue calling the old host. |
| Settings and [privacy page](https://stash.foxhq.us/privacy) | The app describes local processing and optional Gemini fallback. The policy mentions `stash_sess`, iOS, Android and a Chrome extension. | Confirm actual processing paths and which clients ship. A policy reference alone does not establish availability. |
| [Account deletion](https://stash.foxhq.us/account-deletion) and privacy pages | Old branding and placeholder company/contact information remain. | Correct both pages before inviting external users. |
| Marketing project | The beta endpoint stores requests only. Its production D1 database ID is still a placeholder. | A signup neither creates an account nor sends an invitation. |

**Review boundary** — We inspected the public pages, signed-in interface, marketing project and holding deployment. The Stash source repository, deployment settings, storage architecture, client builds and recovery process remain unverified. No migration, live AI quality test, destructive test or production load test was performed.

## 1. Decisions and ownership

- [ ] **Founders** — Approve the name, connected-S logo, 28 px header mark, operating entity and who owns support and privacy requests.
- [ ] **Engineering** — Locate the app and client repositories, production revision, deployment pipeline and owners of hosting, Google sign-in, DNS and AI services. Record configuration names without copying secrets.
- [ ] **Product** — Confirm the initial invitation policy, capacity, support process and success criteria. Decide how long existing clients must work on the old domain.
- [ ] **Release lead** — Assign a cutover owner, rollback owner, maintenance window and contact for incidents. Record sign-off against each release gate.

## 2. Routing and infrastructure

| Host | Destination after release |
|---|---|
| sendtonote.com | Marketing website |
| www.sendtonote.com | Redirect to sendtonote.com |
| sendtonote.app | Authenticated web app and application APIs |
| www.sendtonote.app | Redirect browser visits to sendtonote.app |
| send2note.com and www.send2note.com | Redirect to sendtonote.com |
| send2note.app and www.send2note.app | Redirect browser visits to sendtonote.app |
| stash.foxhq.us | Retain compatible endpoints and old links through the transition |

- [ ] Inventory DNS, Worker bindings, origin, database, media storage, search indexes, queues, scheduled jobs, email, logs, backups and local processing connections. Identify any absolute URLs stored in data.
- [ ] Rehearse on a restricted staging hostname using isolated accounts and representative test files. Prevent staging from processing production jobs or sending real invitations.
- [ ] Review `holding/wrangler.toml` before any release. It currently claims all eight hosts. Plan each reassignment and remove transferred hosts from future holding deployments so a redeploy cannot reclaim them.
- [ ] Keep marketing, the application and the unrelated parent company site in separate deployment targets. Verify host-specific TLS, allowed origins, redirects, asset paths and cache behavior.
- [ ] Preserve approved path, query and fragment formats for library items, invitations, public links, `#item/<id>`, `#chat`, `#chat/<id>`, `#map/<id>` and Insights. Test signed-out users returning to the right destination.
- [ ] Handle old API uploads on a compatible endpoint. Avoid blanket redirects of authenticated POSTs, tokens or login callbacks. Test legacy shortcuts before retiring old routes.

## 3. Identity, data and rebranding

- [ ] Register the new Google sign-in origin and any applicable callbacks alongside existing ones. Update consent branding, support links, domain verification and invitation URLs.
- [ ] Review session cookies, logout, CSRF protection and browser-local preferences. Plan for a fresh sign-in on the new domain. Verify the same user ID, library and memberships return without duplicate accounts.
- [ ] Test invited, existing, wrong-email, expired-invitation and unapproved users. Verify admin access and sign-out on both hosts.
- [ ] Take a recoverable snapshot and prove restoration in isolation. Compare counts and sampled IDs for users, items, files, transcripts, summaries, notes, tags, facts, maps, chat threads, citations, memberships, shares and token records.
- [ ] Search app code, templates and configuration for Stash, foxhq.us, family-only copy and hard-coded URLs. Update titles, navigation, icons, accessible labels, save buttons, errors, empty states, notifications, email, exports, install metadata, support and documentation.
- [ ] Keep compatibility identifiers where required. Avoid global replacement in personal content, database keys, saved URLs, session identifiers or client IDs. Review light and dark modes on desktop and mobile.

## 4. Product acceptance tests

Run these in staging using two unrelated accounts and one shared group. Record expected result, actual result and evidence for each.

| Done | Area | Passing result |
|---|---|---|
| [ ] | Save and import | Articles, YouTube, Google Drive videos, uploaded video/audio, PDFs, notes, drag-and-drop and bookmarklet saves process once. Failed imports offer a useful recovery path. |
| [ ] | iPhone shortcut | Old and updated shortcuts work with valid upload tokens. Revocation, upload limits, long recordings and retries behave correctly. |
| [ ] | Single-item Chat | Ask about a video, PDF, article, recording and note. Follow-ups stay on the selected item. Video citations seek correctly. PDF references open the correct source. Verify page-level links before promising them. |
| [ ] | Library Chat | Ask across several saves. Check type and tag filters, conflicting evidence, unanswered questions, citations, conversation history, new chat and resumed threads. |
| [ ] | Chat privacy | Private material never appears in another account’s search, chat or citations. Check group access before and after removal, including old threads and cached results. |
| [ ] | Library | Search, tags, filters, grid/list, exports, notes, summaries, transcription, Facts, Insights, item maps and library maps survive sign-in and reopening deep links. |
| [ ] | Sharing | Verify direct sends, group feeds, owner permissions, invites, departure, revocation, existing public links and separate summary/transcript visibility. New saves stay private by default. |
| [ ] | AI processing | Verify local-first processing, opt-in behavior per feature, stored preferences, quotas, queues, offline recovery, retries and capacity under expected beta traffic. No cloud fallback for users who declined it. |
| [ ] | Client continuity | Verify which mobile apps and extension exist. Check installed updates, bundle/extension IDs, authentication, share sheets, permissions, API hosts, icons and store listings. |
| [ ] | Deletion and recovery | Use disposable staging data. Verify account deletion, expired links, group outcomes, media cleanup, retention jobs and expected behavior after restoring a backup. |

## 5. Privacy and beta readiness

- [ ] Confirm company details and working support/privacy inboxes. Replace placeholders on privacy and deletion pages. Review terms, AI processing disclosures, consent defaults, backups and retention against actual behavior.
- [ ] Check the published recording timelines of 3 days after confirmation or 7 days without confirmation, the incomplete-processing cases, and the stated backup removal period of about 60 days. Confirm current practice before publishing new copy.
- [ ] Reconcile the existing no-tracking promise with any proposed analytics. Review the marketing page’s embedded players, third-party images and PDF reproduction permissions separately.
- [ ] Review the local marketing Chat demo. It uses scripted examples and public sources. It does not query user libraries. Verify each marketing claim against the released app.
- [ ] Provision and bind the intended beta database, apply migrations, verify request handling and rate limits, and test the invitation and welcome process from signup through first save. Verify the Open app destination.

## 6. Cutover and rollback

1. **Before switching** — Require a successful restore rehearsal, clean access tests, working sign-in, source citations and legacy uploads. Record the prior deployment versions and domain bindings. Capture fresh data counts and decide how writes will be reconciled.
2. **Application first** — Move only the intended app hostname from the holding Worker. Verify HTTPS, sign-in, existing libraries, one save, Chat, a group share and a legacy link using test accounts. Keep the old application available.
3. **Marketing second** — After application checks pass, publish the marketing site, verify signup and activate the approved aliases. Use reversible redirects during the observation window.
4. **Monitor** — Compare login errors, upload failures, processing backlog, citation failures, permission errors and support reports with the baseline. Check again after 24 hours and seven days.
5. **Roll back if needed** — Pause invitations for lost access, missing data, unauthorized disclosure or sustained processing failures. Restore the last known good app routes and release, or return the new host to the holding page. Preserve new writes and reconcile them before considering a database restore. Verify access and data again.
6. **Retire legacy access** — Remove old routes only after confirming installed-client migration, old share-link behavior and an agreed end date. Retain a record of what changed and who signed off.

**Go / no-go** — Hold the public beta until identity, data recovery, privacy, Chat source isolation, legacy capture and rollback have named owners and passing evidence. The immediate next step is to locate the source repository and map the live deployment.
