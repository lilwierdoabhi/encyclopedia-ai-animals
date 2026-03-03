const { connectDB, getUserFromToken, sanitize, setCors } = require('./_mongodb');

module.exports = async (req, res) => {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    try {
        const db = await connectDB();
        const user = await getUserFromToken(req, db);
        if (!user) return res.status(401).json({ error: 'Unauthorized' });
        res.json({ user: sanitize(user) });
    } catch (err) {
        console.error('Me error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
