# Search, sharing and audience metrics

The sitemap lists the homepage and /privacy. Homepage fragment destinations share the homepage social preview. Test #top, #why-we-build, #bioprint, #send2note, #workshop (legacy link), #sendtonote, #sendtonote-card, #sendtonote-demo, #hall, #portfolio, #send2note-card, #interactive-demo, #send2note-demo, #contact and #about in both normal and ?motion=off mode. Explicit navigation updates the address. Scrolling alone leaves the current link unchanged. Each demo copy button deliberately omits query parameters and retains the current host so local testing stays local.

Run `node build/phase8e/check.mjs` for metadata and endpoint checks. On localhost, filter the browser console for `[preview metric]`. No metrics are sent from preview pages. DNT and Global Privacy Control suppress collection.

On production, the same-origin /events endpoint writes only milestone name, initial viewport group and viewing mode plus a numeric count to the Cloudflare Workers Analytics Engine binding METRICS. No cookies, visitor IDs, full URLs, form values, or fictional health data are written to this dataset. Normal network requests still pass through Cloudflare. Confirm the account has Analytics Engine enabled before deployment. The local dry run checks binding configuration only.

Example Analytics Engine SQL for aggregate counts after release

```sql
SELECT blob1 AS milestone, blob2 AS layout, blob3 AS mode,
       SUM(_sample_interval * double1) AS page_loads
FROM forge_vault_events
WHERE timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY milestone, layout, mode
ORDER BY page_loads DESC
```

Each event counts at most once per loaded document. These are estimated page-load counts. Reloads can repeat them. They cannot establish unique people or the sequence of actions across visits. Direct links allow visitors to skip earlier scenes. Section views require at least half of the section or viewport after scrolling settles for 600 ms. Compact means up to 860 CSS pixels wide. Tour end means the fourth step appeared, including via Skip. Outbound and email clicks do not establish signups or sent messages.
