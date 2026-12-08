const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { verifyGuestToken, verifyStaffToken, authorize } = require('../middleware/auth');
const { signGuestToken } = require('../utils/token');
const { isStrongPassword } = require('../utils/validators');
const Guest = require('../models/Guest');

const router = express.Router();

// ============================================
// GUEST LOGIN – WITH DEBUG LOGS
// ============================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;


        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const guest = await Guest.findByEmailWithPassword(email);

        if (!guest) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }


        if (!guest.password) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(password, guest.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }


        const token = signGuestToken(guest);

        delete guest.password;


        res.json({
            success: true,
            message: 'Login successful',
            token,
            guest: {
                id: guest.id,
                first_name: guest.first_name,
                last_name: guest.last_name,
                email: guest.email,
                phone: guest.phone
            }
        });
    } catch (error) {
        console.error('❌ Guest login error:', error);
        console.error('❌ Stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
});

// ============================================
// GET GUEST PROFILE – WITH DEBUG LOGS
// ============================================
router.get('/profile', verifyGuestToken, async (req, res) => {
    try {
        const guest = await Guest.findById(req.user.id);

        if (!guest) {
            return res.status(404).json({
                success: false,
                message: 'Guest not found'
            });
        }
        delete guest.password;
        res.json({
            success: true,
            data: guest
        });
    } catch (error) {
        console.error('❌ Error fetching guest profile:', error);
        console.error('❌ Stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
});

// ============================================
// GET GUEST RESERVATIONS – WITH DEBUG LOGS
// ============================================
router.get('/reservations', verifyGuestToken, async (req, res) => {
    try {
        const reservations = await Guest.getReservations(req.user.id);
        res.json({
            success: true,
            data: reservations
        });
    } catch (error) {
        console.error('❌ Error fetching guest reservations:', error);
        console.error('❌ Stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error fetching reservations',
            error: error.message
        });
    }
});

// ============================================
// GET GUEST INVOICES – WITH DEBUG LOGS
// ============================================
router.get('/invoices', verifyGuestToken, async (req, res) => {
    try {
        const invoices = await Guest.getInvoices(req.user.id);
        res.json({
            success: true,
            data: invoices
        });
    } catch (error) {
        console.error('❌ Error fetching guest invoices:', error);
        console.error('❌ Stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error fetching invoices',
            error: error.message
        });
    }
});

// ============================================
// ✅ NEW: GET GUEST FOOD ORDERS
// ============================================
router.get('/food-orders', verifyGuestToken, async (req, res) => {
    try {
        
        const [orders] = await pool.execute(`
            SELECT fo.*, 
                   COUNT(foi.id) as item_count,
                   GROUP_CONCAT(fi.name SEPARATOR ', ') as item_names
            FROM food_orders fo
            LEFT JOIN food_order_items foi ON fo.id = foi.order_id
            LEFT JOIN food_items fi ON foi.food_item_id = fi.id
            WHERE fo.guest_id = ?
            GROUP BY fo.id
            ORDER BY fo.created_at DESC
        `, [req.user.id]);

        // Get items for each order
        for (let order of orders) {
            const [items] = await pool.execute(`
                SELECT foi.*, fi.name as item_name
                FROM food_order_items foi
                JOIN food_items fi ON foi.food_item_id = fi.id
                WHERE foi.order_id = ?
            `, [order.id]);
            order.items = items;
        }


        res.json({
            success: true,
            data: orders
        });
    } catch (error) {
        console.error('❌ Error fetching guest food orders:', error);
        console.error('❌ Stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error fetching food orders',
            error: error.message
        });
    }
});

// ============================================
// UPDATE GUEST PROFILE
// ============================================
router.put('/profile', verifyGuestToken, async (req, res) => {
    try {
        const { first_name, last_name, phone, address, city, country } = req.body;
        const updated = await Guest.update(req.user.id, {
            first_name,
            last_name,
            phone,
            address,
            city,
            country
        });
        delete updated.password;
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: updated
        });
    } catch (error) {
        console.error('Error updating guest profile:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating profile'
        });
    }
});

// ============================================
// CHANGE GUEST PASSWORD
// ============================================
router.post('/change-password', verifyGuestToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }

        const guest = await Guest.findById(req.user.id);
        if (!guest || !guest.password) {
            return res.status(404).json({
                success: false,
                message: 'Guest not found or no password set'
            });
        }

        const isMatch = await bcrypt.compare(currentPassword, guest.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        if (!isStrongPassword(newPassword)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters with uppercase, lowercase, number and special character'
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await Guest.updatePassword(req.user.id, hashedPassword);

        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('Error changing guest password:', error);
        res.status(500).json({
            success: false,
            message: 'Error changing password'
        });
    }
});

// ============================================
// GUEST MESSAGES（客人留言）
// ============================================
router.get('/messages', verifyGuestToken, async (req, res) => {
    try {
        const [messages] = await pool.execute(
            'SELECT id, subject, content, is_read, created_at FROM guest_messages WHERE guest_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json({ success: true, data: messages });
    } catch (error) {
        console.error('Error fetching guest messages:', error);
        res.status(500).json({ success: false, message: 'Error fetching messages' });
    }
});

router.post('/messages', verifyGuestToken, async (req, res) => {
    try {
        const { subject, content } = req.body;
        if (!subject || !subject.trim() || !content || !content.trim()) {
            return res.status(400).json({ success: false, message: 'Subject and content are required' });
        }
        if (subject.length > 200) {
            return res.status(400).json({ success: false, message: 'Subject must be at most 200 characters' });
        }
        const [result] = await pool.execute(
            'INSERT INTO guest_messages (guest_id, subject, content) VALUES (?, ?, ?)',
            [req.user.id, subject.trim(), content.trim()]
        );
        res.status(201).json({ success: true, message: 'Message sent', data: { id: result.insertId } });
    } catch (error) {
        console.error('Error creating guest message:', error);
        res.status(500).json({ success: false, message: 'Error sending message' });
    }
});

// ============================================
// ADMIN: SET GUEST PASSWORD
// ============================================
router.post('/set-password', verifyStaffToken, authorize('admin', 'manager'), async (req, res) => {
    try {
        const { guestId, password } = req.body;

        if (!guestId || !password) {
            return res.status(400).json({
                success: false,
                message: 'Guest ID and password are required'
            });
        }

        const guest = await Guest.findById(guestId);
        if (!guest) {
            return res.status(404).json({
                success: false,
                message: 'Guest not found'
            });
        }

        if (!isStrongPassword(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters with uppercase, lowercase, number and special character'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await Guest.updatePassword(guestId, hashedPassword);

        res.json({
            success: true,
            message: 'Password set successfully'
        });
    } catch (error) {
        console.error('Error setting guest password:', error);
        res.status(500).json({
            success: false,
            message: 'Error setting password'
        });
    }
});

module.exports = router;
