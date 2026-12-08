// 轻量版本化迁移：按文件名顺序执行 migrations/*.sql，记录到 schema_migrations 表。
// 幂等：已执行过的版本会跳过。应用启动时自动运行（在 createTables 之后、seed 之前）。
const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

const MIGRATIONS_DIR = path.join(__dirname, '..', '..', 'migrations');

const runMigrations = async () => {
    await pool.execute(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version VARCHAR(50) PRIMARY KEY,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    if (!fs.existsSync(MIGRATIONS_DIR)) return true;

    const files = fs.readdirSync(MIGRATIONS_DIR)
        .filter((f) => /^\d+_.*\.sql$/.test(f))
        .sort();

    for (const file of files) {
        const version = file.replace(/\.sql$/, '');
        const [applied] = await pool.execute(
            'SELECT version FROM schema_migrations WHERE version = ?',
            [version]
        );
        if (applied.length > 0) continue;

        // 简单情况：每个迁移文件只有若干条语句，用分号切分执行
        const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
        const statements = sql
            .split(';')
            .map((s) => s.replace(/^\s*--.*$/gm, '').trim())
            .filter((s) => s.length > 0);

        console.log(`  ⬆ 执行迁移 ${version}`);
        for (const statement of statements) {
            // 列已存在时跳过（重复执行安全）
            try {
                await pool.execute(statement);
            } catch (error) {
                if (error.code === 'ER_DUP_FIELDNAME' || error.code === 'ER_TABLE_EXISTS_ERROR') {
                    console.log(`    跳过已存在的结构: ${error.message}`);
                    continue;
                }
                throw error;
            }
        }
        await pool.execute('INSERT INTO schema_migrations (version) VALUES (?)', [version]);
    }
    return true;
};

module.exports = { runMigrations };
