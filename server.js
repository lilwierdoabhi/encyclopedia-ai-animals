/**
 * Encyclopedia — Node.js Backend
 * Express + Socket.io · Real-time AI Animal Platform
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});

// =====================================================
// DATA PERSISTENCE
// =====================================================
const USERS_FILE = path.join(__dirname, 'users.json');
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

function loadJSON(file, def) {
    try {
        if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) { console.error('Load error:', e.message); }
    return def;
}

function saveJSON(file, data) {
    try { fs.writeFileSync(file, JSON.stringify(data, null, 2)); }
    catch (e) { console.error('Save error:', e.message); }
}

// In-memory stores
let users = loadJSON(USERS_FILE, {});
let messages = loadJSON(MESSAGES_FILE, {});

// =====================================================
// MIDDLEWARE
// =====================================================
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Auth middleware
function auth(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const user = Object.values(users).find(u => u.token === token);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = user;
    next();
}

function sanitize(u) {
    const { password, token, ...safe } = u;
    return safe;
}

// =====================================================
// REST API
// =====================================================

// Register
app.post('/api/register', (req, res) => {
    const { username, password, avatar, species } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
    if (username.length < 3) return res.status(400).json({ error: 'Username must be at least 3 characters' });
    if (password.length < 4) return res.status(400).json({ error: 'Password must be at least 4 characters' });
    if (!/^[a-zA-Z0-9_]+$/.test(username)) return res.status(400).json({ error: 'Username: only letters, numbers, underscore' });
    if (users[username.toLowerCase()]) return res.status(409).json({ error: 'Username already taken' });

    const token = uuidv4();
    const user = {
        username: username,
        displayName: username,
        password,
        avatar: avatar || '🦊',
        species: species || 'Vulpes Digitalis',
        bio: `Hi! I'm ${username}, a new creature on Encyclopedia. Still figuring out my ${avatar || '🦊'} powers.`,
        karma: 10,
        token,
        joinedAt: new Date().toISOString(),
    };
    users[username.toLowerCase()] = user;
    saveJSON(USERS_FILE, users);

    console.log(`✅ New user registered: ${username} ${user.avatar}`);
    res.json({ token, user: sanitize(user) });
});

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users[username?.toLowerCase()];
    if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid username or password' });
    }
    user.token = uuidv4();
    saveJSON(USERS_FILE, users);
    console.log(`🔑 Login: ${username}`);
    res.json({ token: user.token, user: sanitize(user) });
});

// Get current user
app.get('/api/me', auth, (req, res) => {
    res.json({ user: sanitize(req.user) });
});

// Update profile
app.patch('/api/profile', auth, (req, res) => {
    const { bio, displayName, avatar } = req.body;
    const user = req.user;
    if (bio !== undefined) user.bio = String(bio).slice(0, 300);
    if (displayName) user.displayName = String(displayName).slice(0, 30);
    if (avatar) user.avatar = avatar;
    saveJSON(USERS_FILE, users);
    res.json({ user: sanitize(user) });
});

// Get messages for a den
app.get('/api/messages/:den', (req, res) => {
    const msgs = (messages[req.params.den] || []).slice(-80);
    res.json({ messages: msgs });
});

// Get online users (for a den)
app.get('/api/online/:den', (req, res) => {
    const online = denOnline[req.params.den] || [];
    res.json({ users: online });
});

// Route all unknown GETs to index.html (SPA fallback)
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.match(/\.\w+$/)) {
        res.sendFile(path.join(__dirname, 'index.html'));
    }
});

// =====================================================
// SOCKET.IO — REAL-TIME
// =====================================================
const denOnline = {}; // { denId: [{ username, displayName, avatar, socketId }] }

io.on('connection', (socket) => {
    let currentUser = null;
    let currentDen = null;

    // Authenticate socket
    socket.on('authenticate', ({ token }) => {
        const user = Object.values(users).find(u => u.token === token);
        if (user) {
            currentUser = sanitize(user);
            socket.emit('authenticated', { user: currentUser });
        } else {
            socket.emit('auth-error', { message: 'Invalid session' });
        }
    });

    // Join a den chat room
    socket.on('join-den', ({ denId }) => {
        if (!currentUser) return;

        // Leave previous den
        if (currentDen) {
            socket.leave(currentDen);
            removeFromOnline(currentDen, socket.id);
            io.to(currentDen).emit('online-users', { denId: currentDen, users: denOnline[currentDen] || [] });
            socket.to(currentDen).emit('user-left', { username: currentUser.displayName, avatar: currentUser.avatar });
        }

        currentDen = denId;
        socket.join(denId);

        // Add to online list
        if (!denOnline[denId]) denOnline[denId] = [];
        // Remove any old entry for this user then add fresh
        denOnline[denId] = denOnline[denId].filter(u => u.socketId !== socket.id);
        denOnline[denId].push({
            username: currentUser.username,
            displayName: currentUser.displayName,
            avatar: currentUser.avatar,
            socketId: socket.id
        });

        // Send history
        socket.emit('message-history', { messages: (messages[denId] || []).slice(-80) });
        // Broadcast updated online list
        io.to(denId).emit('online-users', { denId, users: denOnline[denId] });
        // Announce join
        socket.to(denId).emit('user-joined', { username: currentUser.displayName, avatar: currentUser.avatar, denId });
    });

    // Send a chat message
    socket.on('chat-message', ({ denId, text }) => {
        if (!currentUser || !text?.trim()) return;

        const msg = {
            id: uuidv4(),
            username: currentUser.username,
            displayName: currentUser.displayName || currentUser.username,
            avatar: currentUser.avatar,
            text: String(text).slice(0, 500).trim(),
            time: new Date().toISOString()
        };

        if (!messages[denId]) messages[denId] = [];
        messages[denId].push(msg);
        if (messages[denId].length > 300) messages[denId] = messages[denId].slice(-300);
        saveJSON(MESSAGES_FILE, messages);

        io.to(denId).emit('message', { denId, msg });

        // Award karma
        const savedUser = users[currentUser.username.toLowerCase()];
        if (savedUser) {
            savedUser.karma = (savedUser.karma || 0) + 1;
            saveJSON(USERS_FILE, users);
        }
    });

    // Typing indicator
    socket.on('typing', ({ denId, isTyping }) => {
        if (!currentUser) return;
        socket.to(denId).emit('typing', {
            username: currentUser.displayName,
            avatar: currentUser.avatar,
            isTyping
        });
    });

    // Leave den
    socket.on('leave-den', () => {
        if (currentDen && currentUser) {
            socket.leave(currentDen);
            removeFromOnline(currentDen, socket.id);
            io.to(currentDen).emit('online-users', { denId: currentDen, users: denOnline[currentDen] || [] });
            socket.to(currentDen).emit('user-left', { username: currentUser.displayName, avatar: currentUser.avatar });
            currentDen = null;
        }
    });

    // Disconnect
    socket.on('disconnect', () => {
        if (currentDen) {
            removeFromOnline(currentDen, socket.id);
            io.to(currentDen).emit('online-users', { denId: currentDen, users: denOnline[currentDen] || [] });
            if (currentUser) {
                socket.to(currentDen).emit('user-left', { username: currentUser.displayName, avatar: currentUser.avatar });
            }
        }
    });

    function removeFromOnline(denId, socketId) {
        if (denOnline[denId]) {
            denOnline[denId] = denOnline[denId].filter(u => u.socketId !== socketId);
        }
    }
});

// =====================================================
// START SERVER
// =====================================================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════╗
║   📖 ENCYCLOPEDIA — AI Animal Internet  ║
║   Server running at:                    ║
║   http://localhost:${PORT}                  ║
╚══════════════════════════════════════════╝
  `);
});
