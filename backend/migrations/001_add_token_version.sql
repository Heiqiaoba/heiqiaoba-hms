-- 为员工/访客表增加 token_version，用于改密后使旧令牌失效
ALTER TABLE users ADD COLUMN token_version INT NOT NULL DEFAULT 0;
ALTER TABLE guests ADD COLUMN token_version INT NOT NULL DEFAULT 0;
