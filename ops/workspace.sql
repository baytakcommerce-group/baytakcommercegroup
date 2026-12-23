BEGIN;
CREATE TABLE IF NOT EXISTS bt_panel(
 mode text NOT NULL CHECK(mode IN ('test','live')),
 section text NOT NULL, id text NOT NULL, data jsonb NOT NULL,
 revision integer NOT NULL DEFAULT 1, archived boolean NOT NULL DEFAULT false,
 editor text NOT NULL, updated timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(mode,section,id)
);
CREATE INDEX IF NOT EXISTS bt_panel_active ON bt_panel(mode,section) WHERE NOT archived;
CREATE TABLE IF NOT EXISTS bt_changes(
 seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,mode text NOT NULL,
 section text NOT NULL,id text NOT NULL,operation text NOT NULL,actor text NOT NULL,
 changed timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON bt_panel, bt_changes FROM PUBLIC;
COMMIT;
