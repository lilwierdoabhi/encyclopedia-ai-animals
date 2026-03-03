const Pusher = require('pusher');
const { connectDB, getUserFromToken, setCors } = require('./_mongodb');

const pusher = new Pusher({
    appId: process.env.PUSHER_APP_ID,
    key: process.env.PUSHER_KEY,
    secret: process.env.PUSHER_SECRET,
    cluster: process.env.PUSHER_CLUSTER || 'ap2',
    useTLS: true,
});

/**
 * POST /api/pusher-auth
 * Required for Pusher presence channels.
 * Verifies the user's session token and returns Pusher auth signature.
 */
module.exports = async (req, res) => {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).end();

    try {
        const db = await connectDB();
        const user = await getUserFromToken(req, db);
        if (!user) return res.status(401).json({ error: 'Unauthorized' });

        const { socket_id, channel_name } = req.body;

        const presenceData = {
            user_id: user.username,
            user_info: {
                username: user.username,
                displayName: user.displayName || user.username,
                avatar: user.avatar || '🐾',
            },
        };

        const authResponse = pusher.authorizeChannel(socket_id, channel_name, presenceData);
        res.json(authResponse);
    } catch (err) {
        console.error('Pusher auth error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
