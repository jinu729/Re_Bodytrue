-- Apply manually to a backed-up development DB, AFTER password-column migration.
-- Check actual table names/case, current indexes and collation via SHOW CREATE TABLE.
-- No existing data is deleted or silently merged. Stop if either check returns rows.
SELECT COUNT(*) AS duplicate_count FROM (SELECT LOWER(TRIM(USER_EMAIL)) FROM USER WHERE USER_EMAIL IS NOT NULL GROUP BY LOWER(TRIM(USER_EMAIL)) HAVING COUNT(*) > 1) AS duplicates;
SELECT COUNT(*) AS duplicate_count FROM (SELECT LOWER(TRIM(TR_EMAIL)) FROM TRAINER WHERE TR_EMAIL IS NOT NULL GROUP BY LOWER(TRIM(TR_EMAIL)) HAVING COUNT(*) > 1) AS duplicates;
-- Run the following statements only after reviewing duplicate groups and confirming counts are zero.
-- Preserve legacy administrator IDs; normalise existing email identifiers before indexing.
UPDATE USER SET USER_EMAIL = LOWER(TRIM(USER_EMAIL)) WHERE USER_EMAIL IS NOT NULL;
UPDATE TRAINER SET TR_EMAIL = LOWER(TRIM(TR_EMAIL)) WHERE TR_EMAIL IS NOT NULL;
ALTER TABLE USER ADD UNIQUE INDEX uq_auth_user_email (USER_EMAIL);
ALTER TABLE TRAINER ADD UNIQUE INDEX uq_auth_trainer_email (TR_EMAIL);
-- Uniqueness is per role/table, not across the two roles. DDL can implicitly commit.
