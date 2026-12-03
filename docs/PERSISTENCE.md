# Persistence foundation — pending integration

Migration 0001 defines household, membership, list and item relationships. It is intentionally not applied to any live database yet. The composite foreign key prevents attaching an item to a list in another household. This does not replace authorization.

Before deployment: create isolated preview database; add Better Auth schema and foreign key from household_members.user_id to the authenticated user table; review migrations; implement verified session extraction and membership-scoped SQL for every read/write; use transactions for household creation and cart replacement; test against actual PostgreSQL with two users. The pure policy tests are not end-to-end IDOR tests.

No public persistence endpoints are exposed by this change. Do not apply the migration to production before review. 
