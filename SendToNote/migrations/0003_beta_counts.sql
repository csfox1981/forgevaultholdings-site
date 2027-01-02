-- UTC totals only. No visitor identifier or key linking to beta_requests.
CREATE TABLE beta_counts (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  entry TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, event, entry)
) WITHOUT ROWID;
