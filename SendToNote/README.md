# SendToNote marketing

This folder is a separate Cloudflare Worker. Run all commands from this directory. The parent project deploys a different site. Only public/ is served. The Groups example uses fictional members and public video thumbnails.

## Local preview

Use Node 22 and Wrangler 4.86 or newer. The development database is local.

    npx wrangler d1 migrations apply BETA --local
    npx wrangler dev --local --port 8797

## First production release

Check that the intended Cloudflare account holds sendtonote.com and that the apex can be assigned to this Worker. Verify the Open app destination at https://sendtonote.app/ before release. Create the dedicated database once, or use the existing sendtonote-beta database if already provisioned.

    npx wrangler d1 create sendtonote-beta

Replace the all-zero database_id in wrangler.toml with the production ID. Verify the binding and domain, then run the following on approved release.

    npx wrangler d1 migrations apply BETA --remote
    npx wrangler deploy --dry-run
    npx wrangler deploy

Test the public form after deployment. Check that the signup appears in the private D1 console. The form collects requests only. It does not create accounts or send email.

## Reviewing requests

Use the D1 console with authorized account access. Keep results out of public files. Run the first query to review outstanding requests. After sending an invitation through the app, use the second query with the actual address.

    SELECT email, requested_at FROM beta_requests WHERE invited_at IS NULL ORDER BY requested_at;
    UPDATE beta_requests SET invited_at = CURRENT_TIMESTAMP WHERE email = 'replace@example.invalid';
