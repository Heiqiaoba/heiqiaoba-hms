// 统一错误处理：结构化日志 + requestId 回传，便于排障串联
const errorHandler = (err, req, res, next) => {
    const rid = req.requestId || null;
    if (req.log) {
        req.log.error('Unhandled error', { code: err.code, name: err.name, message: err.message });
    } else {
        console.error('Error:', err);
    }

    const withRid = (body) => ({ ...body, ...(rid ? { requestId: rid } : {}) });

    // MySQL errors
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json(withRid({ success: false, message: 'Duplicate entry found', code: err.code }));
    }
    if (err.code === 'ER_NO_REFERENCED_ROW') {
        return res.status(400).json(withRid({ success: false, message: 'Referenced record not found', code: err.code }));
    }
    if (err.code === 'ER_ROW_IS_REFERENCED') {
        return res.status(400).json(withRid({ success: false, message: 'Record is referenced and cannot be deleted', code: err.code }));
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json(withRid({ success: false, message: 'Invalid token' }));
    }
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json(withRid({ success: false, message: 'Token expired' }));
    }

    // Validation errors
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        return res.status(400).json(withRid({ success: false, message }));
    }

    // Default error：生产环境不暴露内部错误细节与 stack
    res.status(err.statusCode || 500).json(withRid({
        success: false,
        message: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : (err.message || 'Internal server error'),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }));
};

module.exports = errorHandler;
