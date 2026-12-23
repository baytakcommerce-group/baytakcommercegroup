BEGIN;
ALTER TABLE baytak_orders DROP CONSTRAINT IF EXISTS baytak_orders_cents_check;
ALTER TABLE baytak_orders ADD CONSTRAINT baytak_orders_cents_check CHECK(cents>=0);
ALTER TABLE baytak_orders DROP CONSTRAINT IF EXISTS baytak_orders_method_check;
ALTER TABLE baytak_orders ADD CONSTRAINT baytak_orders_method_check CHECK(method IN ('paypal','stripe','card','free'));
ALTER TABLE baytak_orders
 ADD COLUMN IF NOT EXISTS stage text NOT NULL DEFAULT 'pending',
 ADD COLUMN IF NOT EXISTS tracking text,
 ADD COLUMN IF NOT EXISTS reserved_until timestamptz,
 ADD COLUMN IF NOT EXISTS held boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS refunded int NOT NULL DEFAULT 0,
 ADD COLUMN IF NOT EXISTS breakdown jsonb;
UPDATE baytak_orders SET stage='processing' WHERE status='paid' AND stage='pending';
UPDATE baytak_orders SET stage='expired' WHERE status='expired' AND stage='pending';
CREATE TABLE IF NOT EXISTS bt_inventory(
 mode text CHECK(mode in ('test','live')),market text CHECK(market in ('GB','US')),sku text,
 available int NOT NULL CHECK(available>=0),PRIMARY KEY(mode,market,sku));
CREATE TABLE IF NOT EXISTS bt_events(
 event_key text PRIMARY KEY,order_id text REFERENCES baytak_orders(id),kind text NOT NULL,
 actor text NOT NULL,created timestamptz DEFAULT now(),handled timestamptz);
CREATE TABLE IF NOT EXISTS bt_refunds(
 id uuid PRIMARY KEY,order_id text REFERENCES baytak_orders(id),cents int NOT NULL CHECK(cents>0),
 state text NOT NULL DEFAULT 'requested',remote_id text UNIQUE,actor text NOT NULL,created timestamptz DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS bt_refund_open ON bt_refunds(order_id) WHERE state in ('requested','pending');
CREATE INDEX IF NOT EXISTS bt_expiry ON baytak_orders(mode,reserved_until) WHERE held;
CREATE INDEX IF NOT EXISTS bt_recent ON baytak_orders(mode,created DESC);
CREATE INDEX IF NOT EXISTS bt_provider ON baytak_orders(mode,method,provider_id);
CREATE INDEX IF NOT EXISTS bt_order_events ON bt_events(order_id,created DESC);
CREATE INDEX IF NOT EXISTS bt_limits_expiry ON baytak_limits(until_at);
CREATE INDEX IF NOT EXISTS bt_refund_order ON bt_refunds(order_id);
REVOKE ALL ON bt_inventory,bt_events,bt_refunds FROM PUBLIC;
COMMIT;
