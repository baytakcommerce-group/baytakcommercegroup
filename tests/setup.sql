BEGIN;
CREATE TABLE IF NOT EXISTS baytak_orders(
 id text PRIMARY KEY,
 attempt text NOT NULL UNIQUE,
 fingerprint text NOT NULL,
 mode text NOT NULL CHECK(mode IN ('test','live')),
 market text NOT NULL CHECK(market IN ('US','GB')),
 currency text NOT NULL CHECK(currency IN ('USD','GBP')),
 cents integer NOT NULL CHECK(cents>0),
 customer jsonb NOT NULL,
 items jsonb NOT NULL,
 method text NOT NULL CHECK(method IN ('card','paypal','stripe')),
 provider_id text,redirect text,
 payment_id text,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','expired')),
 created timestamptz NOT NULL DEFAULT now(),
 paid_at timestamptz,
 UNIQUE(mode,market,method,provider_id),
 UNIQUE(mode,market,method,payment_id)
);
CREATE INDEX IF NOT EXISTS baytak_sales ON baytak_orders(mode,status,created);
CREATE TABLE IF NOT EXISTS baytak_limits(k text PRIMARY KEY,n int NOT NULL,until_at timestamptz NOT NULL);
REVOKE ALL ON baytak_orders,baytak_limits FROM PUBLIC;
COMMIT;

