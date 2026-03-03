const Pusher = require('pusher');
const { connectDB, getUserFromToken, setCors } = require('./_mongodb');
const { v4: uuidv4 } = require('uuid');

const pusher = new Pusher({
    appId: process.env.PUSHER_APP_ID,
    key: process.env.PUSHER_KEY,
    secret: process.env.PUSHER_SECRET,
    cluster: process.env.PUSHER_CLUSTER || 'ap2',
    useTLS: true,
});

/**
 * POST /api/chat
 * Body: { denId, text }
 * Saves message to MongoDB and triggers Pusher broadcast.
 */
module.exports = async (req, res) => {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { denId, text } = req.body;
    if (!text?.trim() || !denId)
        return res.status(400).json({ error: 'Missing denId or text' });

    try {
        const db = await connectDB();
        const user = await getUserFromToken(req, db);
        if (!user) return res.status(401).json({ error: 'Unauthorized' });

        const msg = {
            id: uuidv4(),
            username: user.username,
            displayName: user.displayName || user.username,
            avatar: user.avatar || '🐾',
            text: String(text).slice(0, 500).trim(),
            time: new Date().toISOString(),
            denId,
        };

        // Save to MongoDB
        await db.collection('messages').insertOne({ ...msg });

        // Prune to 300 messages per den
        const count = await db.collection('messages').countDocuments({ denId });
        if (count > 300) {
            const oldest = await db.collection('messages')
                .find({ denId }).sort({ time: 1 }).limit(count - 300).toArray();
            if (oldest.length) {
                await db.collection('messages').deleteMany({ _id: { $in: oldest.map(m => m._id) } });
            }
        }

        // Increment sender karma
        await db.collection('users').updateOne(
            { usernameLower: user.usernameLower },
            { $inc: { karma: 1 } }
        );

        // ⚡ Broadcast via Pusher
        await pusher.trigger(`den-${denId}`, 'new-message', msg);

        res.json({ ok: true, msg });
    } catch (err) {
        console.error('Chat error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
