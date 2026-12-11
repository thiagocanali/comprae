\set ON_ERROR_STOP on
BEGIN;

INSERT INTO households (id,name) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Family A'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','Family B');
INSERT INTO household_members (household_id,user_id,role) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','fixture-a','owner'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','fixture-b','owner');
INSERT INTO shopping_lists (id,household_id,name,budget_cents) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','A list',100),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','B list',100);
INSERT INTO shopping_items (household_id,list_id,name,unit_price_cents,quantity) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','A item',20,1),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','B item',20,1);

DO $$
BEGIN
  BEGIN
    INSERT INTO shopping_items (household_id,list_id,name,unit_price_cents,quantity)
    VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','Invalid',20,1);
    RAISE EXCEPTION 'Cross-family reference was accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
END $$;

CREATE ROLE comprae_fixture_a LOGIN NOBYPASSRLS;
CREATE ROLE comprae_fixture_b LOGIN NOBYPASSRLS;
-- Deliberately grant CRUD to prove default denial is due to RLS.
GRANT SELECT, INSERT, UPDATE, DELETE ON households, household_members, shopping_lists, shopping_items
TO comprae_fixture_a, comprae_fixture_b;

CREATE FUNCTION pg_temp.assert_household_default_deny() RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  target_table regclass;
  visible_rows bigint;
BEGIN
  FOREACH target_table IN ARRAY ARRAY['households','household_members','shopping_lists','shopping_items']::regclass[] LOOP
    IF NOT row_security_active(target_table) THEN RAISE EXCEPTION 'RLS inactive on %', target_table; END IF;
    EXECUTE format('SELECT count(*) FROM %s', target_table) INTO visible_rows;
    IF visible_rows <> 0 THEN RAISE EXCEPTION 'Unexpected rows on %', target_table; END IF;
    EXECUTE format('DELETE FROM %s', target_table);
    GET DIAGNOSTICS visible_rows = ROW_COUNT;
    IF visible_rows <> 0 THEN RAISE EXCEPTION 'Unexpected deletion on %', target_table; END IF;
  END LOOP;
  BEGIN
    INSERT INTO households(name) VALUES ('Runtime write');
    RAISE EXCEPTION 'Runtime insert was accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;

SET LOCAL ROLE comprae_fixture_a;
SELECT pg_temp.assert_household_default_deny();
SET LOCAL ROLE comprae_fixture_b;
SELECT pg_temp.assert_household_default_deny();
RESET ROLE;
ROLLBACK;

DO $$
BEGIN
  IF EXISTS (SELECT FROM households) OR to_regrole('comprae_fixture_a') IS NOT NULL OR to_regrole('comprae_fixture_b') IS NOT NULL THEN
    RAISE EXCEPTION 'Fixture rollback failed';
  END IF;
END $$;
