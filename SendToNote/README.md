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

Use lowercase `send2note` in interface text and metadata. Use the bookmark 2 for the favicon and in-app icon. The legacy connected-s.svg URLs serve the same icon for old tabs. The bookmark wordmark in `public/send2note.svg` also ships as `../site/assets/send2note-wordmark.svg` so the Forge Vault tour works independently. Run `node SendToNote/check-brand.mjs` from the repository root after changing either copy. The local check covered the desktop tour through document creation and compared both mobile headers and beta branding on iPhone 17 Safari and Android API 36 Chrome.

### Phase 11D first-save demo

Open `/#first-save` directly or choose Try your first save under How it works or Private beta. The simulated routes use one sample article, no clipboard access, account, extension installation or device shortcut. The saved sample lasts until reload.

- Check Chrome extension → Open extension → Save article. Close the dialog and reopen from the beta panel. The note should still appear.
- Choose iPhone → Share → Save to send2note. Uncheck the note, save and verify it is absent.
- Choose Browser → Copy link → Add → Paste sample link → Save article. Ask about this article should select Article in Research. Save the finding and create a document with the article citation.
- Local checks covered desktop Chrome and iPhone simulations through Research, document creation, Android API 36 Chrome browser capture through Research and iPhone 17 Simulator Safari layout and route selection. Actual installed integrations and full iOS touch flow remain unverified.

### Phase 11E beta registration

Run local migrations before starting Wrangler. Restart Wrangler after changing bindings. In another terminal run `node beta-report.mjs` from this directory with Node 22.13+ and open http://127.0.0.1:8798/. When using a custom Wrangler state directory pass its path as the first argument, e.g. `node beta-report.mjs /private/tmp/s2n-review/db`. The read-only report uses the local Wrangler SQLite layout and expects exactly one D1 database. It stays outside the deployed assets. Refresh after a test signup. Migration 0003 was applied to production on 2027-01-02 UTC.

For the production-backed report, use Node 22.13+ with the repository's Wrangler installation and a local Wrangler login with D1 access. From the repository root run `node SendToNote/beta-report.mjs --production` and open http://127.0.0.1:8798/?days=7. Verify the **Production D1** label. Stop the previous report before switching modes. The command without `--production` still uses local test data. Neither mode needs a public analytics endpoint.

The production process runs two fixed SELECT queries through Wrangler. The browser receives aggregate counts only. A dashboard left open refreshes every five minutes. Date filters reuse a snapshot for up to one minute and Refresh requests fresh data. A failed query returns an unavailable page that retries after one minute. The totals use beta_requests, including users who opted out of event tracking. Registered and awaiting invite are independent of the selected UTC window. Tracked conversions use beta_counts only. Run `node SendToNote/check-report.mjs` to exercise the ranges with synthetic records.

The daily UTC totals in beta_counts have no visitor or registration key. Each page load counts each client event at most once. A view means half the email field became visible or someone interacted with the form. Starts include attempts to submit a blank form. The first beta link click counts once. The last access link before starting gets credit for registration. A recognized Forge Vault referrer sets the default entry, otherwise direct/other applies. No raw URLs, IPs, email addresses or answers are written to counters. The two IP-based rate limits are independent. DNT and GPC suppress measurement without blocking requests.

Only successful new inserts contribute to the conversion numerator. Repeat requests return the same message. Counts are best effort and can be affected by blocked requests, bots, retries, opt-outs and date boundaries. Use the registration table for actual invitation operations. For aggregate reporting in a deployed D1 console use:

    SELECT day, entry, event, SUM(total) AS events
    FROM beta_counts WHERE day >= date('now','-6 days')
    GROUP BY day, entry, event ORDER BY day DESC, entry, event;

Run `node check-beta.mjs` to test with in-memory migrations. The counter-unavailable warning is intentional. In local QA, submit one fictional email twice, verify one new and one repeat, test invalid input, open a demo from confirmation and check the report. Desktop and iPhone 17 simulator Safari layouts and Android Chrome keyboard submission, correction, repeat handling and onboarding were checked locally. Production registration, repeat submission and event counting were verified with a temporary synthetic registration and the test data was removed. Full iOS keyboard submission and assistive speech remain untested.

### Demo conversion reporting

For a second local report alongside production, run `BETA_PREVIEW=1 node beta-report.mjs /private/tmp/s2n-review/db` from SendToNote with the same test state directory as Wrangler. Open http://127.0.0.1:8801/. Keep the local Forge Vault and marketing origins on 127.0.0.1 ports 4325 and 8797. Wrangler's dev host setting prevents rewriting requests to the production domain during origin checks.

- Count the first playing and ended events per video per page. Seeking to the end can trigger an end. The first-save example counts the capture action and saving the sample. The guided tour counts entering steps 1 and 7.
- The last demo started before form input gets credit for a successful new insertion. Forge Vault appends a fixed via label to its beta links. Shared links, blocked events and UTC boundaries can separate starts from signups. Demo credit and entry point credit describe the same registrations. Never sum them.
- Recheck by playing each video through its ending, trying the save flow and reaching step 7 on Forge Vault. Follow the access links using distinct example.invalid addresses. Each journey should add one start, one end and one credited new signup. A repeat email should add no new signup. DNT or GPC should suppress the counters.
- Activation requires the app backend to supply verified totals. Reserve one beta_counts row per UTC day with event activated and entry app. The trusted producer must count each invited account on its first successful sign-in only, including across sign-in providers. Replace the day's total on retry. Supply a zero for a verified empty day and omit unknown days. The public endpoint rejects activation events. The report shows coverage and never infers sign-ins from invitations or link clicks.
