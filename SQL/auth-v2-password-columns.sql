-- BodyTrue 2.0: review and back up the local database before running manually.
-- Verify table name case and existing NULL/default constraints against SHOW CREATE TABLE.
-- Historical schema uses USER and TRAINER; adapt case to the actual local schema.
ALTER TABLE `USER` MODIFY COLUMN `USER_PWD` VARCHAR(255) NULL;
ALTER TABLE `TRAINER` MODIFY COLUMN `TR_PWD` VARCHAR(255) NULL;
-- This migration expands column capacity only. It does not convert or reset existing passwords.
