BEGIN;
CREATE TABLE households (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE household_members (
 household_id uuid NOT NULL REFERENCES households(id) ON DELETE CASCADE,
 user_id text NOT NULL,
 role text NOT NULL CHECK (role IN ('owner','member')),
 PRIMARY KEY (household_id,user_id)
);
CREATE TABLE shopping_lists (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 household_id uuid NOT NULL REFERENCES households(id) ON DELETE CASCADE,
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
 budget_cents bigint NOT NULL CHECK (budget_cents BETWEEN 0 AND 100000000),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (household_id,id)
);
CREATE TABLE shopping_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 household_id uuid NOT NULL,
 list_id uuid NOT NULL,
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
 unit_price_cents bigint NOT NULL CHECK (unit_price_cents BETWEEN 0 AND 100000000),
 quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10000),
 selected boolean NOT NULL DEFAULT false,
 FOREIGN KEY (household_id,list_id) REFERENCES shopping_lists(household_id,id) ON DELETE CASCADE
);
CREATE INDEX household_members_user_idx ON household_members(user_id);
CREATE INDEX shopping_items_list_idx ON shopping_items(household_id,list_id);
COMMIT;
