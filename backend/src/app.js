const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { initializeDatabase } = require('./config/initDatabase');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const guestRoutes = require('./routes/guestRoutes');
const roomRoutes = require('./routes/roomRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const housekeepingRoutes = require('./routes/housekeepingRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');
const reportRoutes = require('./routes/reportRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const emailRoutes = require('./routes/emailRoutes');
const guestAuthRoutes = require('./routes/guestAuthRoutes');
const foodRoutes = require('./routes/foodRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// requestId 中间件：必须在路由之前，让所有请求都带关联 ID
const { requestId } = require('./middleware/requestId');
app.use(requestId);

// ============================================
// Security middleware
// ============================================
app.use(helmet({
    // The API is called from the React app on another origin
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));

// Limit brute-force attempts on both login endpoints
// (relaxed in development so testing is not annoying)
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: isProduction ? 10 : 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Please try again in 15 minutes.'
    }
});
app.use('/api/auth/login', loginLimiter);
app.use('/api/guest/login', loginLimiter);

// ============================================
// Body parsing
// ============================================
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ============================================
// Database
// ============================================
let dbReady = false;
initializeDatabase().then(success => {
    dbReady = success;
    if (!success) {
        console.warn('⚠️ Database initialization had issues; health check will report degraded');
    }
});

// ============================================
// Health check：liveness（进程存活，不查依赖）/ readiness（查 DB）/ 兼容旧 /health
// ============================================
const { pool } = require('./config/db');

// liveness：只要进程能响应就 200，DB 抖动不应导致编排器误重启
app.get('/api/health/live', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// readiness：真正 SELECT 1 探库，DB 不可用才 503
app.get('/api/health/ready', async (req, res) => {
    try {
        await pool.execute('SELECT 1');
        res.json({ status: 'ready', timestamp: new Date().toISOString() });
    } catch (error) {
        res.status(503).json({ status: 'not_ready', message: 'Database unavailable', timestamp: new Date().toISOString() });
    }
});

// 兼容旧探针与脚本：沿用原来的语义（DB 未就绪返回 503）
app.get('/api/health', (req, res) => {
    if (!dbReady) {
        return res.status(503).json({
            status: 'degraded',
            message: 'Database not ready',
            timestamp: new Date().toISOString()
        });
    }
    res.json({
        status: 'OK',
        message: 'HeiQiaoBa HMS API is running',
        timestamp: new Date().toISOString()
    });
});

// ============================================
// Routes
// ============================================
app.use('/api/auth', authRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/housekeeping', housekeepingRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/guest', guestAuthRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 handler (must come before the error handler)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found'
    });
});

// Error handling middleware (must be last)
app.use(errorHandler);

module.exports = app;