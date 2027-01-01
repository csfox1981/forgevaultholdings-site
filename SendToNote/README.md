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
