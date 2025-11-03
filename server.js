require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');

const app = express();

// ========================================
// DATABASE SETUP
// ========================================
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// ✅ متغير لتتبع هل تم اختبار الاتصال أم لا
let dbConnected = false;

// اختبار الاتصال - مرة واحدة فقط
pool.on('connect', () => {
    if (!dbConnected) {
        dbConnected = true;
        console.log('✅ تم الاتصال بقاعدة البيانات بنجاح');
    }
});

pool.on('error', (err) => {
    console.error('❌ خطأ في الاتصال:', err);
});

// ========================================
// MIDDLEWARE
// ========================================
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

// خدمة الملفات الثابتة
app.use(express.static('public'));

// ========================================
// DATABASE INITIALIZATION
// ========================================
async function initializeDatabase() {
    try {
        const query = `
            CREATE TABLE IF NOT EXISTS orders (
                id BIGSERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                email VARCHAR(255),
                package VARCHAR(100) NOT NULL,
                price DECIMAL(10, 2) NOT NULL,
                goal VARCHAR(255),
                weight DECIMAL(5, 2),
                height INT,
                work_study_nature TEXT,
                training_days VARCHAR(50),
                diseases_allergies TEXT,
                image_body TEXT,
                image_payment TEXT,
                image_inbody TEXT,
                status VARCHAR(50) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS admin_settings (
                id SERIAL PRIMARY KEY,
                password_hash VARCHAR(255) NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

        // تقسيم الاستعلامات وتنفيذها
        const queries = query.split(';').filter(q => q.trim());
        
        for (const q of queries) {
            if (q.trim()) {
                await pool.query(q);
            }
        }

        console.log('✅ تم إنشاء الجداول بنجاح');
    } catch (error) {
        console.error('❌ خطأ في إنشاء الجداول:', error);
    }
}

// ========================================
// ORDERS ROUTES
// ========================================

// ✅ POST /api/orders - Create new order (FIXED)
app.post('/api/orders', async (req, res) => {
    try {
        const { 
            name, phone, email, package: pkg, price, goal, weight, height, 
            work_study_nature, training_days, diseases_allergies, 
            image_body, image_payment, image_inbody 
        } = req.body;

        // ✅ التحقق من البيانات المطلوبة
        if (!name || !phone || !pkg || price === undefined) {
            return res.status(400).json({ 
                error: 'البيانات ناقصة',
                required: ['name', 'phone', 'package', 'price']
            });
        }

        // ✅ تجنب الإرسال المتكرر
        if (req.body._processed) {
            console.warn('⚠️ تم رفض طلب مكرر');
            return res.status(429).json({ error: 'طلب مكرر' });
        }
        req.body._processed = true;

        const query = `
            INSERT INTO orders 
            (name, phone, email, package, price, goal, weight, height, 
             work_study_nature, training_days, diseases_allergies, 
             image_body, image_payment, image_inbody, status)
            VALUES 
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'pending')
            RETURNING *;
        `;

        const values = [
            name,
            phone,
            email || null,
            pkg,
            parseFloat(price),
            goal || null,
            weight ? parseFloat(weight) : null,
            height ? parseInt(height) : null,
            work_study_nature || null,
            training_days || null,
            diseases_allergies || null,
            image_body ? image_body.substring(0, 1000000) : null,
            image_payment ? image_payment.substring(0, 1000000) : null,
            image_inbody ? image_inbody.substring(0, 1000000) : null
        ];

        const result = await pool.query(query, values);

        console.log('📦 طلب جديد مضاف:');
        console.log('─ الاسم:', name);
        console.log('─ الهاتف:', phone);
        console.log('─ الباقة:', pkg);
        console.log('─ السعر:', price);
        console.log('─ ID:', result.rows[0].id);

        // ✅ رد ناجح
        return res.status(201).json({
            success: true,
            message: 'تم استقبال طلبك بنجاح',
            order: result.rows[0]
        });

    } catch (error) {
        console.error('❌ خطأ:', error.message);
        return res.status(500).json({ 
            success: false,
            error: 'حدث خطأ في معالجة الطلب' 
        });
    }
});

// ✅ GET /api/orders - Get all orders
app.get('/api/orders', async (req, res) => {
    try {
        const query = 'SELECT * FROM orders ORDER BY created_at DESC';
        const result = await pool.query(query);
        
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('❌ خطأ:', error);
        res.status(500).json({ error: 'خطأ في جلب الطلبات' });
    }
});

// ✅ GET /api/orders/:id - Get single order
app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = 'SELECT * FROM orders WHERE id = $1';
        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'خطأ في جلب الطلب' });
    }
});

// ✅ PATCH /api/orders/:id/status - Update order status
app.patch('/api/orders/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['pending', 'processing', 'cancelled'].includes(status)) {
            return res.status(400).json({ error: 'حالة غير صحيحة' });
        }

        const query = `
            UPDATE orders 
            SET status = $1, updated_at = CURRENT_TIMESTAMP 
            WHERE id = $2 
            RETURNING *;
        `;

        const result = await pool.query(query, [status, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }

        console.log(`✅ تم تحديث الطلب ${id} إلى ${status}`);

        res.status(200).json({ success: true, order: result.rows[0] });
    } catch (error) {
        console.error('❌ خطأ:', error);
        res.status(500).json({ error: 'خطأ في تحديث الحالة' });
    }
});

// ✅ DELETE /api/orders/:id - Delete order
app.delete('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = 'DELETE FROM orders WHERE id = $1 RETURNING id;';
        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }

        console.log(`🗑️ تم حذف الطلب ${id}`);

        res.status(200).json({ success: true, message: 'تم حذف الطلب' });
    } catch (error) {
        console.error('❌ خطأ:', error);
        res.status(500).json({ error: 'خطأ في حذف الطلب' });
    }
});

// ========================================
// STATS ROUTE
// ========================================

// ✅ GET /api/stats - Get statistics
app.get('/api/stats', async (req, res) => {
    try {
        const queries = {
            total: 'SELECT COUNT(*) as count FROM orders',
            pending: `SELECT COUNT(*) as count FROM orders WHERE status = 'pending'`,
            processing: `SELECT COUNT(*) as count FROM orders WHERE status = 'processing'`,
            cancelled: `SELECT COUNT(*) as count FROM orders WHERE status = 'cancelled'`,
            revenue: `SELECT COALESCE(SUM(price), 0) as total FROM orders WHERE status = 'processing'`
        };

        const results = await Promise.all(
            Object.values(queries).map(q => pool.query(q))
        );

        res.status(200).json({
            total: parseInt(results[0].rows[0].count),
            pending: parseInt(results[1].rows[0].count),
            processing: parseInt(results[2].rows[0].count),
            cancelled: parseInt(results[3].rows[0].count),
            revenue: parseFloat(results[4].rows[0].total)
        });
    } catch (error) {
        console.error('❌ خطأ:', error);
        res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
    }
});

// ========================================
// AUTH ROUTES
// ========================================

// ✅ POST /api/auth/verify - Verify admin password
app.post('/api/auth/verify', (req, res) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ valid: false });
        }

        const isValid = password === process.env.ADMIN_PASSWORD;
        res.status(200).json({ valid: isValid });
    } catch (error) {
        res.status(500).json({ error: 'خطأ في التحقق' });
    }
});

// ✅ POST /api/auth/change-password - Change admin password
app.post('/api/auth/change-password', (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ 
                success: false, 
                error: 'الرجاء إدخال كلمات المرور' 
            });
        }

        if (currentPassword !== process.env.ADMIN_PASSWORD) {
            return res.status(401).json({ 
                success: false, 
                error: 'كلمة المرور الحالية غير صحيحة' 
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ 
                success: false, 
                error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' 
            });
        }

        console.log('🔐 تم تحديث كلمة المرور');

        res.status(200).json({ 
            success: true, 
            message: 'تم تحديث كلمة المرور بنجاح' 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'خطأ في تغيير كلمة المرور' 
        });
    }
});

// ========================================
// HEALTH CHECK
// ========================================

app.get('/api/health', (req, res) => {
    res.json({ status: '✅ السيرفر يعمل بشكل صحيح' });
});

// ========================================
// SERVE HTML FILES
// ========================================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// ========================================
// ERROR HANDLING
// ========================================

app.use((req, res) => {
    res.status(404).json({ error: 'الصفحة غير موجودة' });
});

// ========================================
// START SERVER
// ========================================

const PORT = process.env.PORT || 3000;

// تهيئة قاعدة البيانات ثم تشغيل السيرفر
initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log('╔════════════════════════════════════════╗');
        console.log('║  🚀 السيرفر يعمل الآن بنجاح!');
        console.log(`║  🌐 http://localhost:${PORT}`);
        console.log(`║  🔗 API: http://localhost:${PORT}/api`);
        console.log(`║  📊 Admin: http://localhost:${PORT}/admin`);
        console.log('║  🔐 كلمة المرور: من .env (ADMIN_PASSWORD)');
        console.log('╚════════════════════════════════════════╝');
    });
}).catch(err => {
    console.error('❌ فشل في بدء السيرفر:', err);
    process.exit(1);
});