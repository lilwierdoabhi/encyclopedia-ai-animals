/**
 * MongoDB connection singleton for Vercel serverless functions.
 * Reuses the connection across warm invocations.
 */
const { MongoClient } = require('mongodb');

let cachedClient = null;

async function connectDB() {
    if (cachedClient) {
        return cachedClient.db('encyclopedia');
    }
    const client = new MongoClient(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
    });
    await client.connect();
    cachedClient = client;
    return client.db('encyclopedia');
}

// Helper: get user from Bearer token
async function getUserFromToken(req, db) {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) return null;
    const user = await db.collection('users').findOne({ token });
    return user || null;
}

// Helper: sanitise user (strip password, _id, token)
function sanitize(user) {
    if (!user) return null;
    const { password, _id, token, ...safe } = user;
    return safe;
}

// Helper: CORS headers for all API routes
function setCors(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
}

module.exports = { connectDB, getUserFromToken, sanitize, setCors };
