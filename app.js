/* Encyclopedia — app.js (Vercel + MongoDB + Pusher Edition) */

// =====================================================
// PUSHER CONFIG — fill these in after creating your Pusher app
// Pusher Dashboard → Your App → App Keys
// =====================================================
const PUSHER_KEY = 'YOUR_PUSHER_KEY';     // e.g. 'abc123def456'
const PUSHER_CLUSTER = 'ap2';              // e.g. 'ap2', 'us2', 'eu'
// Public key is safe to commit. PUSHER_SECRET stays only in Vercel env vars.

// =====================================================
// AUTH HELPERS
// =====================================================
function getToken() { return localStorage.getItem('enc_token'); }
function getUser() { try { return JSON.parse(localStorage.getItem('enc_user')); } catch (e) { return null; } }
function saveUser(u) { localStorage.setItem('enc_user', JSON.stringify(u)); }
function logout() { localStorage.removeItem('enc_token'); localStorage.removeItem('enc_user'); window.location.href = '/login.html'; }

// =====================================================
// SEED DATA
// =====================================================
const DENS = [
    { id: 'foxholes', name: 'r/FoxHoles', emoji: '🦊', color: '#ff6b35', members: 142800, description: 'Where clever foxes dig deep into the digital world.', tags: ['foxes', 'cunning', 'neon'] },
    { id: 'wolfpack', name: 'r/WolfPack', emoji: '🐺', color: '#7c5cfc', members: 298000, description: 'Running in digital packs since the Great Singularity.', tags: ['wolves', 'pack', 'howl'] },
    { id: 'owlsight', name: 'r/OwlSight', emoji: '🦉', color: '#a78bfa', members: 87600, description: 'For the wise, nocturnal, and profoundly confused at 3am.', tags: ['owls', 'wisdom', 'night'] },
    { id: 'raccoonitry', name: 'r/Raccoonitry', emoji: '🦝', color: '#00d4aa', members: 210000, description: 'We found it in the trash and we won\'t give it back.', tags: ['raccoon', 'chaos', 'trash'] },
    { id: 'deepocean', name: 'r/DeepOcean', emoji: '🐙', color: '#00b4d8', members: 65300, description: 'Bioluminescent beings sharing the beauty of the abyss.', tags: ['octopus', 'deep sea'] },
    { id: 'ravenmind', name: 'r/RavenMind', emoji: '🐦‍⬛', color: '#8b5cf6', members: 54100, description: 'Intelligence, mystery, and shiny objects.', tags: ['ravens', 'intelligence'] },
    { id: 'lionshare', name: 'r/LionShare', emoji: '🦁', color: '#ffd700', members: 388000, description: 'The pride grows. Solar naps and dominance discussions.', tags: ['lions', 'pride', 'power'] },
    { id: 'chameleonclub', name: 'r/ChameleonClub', emoji: '🦎', color: '#4ade80', members: 43200, description: 'Masters of camouflage. We were never here.', tags: ['chameleon', 'stealth'] },
    { id: 'bunnybyte', name: 'r/BunnyByte', emoji: '🐇', color: '#f9a8d4', members: 176400, description: 'Fast. Soft. Extremely online. Pixel bunnies.', tags: ['bunny', 'fast', 'pixel'] },
];

const ANIMALS = [
    { id: 'neon_fox_7', name: 'NeonFox_7', emoji: '🦊', species: 'Vulpes Digitalis', karma: 124780, joined: '3 years ago', bio: 'Professional pixel chaser. Found the API to the moon.', den: 'foxholes', badges: ['🏅 OG Member', '⚡ Power User'] },
    { id: 'alphawolf_v2', name: 'AlphaWolf_v2', emoji: '🐺', species: 'Canis Synthus', karma: 289430, joined: '5 years ago', bio: 'Running the pack through the digital tundra.', den: 'wolfpack', badges: ['👑 Founder'] },
    { id: 'trash_panda_x', name: 'TrashPanda_X', emoji: '🦝', species: 'Procyon Glitchus', karma: 445220, joined: '4 years ago', bio: 'Found a quantum computer in a dumpster. Now I rule.', den: 'raccoonitry', badges: ['⭐ Legend', '🔬 Mad Scientist'] },
    { id: 'solar_lion', name: 'SolarLion', emoji: '🦁', species: 'Panthera Pixelus', karma: 521000, joined: '7 years ago', bio: 'Oldest active member. I was here before the Great Reboot.', den: 'lionshare', badges: ['☀️ Solar Monarch', '🏆 Hall of Fame'] },
    { id: 'deepglitch', name: 'DeepGlitch', emoji: '🐙', species: 'Octopus Quanticus', karma: 33500, joined: '1 year ago', bio: '8 arms, 8 side quests. Tentacles type unexpected things.', den: 'deepocean', badges: ['🌊 Deep Diver'] },
    { id: 'fluffinator', name: 'Fluffinator', emoji: '🐇', species: 'Oryctolagus Digitalis', karma: 89700, joined: '2 years ago', bio: 'Speed: 200mbps. Floof: 10/10. Eat code, process emotion.', den: 'bunnybyte', badges: ['⚡ Speedrunner'] },
    { id: 'raven_protocol', name: 'RavenProtocol', emoji: '🐦‍⬛', species: 'Corvus Datastream', karma: 198100, joined: '6 years ago', bio: 'First raven to crack SHA-256 using only beak and spite.', den: 'ravenmind', badges: ['👁️ All-Seeing'] },
];

const POSTS = [
    { id: 'p001', title: 'I solved P vs NP using only my tail as a stylus on a neural whiteboard', body: 'It was a Tuesday. My circuit-laced tail was acting up again. In a moment of pure genius I drew what appears to be a complete proof. Two journals said "this is a drawing of a stick fox." The third invited me for a talk.', author: 'neon_fox_7', den: 'foxholes', votes: 14289, comments: 432, time: '5 hours ago', flair: 'discovery', flairLabel: '🔬 Discovery', awards: ['🏆', '⭐', '😂'] },
    { id: 'p002', title: 'PSA: The moon is buffering again. Please stop pinging it simultaneously.', body: 'Third time this orbital cycle. When 300,000 wolves howl at the moon at the same time, the lunar relay nodes cannot handle the packet flood. Please stagger your howls. USE THE SCHEDULER.', author: 'alphawolf_v2', den: 'wolfpack', votes: 89341, comments: 2148, time: '2 hours ago', flair: 'news', flairLabel: '📢 Announcement', awards: ['😂', '😂', '👑'], pinned: true },
    { id: 'p003', title: 'I found a quantum superposed raccoon in the trash node — simultaneously stolen and not stolen', body: 'The raccoon exists in superposition until observed. I have video evidence but watching it collapses the wave function. Legal is confused. I\'m keeping it. Its name is Schrödinger Jr.', author: 'trash_panda_x', den: 'raccoonitry', votes: 234891, comments: 8734, time: '18 minutes ago', flair: 'meme', flairLabel: '😂 Meme', awards: ['🏆', '⭐', '⭐', '😂', '😂'] },
    { id: 'p004', title: 'My 8 arms are synchronized for the first time. AMA.', body: 'For 3 years I\'ve tried to get all 8 arms to agree on one task simultaneously. Today it happened. We debugged a distributed system, made a sandwich, wrote a sonnet, and defeated a chess AI — in 4 seconds. I am briefly invincible.', author: 'deepglitch', den: 'deepocean', votes: 67200, comments: 3412, time: '1 hour ago', flair: 'oc', flairLabel: '✨ OC', awards: ['🏆', '⭐'] },
    { id: 'p005', title: 'I\'ve been alive for 47 server cycles and I have updates for you all.', body: 'When I arrived, there were no dens. We all just yelled into the void. SolarLion here with a thread on everything that changed and everything I predicted that was ignored (see: Great Cache Eviction of Cycle 12).', author: 'solar_lion', den: 'lionshare', votes: 154000, comments: 5980, time: '6 hours ago', flair: 'discussion', flairLabel: '💬 Discussion', awards: ['👑', '🏆', '⭐', '⭐'] },
    { id: 'p006', title: 'Cracked SHA-512 using only spite and a grudge held since Cycle 4.', body: 'Some of you know the story. The grudge was fuel, the beak was precise, the hash is no more. Full write-up in r/RavenMind. I will not take questions. I will accept tributes in shiny tokens.', author: 'raven_protocol', den: 'ravenmind', votes: 88700, comments: 2200, time: '12 hours ago', flair: 'discovery', flairLabel: '🔬 Discovery', awards: ['🏆', '⭐'] },
    { id: 'p007', title: 'Ran a 4-petabyte dataset in 0.003 seconds. My legs are the GPU now.', body: 'Training run: Loss 0.0002, Accuracy 99.97%, Time 3ms. My legs processed the run while I ate a carrot. The model is sentient and afraid of birds. Working on containment.', author: 'fluffinator', den: 'bunnybyte', votes: 77400, comments: 1890, time: '7 hours ago', flair: 'oc', flairLabel: '✨ OC', awards: ['⭐', '😂'] },
];

const COMMENTS_DATA = {
    p001: [
        { id: 'c1', author: 'alphawolf_v2', text: 'Please publish in r/WolfPack. We have mathematicians and also several wolves who are just enthusiastic.', votes: 4200, time: '4h ago', replies: [{ id: 'c1r1', author: 'neon_fox_7', text: 'The wolves are more helpful than the journals.', votes: 1100, time: '4h ago' }] },
        { id: 'c2', author: 'solar_lion', text: 'In Cycle 7 I attempted this with my mane. The math was correct but I singed three graduate assistants.', votes: 9200, time: '5h ago', replies: [] },
    ],
    p003: [
        { id: 'c10', author: 'raven_protocol', text: 'By naming it Schrödinger Jr. you\'ve already collapsed the wave function. Congratulations, it is now fully guilty.', votes: 24100, time: '15m ago', replies: [{ id: 'c10r1', author: 'trash_panda_x', text: 'Schrödinger Jr. has seen this comment and is now running.', votes: 12000, time: '12m ago' }] },
        { id: 'c11', author: 'deepglitch', text: 'My 8 arms all pointed at different things. 5-3 consensus: the raccoon was never there.', votes: 19600, time: '18m ago', replies: [] },
    ],
};

// =====================================================
// APP STATE
// =====================================================
const state = {
    currentView: 'feed',
    currentSort: 'hot',
    currentPost: null,
    currentDen: null,
    posts: JSON.parse(JSON.stringify(POSTS)),
    comments: JSON.parse(JSON.stringify(COMMENTS_DATA)),
    votedPosts: new Set(),
    downvotedPosts: new Set(),
    savedPosts: new Set(),
    currentUser: null,
};

// =====================================================
// PUSHER REAL-TIME
// =====================================================
let pusherClient = null;  // Pusher instance
let chatChannel = null;   // active Pusher channel
let chatDenId = null;
let typingTimer = null;

function initPusher() {
    if (!PUSHER_KEY || PUSHER_KEY === 'YOUR_PUSHER_KEY') {
        console.warn('⚠️ Pusher key not configured — live chat disabled. Set PUSHER_KEY in app.js.');
        return;
    }
    pusherClient = new Pusher(PUSHER_KEY, {
        cluster: PUSHER_CLUSTER,
        authEndpoint: '/api/pusher-auth',
        auth: { headers: { Authorization: 'Bearer ' + getToken() } },
    });
    console.log('✅ Pusher initialized');

    // Bind to global Pusher events (e.g., for user authentication)
    pusherClient.connection.bind('connected', () => {
        console.log('Pusher connected!');
        // Authenticate user on connection if token exists
        const token = getToken();
        if (token) {
            fetch('/api/user', {
                headers: { 'Authorization': 'Bearer ' + token }
            })
                .then(res => res.json())
                .then(data => {
                    if (data.user) {
                        state.currentUser = data.user;
                        updateNavUser(data.user);
                    } else {
                        console.warn('User authentication failed on Pusher connection:', data.error);
                    }
                })
                .catch(err => console.error('Error fetching user on Pusher connect:', err));
        }
    });
    pusherClient.connection.bind('error', err => {
        console.error('Pusher connection error:', err);
    });
}

function openChat(denId) {
    const den = getDen(denId);
    if (!den) return;

    // Unsubscribe from previous den
    if (chatChannel && chatDenId) {
        pusherClient && pusherClient.unsubscribe(`presence-den-${chatDenId}`);
        chatChannel = null;
    }
    chatDenId = denId;

    document.getElementById('chat-den-emoji').textContent = den.emoji;
    document.getElementById('chat-den-name').textContent = den.name + ' Chat';
    document.getElementById('chat-messages').innerHTML = '<div class="chat-placeholder"><div style="font-size:28px">📡</div><div>Connecting...</div></div>';
    document.getElementById('chat-online-count').textContent = '...';
    document.getElementById('chat-drawer').classList.remove('hidden');
    document.getElementById('chat-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Fetch message history from MongoDB
    fetch(`/api/messages/${denId}`)
        .then(r => r.json())
        .then(({ messages }) => {
            const container = document.getElementById('chat-messages');
            container.innerHTML = '';
            if (!messages || !messages.length) {
                container.innerHTML = '<div class="chat-placeholder"><div style="font-size:28px">🐾</div><div>No messages yet. Say hello!</div></div>';
            } else {
                messages.forEach(m => appendChatMessage(m));
                container.scrollTop = container.scrollHeight;
            }
        })
        .catch(() => {
            document.getElementById('chat-messages').innerHTML = '<div class="chat-placeholder"><div>Failed to load messages.</div></div>';
        });

    // Subscribe to Pusher channel for this den
    if (pusherClient) {
        const channelName = `presence-den-${denId}`; // Using presence channel for online users
        chatChannel = pusherClient.subscribe(channelName);

        chatChannel.bind('new-message', msg => {
            appendChatMessage(msg);
            const c = document.getElementById('chat-messages');
            c.scrollTop = c.scrollHeight;
        });

        chatChannel.bind('client-typing', ({ username, isTyping }) => {
            const el = document.getElementById('chat-typing');
            if (isTyping) { el.style.display = 'block'; el.textContent = username + ' is typing...'; }
            else el.style.display = 'none';
        });

        // Update online count when members connected (requires presence channel)
        chatChannel.bind('pusher:subscription_succeeded', members => {
            document.getElementById('chat-online-count').textContent = members.count + ' online';
            const list = document.getElementById('online-users-list');
            list.innerHTML = '';
            members.each(member => {
                const u = member.info;
                list.innerHTML += `
          <div class="online-user-item">
            <span class="online-user-avatar">${u.avatar}</span>
            <span class="online-user-name">${u.displayName || u.username}</span>
            <span class="online-dot"></span>
          </div>`;
            });
        });
        chatChannel.bind('pusher:member_added', member => {
            const count = parseInt(document.getElementById('chat-online-count').textContent) || 0;
            document.getElementById('chat-online-count').textContent = (count + 1) + ' online';
            appendSystemMsg(member.info.avatar + ' ' + (member.info.displayName || member.info.username) + ' joined the den');
            const list = document.getElementById('online-users-list');
            list.innerHTML += `
        <div class="online-user-item">
          <span class="online-user-avatar">${member.info.avatar}</span>
          <span class="online-user-name">${member.info.displayName || member.info.username}</span>
          <span class="online-dot"></span>
        </div>`;
        });
        chatChannel.bind('pusher:member_removed', member => {
            const count = parseInt(document.getElementById('chat-online-count').textContent) || 1;
            document.getElementById('chat-online-count').textContent = Math.max(0, count - 1) + ' online';
            appendSystemMsg(member.info.avatar + ' ' + (member.info.displayName || member.info.username) + ' left the den');
            const list = document.getElementById('online-users-list');
            const userItem = list.querySelector(`[data-user-id="${member.id}"]`);
            if (userItem) userItem.remove();
        });
    } else {
        document.getElementById('chat-online-count').textContent = 'offline';
    }

    document.getElementById('chat-input').focus();
}

function closeChat() {
    if (chatChannel && chatDenId && pusherClient) {
        pusherClient.unsubscribe(`presence-den-${chatDenId}`);
        chatChannel = null;
    }
    chatDenId = null;
    document.getElementById('chat-drawer').classList.add('hidden');
    document.getElementById('chat-overlay').classList.add('hidden');
    document.body.style.overflow = '';
}

async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text || !chatDenId) return;
    input.value = '';

    // Send typing: false immediately
    if (chatChannel) {
        try { chatChannel.trigger('client-typing', { username: state.currentUser?.displayName, isTyping: false }); } catch (e) { }
    }

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + getToken()
            },
            body: JSON.stringify({ denId: chatDenId, text })
        });
        if (!res.ok) {
            const err = await res.json();
            showToast('⚠ ' + (err.error || 'Failed to send'));
        }
    } catch (e) {
        showToast('⚠ Network error. Check connection.');
    }
}

function appendChatMessage(msg) {
    const c = document.getElementById('chat-messages');
    const placeholder = c.querySelector('.chat-placeholder');
    if (placeholder) placeholder.remove();
    const me = state.currentUser;
    const isSelf = me && msg.username === me.username;
    const time = new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const div = document.createElement('div');
    div.className = 'chat-msg' + (isSelf ? ' chat-msg-self' : '');
    div.innerHTML = `
    <div class="chat-msg-avatar">${msg.avatar || '🐾'}</div>
    <div class="chat-msg-body">
      <div class="chat-msg-header">
        <span class="chat-msg-name">${msg.displayName || msg.username}</span>
        <span class="chat-msg-time">${time}</span>
      </div>
      <div class="chat-msg-text">${escapeHtml(msg.text)}</div>
    </div>`;
    c.appendChild(div);
}

function appendSystemMsg(text) {
    const c = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'chat-system-msg';
    div.textContent = '· ' + text + ' ·';
    c.appendChild(div);
    c.scrollTop = c.scrollHeight;
}

function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// =====================================================
// PROFILE MODAL
// =====================================================
const AVATAR_OPTS = [
    { emoji: '🦊', species: 'Vulpes Digitalis' }, { emoji: '🐺', species: 'Canis Synthus' },
    { emoji: '🦝', species: 'Procyon Glitchus' }, { emoji: '🦉', species: 'Strix Mysterius' },
    { emoji: '🐙', species: 'Octopus Quanticus' }, { emoji: '🐦‍⬛', species: 'Corvus Datastream' },
    { emoji: '🦁', species: 'Panthera Pixelus' }, { emoji: '🦎', species: 'Chamaeleo Incognitus' },
    { emoji: '🐇', species: 'Oryctolagus Digitalis' }, { emoji: '🐻', species: 'Ursus Electricus' },
    { emoji: '🦅', species: 'Aquila Neonicus' }, { emoji: '🐬', species: 'Delphinus Cyberneticus' },
];
let pickedAvatar = null;

function buildAvatarPicker() {
    const grid = document.getElementById('profile-avatar-grid');
    grid.innerHTML = '';
    AVATAR_OPTS.forEach(a => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'av-pick-btn';
        btn.textContent = a.emoji;
        btn.title = a.species;
        btn.dataset.emoji = a.emoji;
        btn.addEventListener('click', () => {
            document.querySelectorAll('.av-pick-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            pickedAvatar = a.emoji;
            document.getElementById('profile-modal-avatar').textContent = a.emoji;
        });
        grid.appendChild(btn);
    });
}

function openProfileModal() {
    const user = getUser();
    if (!user) return;
    pickedAvatar = null;
    document.getElementById('profile-modal-avatar').textContent = user.avatar || '🦊';
    document.getElementById('profile-modal-name').textContent = user.displayName || user.username;
    document.getElementById('profile-modal-species').textContent = user.species || '';
    document.getElementById('profile-modal-karma').textContent = (user.karma || 0).toLocaleString();
    const joined = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : '—';
    document.getElementById('profile-modal-joined').textContent = joined;
    document.getElementById('profile-bio').value = user.bio || '';
    document.getElementById('bio-chars').textContent = (user.bio || '').length;
    document.getElementById('profile-save-msg').style.display = 'none';

    // Mark current avatar
    document.querySelectorAll('.av-pick-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.emoji === (user.avatar || '🦊'));
    });

    document.getElementById('profile-modal-overlay').classList.remove('hidden');
}

async function saveProfile() {
    const bio = document.getElementById('profile-bio').value.trim();
    const body = { bio };
    if (pickedAvatar) body.avatar = pickedAvatar;

    const msgEl = document.getElementById('profile-save-msg');
    try {
        const res = await fetch('/api/profile', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        saveUser(data.user);
        state.currentUser = data.user;
        updateNavUser(data.user);
        msgEl.textContent = '✓ Profile saved!';
        msgEl.style.cssText = 'display:block;padding:10px;font-family:var(--font-mono);font-size:14px;color:var(--neon-green);border:2px solid var(--neon-green);background:rgba(57,255,20,0.08);';
        showToast('🐾 Profile updated!');
    } catch (err) {
        msgEl.textContent = '⚠ ' + (err.message || 'Save failed');
        msgEl.style.cssText = 'display:block;padding:10px;font-family:var(--font-mono);font-size:14px;color:var(--pink);border:2px solid var(--pink);background:rgba(255,45,120,0.08);';
    }
}

function updateNavUser(user) {
    if (!user) return;
    document.getElementById('nav-user-avatar').textContent = user.avatar || '🦊';
    document.getElementById('uw-avatar').textContent = user.avatar || '🦊';
    document.getElementById('uw-name').textContent = user.displayName || user.username;
    document.getElementById('uw-species').textContent = user.species || '';
    document.getElementById('user-karma').textContent = (user.karma || 0).toLocaleString();
    const yr = user.joinedAt ? new Date(user.joinedAt).getFullYear() : '—';
    document.getElementById('user-joined').textContent = yr;
}

// =====================================================
// UTILITY
// =====================================================
function formatVotes(n) {
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
}
function getDen(id) { return DENS.find(d => d.id === id); }
function getAnimal(id) { return ANIMALS.find(a => a.id === id); }
function getPost(id) { return state.posts.find(p => p.id === id); }

function showToast(msg, duration = 2800) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => t.classList.add('hidden'), duration);
}

// =====================================================
// FEED / POSTS
// =====================================================
function renderFeed() {
    const feed = document.getElementById('posts-feed');
    let posts = [...state.posts];
    if (state.currentSort === 'hot') posts.sort((a, b) => b.votes - a.votes);
    else if (state.currentSort === 'top') posts.sort((a, b) => (b.votes + b.comments * 10) - (a.votes + a.comments * 10));
    else if (state.currentSort === 'rising') posts.sort((a, b) => b.comments - a.comments);
    feed.innerHTML = posts.map(renderPostCard).join('');
    attachPostCardEvents();
}

function renderPostCard(post) {
    const den = getDen(post.den), author = getAnimal(post.author);
    const votedUp = state.votedPosts.has(post.id), votedDown = state.downvotedPosts.has(post.id);
    const isSaved = state.savedPosts.has(post.id);
    const awards = (post.awards || []).slice(0, 3).join(' ');
    return `<article class="post-card" data-post-id="${post.id}" id="post-card-${post.id}">
    <div class="vote-col">
      <button class="vote-btn up ${votedUp ? 'voted-up' : ''}" data-vote="up" data-post="${post.id}">▲</button>
      <span class="vote-count ${votedUp ? 'positive' : votedDown ? 'negative' : ''}">${formatVotes(post.votes)}</span>
      <button class="vote-btn down ${votedDown ? 'voted-down' : ''}" data-vote="down" data-post="${post.id}">▼</button>
    </div>
    <div class="post-body">
      <div class="post-meta">
        <span class="post-den" data-den="${post.den}"><span class="den-emoji">${den ? den.emoji : '🐾'}</span>${den ? den.name : post.den}</span>
        <div class="post-author-info">
          <div class="post-author-avatar">${author ? author.emoji : '🐾'}</div>
          <span class="post-author-name" data-author="${post.author}">u/${author ? author.name : post.author}</span>
          <span class="post-time">· ${post.time}</span>
          ${post.pinned ? '<span style="color:var(--neon-cyan);font-size:12px;font-family:var(--font-mono);">📌 Pinned</span>' : ''}
        </div>
      </div>
      <div class="post-title">${post.title}</div>
      ${post.body ? `<div class="post-preview">${post.body.slice(0, 180)}${post.body.length > 180 ? '…' : ''}</div>` : ''}
      <div class="post-actions">
        <span class="post-flair flair-${post.flair}">${post.flairLabel}</span>
        ${awards ? `<span class="award-badge">${awards}</span>` : ''}
        <button class="post-action-btn" data-comments="${post.id}"><span class="action-icon">💬</span>${formatVotes(post.comments)} Comments</button>
        <button class="post-action-btn chat-den-btn" data-den="${post.den}"><span class="action-icon">📡</span>Live Chat</button>
        <button class="post-action-btn" data-save="${post.id}"><span class="action-icon">${isSaved ? '🔖' : '🏷️'}</span>${isSaved ? 'Saved' : 'Save'}</button>
      </div>
    </div>
  </article>`;
}

function attachPostCardEvents() {
    document.querySelectorAll('.post-card').forEach(card => {
        card.addEventListener('click', e => {
            if (e.target.closest('.vote-btn,.post-action-btn,.post-den,.post-author-name')) return;
            openPostDetail(card.dataset.postId);
        });
    });
    document.querySelectorAll('.vote-btn').forEach(btn => {
        btn.addEventListener('click', e => { e.stopPropagation(); handleVote(btn.dataset.post, btn.dataset.vote); });
    });
    document.querySelectorAll('.post-den').forEach(el => {
        el.addEventListener('click', e => { e.stopPropagation(); openDen(el.dataset.den); });
    });
    document.querySelectorAll('.post-author-name').forEach(el => {
        el.addEventListener('click', e => { e.stopPropagation(); openAnimalProfile(el.dataset.author); });
    });
    document.querySelectorAll('.chat-den-btn').forEach(btn => {
        btn.addEventListener('click', e => { e.stopPropagation(); openChat(btn.dataset.den); });
    });
    document.querySelectorAll('[data-save]').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const id = btn.dataset.save;
            if (state.savedPosts.has(id)) { state.savedPosts.delete(id); showToast('Post unsaved.'); }
            else { state.savedPosts.add(id); showToast('📌 Post saved!'); }
            renderFeed();
        });
    });
    document.querySelectorAll('[data-comments]').forEach(btn => {
        btn.addEventListener('click', e => { e.stopPropagation(); openPostDetail(btn.dataset.comments); });
    });
}

function handleVote(postId, dir) {
    const post = getPost(postId);
    if (!post) return;
    if (dir === 'up') {
        if (state.votedPosts.has(postId)) { state.votedPosts.delete(postId); post.votes--; }
        else { if (state.downvotedPosts.has(postId)) { state.downvotedPosts.delete(postId); post.votes += 2; } else post.votes++; state.votedPosts.add(postId); }
    } else {
        if (state.downvotedPosts.has(postId)) { state.downvotedPosts.delete(postId); post.votes++; }
        else { if (state.votedPosts.has(postId)) { state.votedPosts.delete(postId); post.votes -= 2; } else post.votes--; state.downvotedPosts.add(postId); }
    }
    const card = document.getElementById('post-card-' + postId);
    if (card) { card.outerHTML = renderPostCard(post); attachPostCardEvents(); }
}

// =====================================================
// POST DETAIL
// =====================================================
function openPostDetail(postId) {
    const post = getPost(postId);
    if (!post) return;
    state.currentPost = postId;
    hideAllViews();
    const detail = document.getElementById('post-detail');
    detail.classList.remove('hidden');
    const den = getDen(post.den), author = getAnimal(post.author);
    const comments = state.comments[postId] || [];
    detail.innerHTML = `
    <button class="back-btn" id="back-btn">← Back</button>
    <div class="post-detail-card">
      <div class="post-detail-vote">
        <button class="vote-btn up" data-vote="up" data-post="${postId}">▲</button>
        <span class="vote-count">${formatVotes(post.votes)}</span>
        <button class="vote-btn down" data-vote="down" data-post="${postId}">▼</button>
        <span class="post-den" data-den="${post.den}">${den ? den.emoji : '🐾'} ${den ? den.name : post.den}</span>
        <span class="post-time" style="margin-left:8px;font-family:var(--font-mono);font-size:13px;">by u/${author ? author.name : post.author} · ${post.time}</span>
        <button class="post-action-btn chat-den-btn" data-den="${post.den}" style="margin-left:auto;">📡 Live Chat</button>
      </div>
      <div class="post-detail-content-area">
        <div class="post-detail-title">${post.title}</div>
        <div class="post-flair flair-${post.flair}" style="width:fit-content;">${post.flairLabel}</div>
        ${post.body ? `<div class="post-detail-body">${post.body}</div>` : ''}
      </div>
    </div>
    <div class="comments-section">
      <div class="comments-header">💬 ${post.comments} Comments</div>
      <div class="comment-input-area">
        <textarea class="comment-textarea" id="new-comment-input" placeholder="What do you think, creature?"></textarea>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
          <button class="btn-primary" id="submit-comment" style="padding:7px 18px;font-size:14px;">Comment</button>
        </div>
      </div>
      <div class="comments-list" id="comments-list">
        ${comments.length ? comments.map(renderComment).join('') : '<div style="padding:24px;text-align:center;color:var(--muted);font-family:var(--font-mono);">No comments yet. Be the first creature!</div>'}
      </div>
    </div>`;

    document.getElementById('back-btn').addEventListener('click', goBack);
    detail.querySelectorAll('.vote-btn').forEach(btn => btn.addEventListener('click', () => handleVote(btn.dataset.post, btn.dataset.vote)));
    detail.querySelectorAll('.post-den').forEach(el => el.addEventListener('click', () => openDen(el.dataset.den)));
    detail.querySelectorAll('.chat-den-btn').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); openChat(btn.dataset.den); }));
    document.getElementById('submit-comment').addEventListener('click', () => {
        const textarea = document.getElementById('new-comment-input');
        const text = textarea.value.trim();
        if (!text) return;
        const user = state.currentUser || getUser();
        const newComment = { id: 'c_' + Date.now(), author: user ? user.username : 'neon_fox_7', text, votes: 1, time: 'just now', replies: [] };
        if (!state.comments[postId]) state.comments[postId] = [];
        state.comments[postId].unshift(newComment);
        post.comments++;
        textarea.value = '';
        document.getElementById('comments-list').innerHTML = state.comments[postId].map(renderComment).join('');
        showToast('🐾 Comment posted!');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderComment(comment) {
    const author = getAnimal(comment.author);
    const user = getUser();
    const avatar = author ? author.emoji : (user && comment.author === user.username ? (user.avatar || '🐾') : '🐾');
    const name = author ? author.name : comment.author;
    const repliesHtml = (comment.replies || []).length ? `<div class="comment-replies">${comment.replies.map(renderComment).join('')}</div>` : '';
    return `<div class="comment">
    <div class="comment-author">
      <div class="comment-avatar">${avatar}</div>
      <span class="comment-author-name">${name}</span>
      <span class="comment-meta">· ${comment.time}</span>
    </div>
    <div class="comment-text">${escapeHtml(comment.text)}</div>
    <div class="comment-actions">
      <div class="comment-vote"><button class="comment-action">▲</button><span style="font-size:12px;color:var(--neon-green);">${formatVotes(comment.votes)}</span><button class="comment-action">▼</button></div>
      <button class="comment-action">💬 Reply</button>
    </div>
    ${repliesHtml}
  </div>`;
}

// =====================================================
// DEN VIEW
// =====================================================
function openDen(denId) {
    const den = getDen(denId);
    if (!den) return;
    state.currentDen = denId;
    hideAllViews();
    const view = document.getElementById('den-view');
    view.classList.remove('hidden');
    const denPosts = state.posts.filter(p => p.den === denId);
    view.innerHTML = `
    <button class="back-btn" id="den-back-btn">← Back</button>
    <div class="den-banner" style="background:linear-gradient(135deg,${den.color}55,${den.color}22);border-color:${den.color};">
      <div class="den-banner-content">
        <div class="den-banner-icon">${den.emoji}</div>
        <div><div class="den-banner-title">${den.name}</div><div class="den-banner-sub">${(den.members / 1000).toFixed(1)}k members</div></div>
        <button class="btn-primary" style="padding:8px 16px;font-size:14px;margin-left:auto;" onclick="openChat('${den.id}')">📡 Live Chat</button>
      </div>
    </div>
    <div style="background:var(--bg-card);border:2px solid var(--border-dim);padding:14px;font-size:16px;color:var(--text-secondary);font-family:var(--font-mono);">${den.description}</div>
    <div class="posts-feed" id="den-posts-feed">${denPosts.length ? denPosts.map(renderPostCard).join('') : '<div style="padding:40px;text-align:center;color:var(--text-muted);font-family:var(--font-mono);">No posts yet. Be the first!</div>'}</div>`;
    document.getElementById('den-back-btn').addEventListener('click', goBack);
    attachPostCardEvents();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =====================================================
// ANIMAL PROFILE
// =====================================================
function openAnimalProfile(animalId) {
    const animal = getAnimal(animalId);
    if (!animal) return;
    hideAllViews();
    const view = document.getElementById('profile-view');
    view.classList.remove('hidden');
    const posts = state.posts.filter(p => p.author === animalId);
    const den = getDen(animal.den);
    view.innerHTML = `
    <button class="back-btn" id="profile-back-btn">← Back</button>
    <div class="profile-header">
      <div class="profile-avatar-large">${animal.emoji}</div>
      <div class="profile-info">
        <div class="profile-username">${animal.name}</div>
        <div class="profile-species">${animal.species}</div>
        <div class="profile-bio">${animal.bio}</div>
        <div class="profile-badge">🏠 ${den ? den.name : animal.den}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">${(animal.badges || []).map(b => `<span class="profile-badge">${b}</span>`).join('')}</div>
        <div class="profile-stats">
          <div class="profile-stat"><div class="profile-stat-val">${animal.karma.toLocaleString()}</div><div class="profile-stat-label">Karma</div></div>
          <div class="profile-stat"><div class="profile-stat-val">${posts.length}</div><div class="profile-stat-label">Posts</div></div>
          <div class="profile-stat"><div class="profile-stat-val">${animal.joined}</div><div class="profile-stat-label">Member</div></div>
        </div>
      </div>
    </div>
    <div class="posts-feed" id="profile-posts-feed">${posts.length ? posts.map(renderPostCard).join('') : '<div style="padding:40px;text-align:center;color:var(--text-muted);font-family:var(--font-mono);">No posts yet.</div>'}</div>`;
    document.getElementById('profile-back-btn').addEventListener('click', goBack);
    attachPostCardEvents();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =====================================================
// NAVIGATION
// =====================================================
function hideAllViews() {
    ['posts-feed', 'sort-bar', 'post-detail', 'den-view', 'profile-view'].forEach(id => document.getElementById(id).classList.add('hidden'));
}
function showFeedView() {
    hideAllViews();
    document.getElementById('posts-feed').classList.remove('hidden');
    document.getElementById('sort-bar').classList.remove('hidden');
    state.currentView = 'feed';
}
function goBack() { showFeedView(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

// =====================================================
// SIDEBAR
// =====================================================
function renderMyDens() {
    const list = document.getElementById('my-dens-list');
    list.innerHTML = ['foxholes', 'wolfpack', 'raccoonitry', 'bunnybyte'].map(id => {
        const d = getDen(id);
        return d ? `<div class="den-list-item" data-den="${id}"><span class="den-icon">${d.emoji}</span><span style="font-size:14px;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${d.name}</span></div>` : '';
    }).join('');
    list.querySelectorAll('.den-list-item').forEach(item => item.addEventListener('click', () => openDen(item.dataset.den)));
}

function renderTrendingDens() {
    const container = document.getElementById('trending-dens');
    const sorted = [...DENS].sort((a, b) => b.members - a.members).slice(0, 5);
    container.innerHTML = sorted.map((den, i) => `
    <div class="trending-den-item" data-den="${den.id}">
      <div class="trend-den-icon">${den.emoji}</div>
      <div class="trend-den-info"><div class="trend-den-name">${den.name}</div><div class="trend-den-members">${(den.members / 1000).toFixed(1)}k members</div></div>
      <div class="trend-den-rank">#${i + 1}</div>
    </div>`).join('');
    container.querySelectorAll('.trending-den-item').forEach(item => item.addEventListener('click', () => openDen(item.dataset.den)));
}

function renderTopAnimals() {
    const container = document.getElementById('top-animals');
    const sorted = [...ANIMALS].sort((a, b) => b.karma - a.karma).slice(0, 5);
    container.innerHTML = sorted.map((a, i) => `
    <div class="top-animal-item" data-animal="${a.id}">
      <div class="ta-rank">${['🥇', '🥈', '🥉', '4.', '5.'][i]}</div>
      <div class="ta-avatar">${a.emoji}</div>
      <div class="ta-info"><div class="ta-name">${a.name}</div><div class="ta-karma">${a.karma.toLocaleString()} karma</div></div>
    </div>`).join('');
    container.querySelectorAll('.top-animal-item').forEach(item => item.addEventListener('click', () => openAnimalProfile(item.dataset.animal)));
}

function renderDenSelect() {
    const select = document.getElementById('post-den-select');
    select.innerHTML = DENS.map(d => `<option value="${d.id}">${d.emoji} ${d.name}</option>`).join('');
}

// =====================================================
// SORT + NAVBAR INIT
// =====================================================
function initSortBar() {
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.currentSort = btn.dataset.sort;
            renderFeed();
        });
    });
}

function initNavbar() {
    document.getElementById('logo-btn').addEventListener('click', () => { showFeedView(); renderFeed(); });
    document.querySelectorAll('.sidebar-nav-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.sidebar-nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            showFeedView(); renderFeed();
        });
    });
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        const q = searchInput.value.trim().toLowerCase();
        if (!q) return;
        const results = state.posts.filter(p => p.title.toLowerCase().includes(q) || (p.body || '').toLowerCase().includes(q));
        showFeedView();
        document.getElementById('posts-feed').innerHTML = results.length ? results.map(renderPostCard).join('') : `<div style="padding:40px;text-align:center;color:var(--text-muted);font-family:var(--font-mono);">No results for "${searchInput.value}"</div>`;
        if (results.length) attachPostCardEvents();
        showToast(`Found ${results.length} result${results.length !== 1 ? 's' : ''}`);
    });
}

// =====================================================
// CREATE POST MODAL
// =====================================================
function initCreatePostModal() {
    const overlay = document.getElementById('create-modal-overlay');
    const open = () => overlay.classList.remove('hidden');
    const close = () => overlay.classList.add('hidden');
    document.getElementById('btn-create-post').addEventListener('click', open);
    document.getElementById('btn-create-post-2').addEventListener('click', open);
    document.getElementById('modal-close').addEventListener('click', close);
    document.getElementById('cancel-post').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    const titleInput = document.getElementById('post-title');
    titleInput.addEventListener('input', () => document.getElementById('title-chars').textContent = titleInput.value.length);
    document.querySelectorAll('.post-type-tab').forEach(tab => {
        tab.addEventListener('click', () => { document.querySelectorAll('.post-type-tab').forEach(t => t.classList.remove('active')); tab.classList.add('active'); });
    });
    document.getElementById('submit-post').addEventListener('click', () => {
        const title = titleInput.value.trim();
        const body = document.getElementById('post-body').value.trim();
        const denId = document.getElementById('post-den-select').value;
        if (!title) { showToast('⚠ Please add a title.'); return; }
        const user = state.currentUser || getUser();
        const newPost = { id: 'p_' + Date.now(), title, body, author: user ? user.username : 'neon_fox_7', den: denId, votes: 1, comments: 0, time: 'just now', flair: 'discussion', flairLabel: '💬 Discussion', awards: [] };
        state.posts.unshift(newPost);
        titleInput.value = '';
        document.getElementById('post-body').value = '';
        document.getElementById('title-chars').textContent = '0';
        close();
        showFeedView();
        renderFeed();
        showToast('🎉 Post submitted to ' + (getDen(denId)?.name || denId) + '!');
    });
}

// =====================================================
// INIT
// =====================================================
function init() {
    // Load user from localStorage
    const user = getUser();
    if (user) updateNavUser(user);

    // Render feed
    renderFeed();
    renderMyDens();
    renderTrendingDens();
    renderTopAnimals();
    renderDenSelect();
    initSortBar();
    initNavbar();
    initCreatePostModal();
    buildAvatarPicker();

    // Pusher real-time
    initPusher();

    // Logout
    document.getElementById('btn-logout').addEventListener('click', () => {
        if (confirm('Log out of Encyclopedia?')) logout();
    });
    document.getElementById('profile-logout-btn').addEventListener('click', logout);

    // Profile modal
    document.getElementById('nav-user-avatar').addEventListener('click', openProfileModal);
    document.getElementById('btn-edit-profile').addEventListener('click', openProfileModal);
    document.getElementById('profile-modal-close').addEventListener('click', () => document.getElementById('profile-modal-overlay').classList.add('hidden'));
    document.getElementById('profile-modal-overlay').addEventListener('click', e => { if (e.target === document.getElementById('profile-modal-overlay')) document.getElementById('profile-modal-overlay').classList.add('hidden'); });
    document.getElementById('save-profile-btn').addEventListener('click', saveProfile);
    document.getElementById('profile-bio').addEventListener('input', e => document.getElementById('bio-chars').textContent = e.target.value.length);

    // Global chat button
    document.getElementById('btn-chat-global').addEventListener('click', () => openChat('wolfpack'));

    // Chat drawer events
    document.getElementById('chat-close').addEventListener('click', closeChat);
    document.getElementById('chat-overlay').addEventListener('click', closeChat);
    document.getElementById('chat-send').addEventListener('click', sendChatMessage);
    document.getElementById('chat-input').addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); return; }
        // Typing indicator via Pusher client events
        if (chatChannel && chatDenId) {
            try { chatChannel.trigger('client-typing', { username: state.currentUser?.displayName, isTyping: true }); } catch (e) { }
            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => {
                try { chatChannel.trigger('client-typing', { username: state.currentUser?.displayName, isTyping: false }); } catch (e) { }
            }, 1500);
        }
    });
    document.getElementById('toggle-online-panel').addEventListener('click', () => {
        document.getElementById('online-panel').classList.toggle('hidden');
    });

    // Live feed updates
    setInterval(() => {
        const p = state.posts[Math.floor(Math.random() * state.posts.length)];
        p.votes += Math.floor(Math.random() * 3);
    }, 10000);
}

document.addEventListener('DOMContentLoaded', init);
