# Persistence foundation — pending integration

Migration 0001 defines household, membership, list and item relationships. It is intentionally not applied to any live database yet. The composite foreign key prevents attaching an item to a list in another household. This does not replace authorization.

Before deployment: create isolated preview database; add Better Auth schema and foreign key from household_members.user_id to the authenticated user table; review migrations; implement verified session extraction and membership-scoped SQL for every read/write; use transactions for household creation and cart replacement; test against actual PostgreSQL with two users. The pure policy tests are not end-to-end IDOR tests.

No public persistence endpoints are exposed by this change. Do not apply the migration to production before review. 

Migration 0002 enables RLS with no policies and grants no access. This protects
against accidental CRUD grants to non-owner roles before the authenticated
membership model exists. It does not create a per-family access policy.
Use a non-owner, non-BYPASSRLS runtime when verified-session policies are added.
The migration owner remains able to run schema changes and seed fixtures.

The PostgreSQL CI job applies both migrations and checks that two synthetic
family roles see no rows despite fixture CRUD grants. It also checks the
composite key and rolls back the test data, functions and roles.
