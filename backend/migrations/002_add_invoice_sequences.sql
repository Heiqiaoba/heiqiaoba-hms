-- 发票号按日原子递增序列表（避免并发撞 UNIQUE 约束）
CREATE TABLE IF NOT EXISTS invoice_sequences (
    seq_date DATE PRIMARY KEY,
    next_value INT NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
