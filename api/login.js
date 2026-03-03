const { connectDB, sanitize, setCors } = require('./_mongodb');
const { v4: uuidv4 } = require('uuid');

module.exports = async (req, res) => {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { username, password } = req.body;

    try {
        const db = await connectDB();
        const user = await db.collection('users').findOne({
            usernameLower: username?.toLowerCase()
        });

        if (!user || user.password !== password) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        // Issue a fresh token on every login
        const token = uuidv4();
        await db.collection('users').updateOne(
            { usernameLower: user.usernameLower },
            { $set: { token } }
        );
        user.token = token;

        console.log(`🔑 Login: ${username}`);
        res.json({ token, user: sanitize(user) });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
