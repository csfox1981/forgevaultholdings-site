# SendToNote marketing

This folder is a separate Cloudflare Worker. Run all commands from this directory. The parent project deploys a different site. Only public/ is served. The Groups example uses fictional members and public video thumbnails.

## Local preview

Use Node 22 and Wrangler 4.86 or newer. The development database is local.

    npx wrangler d1 migrations apply BETA --local
    npx wrangler dev --local --port 8797

Open http://127.0.0.1:8797/#beta or follow “Request beta access” from the Forge Vault preview at http://127.0.0.1:4325/#sendtonote. Use fictional details. The optional answer is limited to 180 characters. Repeat requests keep the original answer and invitation status.

## First production release

The production BETA binding points to sendtonote-beta. The D1 console was used to apply and record 0001_beta.sql and 0002_beta_example.sql in d1_migrations. Do not recreate the database or replay these files. For future migrations, check pending files with authorized D1 access before applying them.

1. Run the dry run below from this directory. Verify BETA, SIGNUPS and ASSETS. Review untracked public files before uploading. The four unused design assets are excluded by public/.assetsignore.
2. On launch approval, transfer only sendtonote.com and www.sendtonote.com from sendtonote-holding to sendtonote-marketing. Check the existing domain assignments before confirming any replacements. Leave the .app and send2note domains unchanged. Remove the transferred names from the holding configuration before redeploying that Worker.
3. Verify the apex, the www redirect including /#beta, HTTPS and the privacy link. If signup fails, restore both .com hosts to sendtonote-holding and keep D1 intact. Keep the private beta link until sign-in at https://sendtonote.app/ is ready.

    npx wrangler deploy --dry-run

After launch approval, the release command is `npx wrangler deploy`.

Verify https://sendtonote.com/#beta and test the public form before releasing the Forge Vault links. Check that the signup appears in the private D1 console. The form collects requests only. It does not create accounts or send email.

## Reviewing requests

Use the D1 console with authorized account access. Keep results out of public files. Run the first query to review outstanding requests. After sending an invitation through the app, use the second query with the actual address.

    SELECT email, example, requested_at FROM beta_requests WHERE invited_at IS NULL ORDER BY requested_at;
    UPDATE beta_requests SET invited_at = CURRENT_TIMESTAMP WHERE email = 'replace@example.invalid';
