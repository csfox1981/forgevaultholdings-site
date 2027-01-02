# Send2Note marketing

This folder is a separate Cloudflare Worker. Run all commands from this directory. The parent project deploys a different site. Only public/ is served. The Groups example uses fictional members and public video thumbnails.

## Local preview

Use Node 22 and Wrangler 4.86 or newer. The development database is local.

    npx wrangler d1 migrations apply BETA --local
    npx wrangler dev --local --port 8797

Open http://127.0.0.1:8797/#beta or follow “Request beta access” from the Forge Vault preview at http://127.0.0.1:4325/#send2note. Use fictional details. The optional answer is limited to 180 characters. Repeat requests keep the original answer and invitation status.

## Send2Note domain rollout

Keep the existing sendtonote-marketing Worker and sendtonote-beta D1 database. The SendToNote directory is intentionally unchanged. No database migration is needed for this rename.

1. Run `npx wrangler deploy --dry-run` here. Verify BETA, SIGNUPS and ASSETS. Keep the four unused design files excluded.
2. On release, upload the new version without moving traffic first. Transfer send2note.com and www.send2note.com from sendtonote-holding to the marketing Worker. Ensure the new host serves the form over HTTPS before activating redirects from the older name. Use the dashboard if Wrangler lacks route access. Leave both .app domains on the holding Worker.
3. Check all four .com homepages with a query string and #beta. Static assets and the same-origin /api/beta endpoint remain available on the original host for open tabs. Verify a fictional signup before deploying the Forge Vault links. Test old and new demo links in both motion modes.
4. If necessary, restore the previous marketing Worker version and Forge Vault links before returning the new domains to the holding page. Preserve D1 and registration history.

The form collects requests only. It does not create accounts or send email. Test the Research demo by saving a reply, changing sources, opening Findings and checking the original citation. Reloading clears the sample findings.

## Reviewing requests

Use the D1 console with authorized account access. Keep results out of public files. Run the first query to review outstanding requests. After sending an invitation through the app, use the second query with the actual address.

    SELECT email, example, requested_at FROM beta_requests WHERE invited_at IS NULL ORDER BY requested_at;
    UPDATE beta_requests SET invited_at = CURRENT_TIMESTAMP WHERE email = 'replace@example.invalid';

## Rebrand regression checks

Run `node check-brand.mjs` from this directory and `node build/phase8e/check.mjs` from the repository root. For the full local preview use Wrangler 4.114.0 for Forge Vault so its runtime supports the configured compatibility date and video ranges.

Development review against 5bd994c on January 1, 2027 used the live marketing sites as the baseline. The app review was read-only. Research includes Conversations, Findings and Documents. The marketing demo keeps only sample findings in memory. The app's privacy page describes operator-hosted processing and optional third-party AI.

| Surface | Observed |
| --- | --- |
| Desktop web | Legacy scene, card and demo destinations resolved. Tested all five guided steps, checked four signup destinations and followed the last to the local form. Saved a sample finding, switched scopes and retrieved it. Reload cleared the demo. |
| iPhone 17 Simulator, iOS 26.3 Safari | Compared both sites, including the old and new scene links, guided demo entry, Research and beta layout. The direct scene link showed the fingerprint backdrop on iOS in both builds. Check motion on hardware separately. |
| Android 16 emulator, Chrome 152 | Compared both sites, saved a PDF finding, changed to Video and retrieved the original page 4 citation. Followed the scene link, used the keyboard and submitted one fictional request to local D1. |
| Limits | No iOS keyboard submission, physical devices, assistive speech, rotation or production changes tested. The marketing sites have no standalone app build. No native app, installed Stash or live account mutations were in scope. |

### Phase 11C local demo checks

The Research demo assembles one editable workshop plan from prepared sections in memory. Reloading clears it. The library map groups the same three sample sources by topic. Neither demo needs an account or model call.

1. Open `/#chat`. Save a PDF answer, switch to Entire library, save a comparison and choose Create document. Only saved findings should be checked initially. Deselect all and verify submission is disabled.
2. Select one or more findings and rename the plan. Verify the section text, distinct source count and citations. Open page 4 and return. Close and reopen the document, then edit it. Changing saved findings alone should leave the created plan intact.
3. Reload and create a plan directly. Three sample findings should be preselected.
4. Open `/#mind-map`. Search for “magnetic” and expect two details from different sources. Open the article and return. Switch to One video and search for “walnut” (two details). Switching back should restore “magnetic”. Check a nonsense query, clear it and test the branch controls.

Local coverage against 529bd6f included desktop creation, editing, reopening, citations and both searches, Android API 36 Chrome selection, PDF preview and keyboard search, and iPhone 17 Simulator iOS 26.3 Safari layout checks. Full iOS interaction, hardware, screen reader output and external video playback were not verified.

### Wordmark review

Use lowercase `send2note` in interface text and metadata. The connected-S wordmark in `public/send2note.svg` also ships as `../site/assets/send2note-wordmark.svg` so the Forge Vault tour works independently. Run `node SendToNote/check-brand.mjs` from the repository root after changing either copy. The local check covered the desktop tour through document creation and compared both mobile headers and beta branding on iPhone 17 Safari and Android API 36 Chrome.

### Phase 11D first-save demo

Open `/#first-save` directly or choose Try your first save under How it works or Private beta. The simulated routes use one sample article, no clipboard access, account, extension installation or device shortcut. The saved sample lasts until reload.

- Check Chrome extension → Open extension → Save article. Close the dialog and reopen from the beta panel. The note should still appear.
- Choose iPhone → Share → Save to send2note. Uncheck the note, save and verify it is absent.
- Choose Browser → Copy link → Add → Paste sample link → Save article. Ask about this article should select Article in Research. Save the finding and create a document with the article citation.
- Local checks covered desktop Chrome and iPhone simulations through Research, document creation, Android API 36 Chrome browser capture through Research and iPhone 17 Simulator Safari layout and route selection. Actual installed integrations and full iOS touch flow remain unverified.
