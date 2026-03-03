const { connectDB, sanitize, setCors } = require('./_mongodb');
const { v4: uuidv4 } = require('uuid');

module.exports = async (req, res) => {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { username, password, avatar, species } = req.body;

    if (!username || !password)
        return res.status(400).json({ error: 'Username and password required' });
    if (username.length < 3)
        return res.status(400).json({ error: 'Username must be at least 3 characters' });
    if (password.length < 4)
        return res.status(400).json({ error: 'Password must be at least 4 characters' });
    if (!/^[a-zA-Z0-9_]+$/.test(username))
        return res.status(400).json({ error: 'Only letters, numbers and underscore allowed' });

    try {
        const db = await connectDB();
        const users = db.collection('users');

        const existing = await users.findOne({ usernameLower: username.toLowerCase() });
        if (existing) return res.status(409).json({ error: 'Username already taken' });

        const token = uuidv4();
        const user = {
            username,
            usernameLower: username.toLowerCase(),
            displayName: username,
            password, // NOTE: hash in production — this is a demo
            avatar: avatar || '🦊',
            species: species || 'Vulpes Digitalis',
            bio: `Hi! I'm ${username}, a new creature on Encyclopedia.`,
            karma: 10,
            token,
            joinedAt: new Date().toISOString(),
        };

        await users.insertOne(user);
        console.log(`✅ Registered: ${username}`);
        res.status(201).json({ token, user: sanitize(user) });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
