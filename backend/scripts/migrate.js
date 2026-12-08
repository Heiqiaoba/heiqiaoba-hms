#!/usr/bin/env node
// 手动执行数据库迁移（应用启动时也会自动执行）
require('dotenv').config();
const { runMigrations } = require('../src/config/migrate');

runMigrations()
    .then(() => {
        console.log('✅ 数据库迁移完成');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ 数据库迁移失败:', error);
        process.exit(1);
    });
