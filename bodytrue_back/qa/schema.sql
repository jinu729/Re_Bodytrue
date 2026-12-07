CREATE TABLE user (
 user_no INT NOT NULL AUTO_INCREMENT PRIMARY KEY, user_email VARCHAR(50), user_pwd VARCHAR(30),
 user_name VARCHAR(30), user_sex CHAR(1), user_addno VARCHAR(30), user_add1 VARCHAR(50), user_add2 VARCHAR(50),
 user_tel VARCHAR(30), user_auth INT NOT NULL DEFAULT 1, user_ban BOOLEAN NOT NULL DEFAULT 0,
 user_social INT NOT NULL DEFAULT 0
);
CREATE TABLE trainer (
 tr_no INT NOT NULL AUTO_INCREMENT PRIMARY KEY, tr_email VARCHAR(50), tr_pwd VARCHAR(30),
 tr_name VARCHAR(30), tr_sex CHAR(1), tr_addno VARCHAR(30), tr_add1 VARCHAR(50), tr_add2 VARCHAR(50),
 tr_tel VARCHAR(30), tr_admit INT NOT NULL DEFAULT 0, tr_ban INT NOT NULL DEFAULT 0, tr_cnt INT NOT NULL DEFAULT 0
);
