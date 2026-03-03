const { connectDB, getUserFromToken, sanitize, setCors } = require('./_mongodb');

module.exports = async (req, res) => {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed' });

    const { bio, displayName, avatar } = req.body;

    try {
        const db = await connectDB();
        const currentUser = await getUserFromToken(req, db);
        if (!currentUser) return res.status(401).json({ error: 'Unauthorized' });

        const updates = {};
        if (bio !== undefined) updates.bio = String(bio).slice(0, 300);
        if (displayName) updates.displayName = String(displayName).slice(0, 30);
        if (avatar) updates.avatar = avatar;

        const updated = await db.collection('users').findOneAndUpdate(
            { usernameLower: currentUser.usernameLower },
            { $set: updates },
            { returnDocument: 'after' }
        );

        res.json({ user: sanitize(updated) });
    } catch (err) {
        console.error('Profile error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
