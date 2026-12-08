// 轻量 requestId 中间件：为每个请求生成关联 ID，写入响应头与 req.log，
// 便于错误日志串联同一次请求。不引入额外依赖，生产环境可对接日志采集。
const crypto = require('crypto');

const isProduction = process.env.NODE_ENV === 'production';

const format = (level, message, meta) => {
    const entry = {
        time: new Date().toISOString(),
        level,
        msg: message,
        ...(meta || {})
    };
    return isProduction ? JSON.stringify(entry) : `[${entry.time}] ${level.toUpperCase()} ${message} ${meta ? JSON.stringify(meta) : ''}`;
};

const logger = {
    info: (msg, meta) => console.log(format('info', msg, meta)),
    warn: (msg, meta) => console.warn(format('warn', msg, meta)),
    error: (msg, meta) => console.error(format('error', msg, meta)),
    debug: (msg, meta) => {
        if (process.env.LOG_LEVEL === 'debug') console.log(format('debug', msg, meta));
    }
};

const requestId = (req, res, next) => {
    const id = req.headers['x-request-id'] || crypto.randomUUID();
    req.requestId = id;
    req.log = {
        info: (msg, meta) => logger.info(msg, { requestId: id, ...meta }),
        warn: (msg, meta) => logger.warn(msg, { requestId: id, ...meta }),
        error: (msg, meta) => logger.error(msg, { requestId: id, ...meta }),
        debug: (msg, meta) => logger.debug(msg, { requestId: id, ...meta })
    };
    res.setHeader('x-request-id', id);
    next();
};

module.exports = { requestId, logger };
