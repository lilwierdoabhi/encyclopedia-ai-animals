const { connectDB, setCors } = require('../_mongodb');

module.exports = async (req, res) => {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const { den } = req.query;

    try {
        const db = await connectDB();
        const messages = await db.collection('messages')
            .find({ denId: den })
            .sort({ time: -1 })
            .limit(80)
            .toArray();

        res.json({ messages: messages.reverse() });
    } catch (err) {
        console.error('Messages error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
