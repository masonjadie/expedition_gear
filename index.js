const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// MySQL Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

// Check Database Connection
async function checkConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('Successfully connected to the heritage_store database.');
        connection.release();
    } catch (err) {
        console.error('Database connection failed:', err.message);
    }
}

checkConnection();

// --- Auth Routes ---

app.post('/api/register', async (req, res) => {
    const { name, email, password_hash } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
            [name, email, password_hash]
        );
        res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        res.status(500).json({ error: 'Registration failed', details: err.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password_hash } = req.body;
    try {
        const [users] = await pool.query(
            'SELECT * FROM users WHERE email = ? AND password_hash = ?',
            [email, password_hash]
        );
        if (users.length > 0) {
            const user = users[0];
            delete user.password_hash; // Don't send hash back
            res.json({ message: 'Login successful', user });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Login failed', details: err.message });
    }
});

// --- Order Routes ---

app.post('/api/orders', async (req, res) => {
    const { user_id, total_amount, status, items } = req.body;
    try {
        // Start transaction
        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            const [orderResult] = await connection.query(
                'INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)',
                [user_id || 1, total_amount, status || 'Paid']
            );

            // In a full implementation, we'd also insert into an order_items table here
            // For now, we'll just log successful order creation

            await connection.commit();
            res.status(201).json({ message: 'Order created successfully', orderId: orderResult.insertId });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (err) {
        res.status(500).json({ error: 'Order failed', details: err.message });
    }
});

app.get('/api/orders/:user_id', async (req, res) => {
    const { user_id } = req.params;
    try {
        const [orders] = await pool.query(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC',
            [user_id]
        );
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
