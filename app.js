/* AKs World: private two-person chat (Firebase Auth + Firestore) */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  setPersistence, browserLocalPersistence, browserSessionPersistence
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {
  getFirestore, collection, doc, addDoc, setDoc, updateDoc, deleteDoc, deleteField,
  onSnapshot, query, orderBy, limitToLast, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

// Public project identifiers. Access is protected by Firestore security rules.
const firebaseConfig = {
  apiKey: 'AIzaSyAp_ITDCYphN9ZhMGCwY-iBua_u4uzfmX0',
  authDomain: 'aks-world-f0938.firebaseapp.com',
  projectId: 'aks-world-f0938',
  storageBucket: 'aks-world-f0938.firebasestorage.app',
  messagingSenderId: '980173373829',
  appId: '1:980173373829:web:066392d4c82a46fb1784ec'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = id => document.getElementById(id);
const QUICK_REACTIONS = ['❤️', '😍', '😂', '🥺', '✨', '🔥'];
const EMOJIS = ['❤️', '💖', '💕', '🥰', '😍', '😘', '🤗', '🥺', '🥹', '😊', '🫶', '💋', '🌹', '✨', '🌙', '😂', '🤣', '😅', '😉', '🤭', '😜', '🥳', '😴', '😭', '😤', '🙈', '☕', '🍫', '🍕', '🎶', '🎁', '🎉', '🔥', '🌸', '🦋', '👍', '🙏', '💪', '📞', '✅'];

let me = null;
let messages = [];
let names = {};
let unsubscribers = [];
let replyingTo = null;
let openReactId = null;
let search = '';
let firstLoad = true;

// Remove data left behind by the old demo version
try { localStorage.removeItem('aks_world_state_v1'); } catch { /* storage unavailable */ }

function readPref(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function writePref(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
}

// ---------- Helpers ----------
function node(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}
const myName = () => names[me?.uid] || (me?.email || 'A')[0].toUpperCase();
const partnerName = () => Object.entries(names).find(([id]) => id !== me?.uid)?.[1] || 'Partner';
const nameOf = uid => (uid === me?.uid ? myName() : partnerName());
const timeOf = m => m.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function dayOf(date) {
  if (date.toDateString() === new Date().toDateString()) return 'Today';
  return date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

function toast(text) {
  const t = node('div', 'toast');
  t.appendChild(node('span', '', text));
  $('toastContainer').appendChild(t);
  setTimeout(() => t.remove(), 3200);
}
const failed = err => {
  console.error(err);
  toast('Could not save. Check your internet and try again.');
};

// ---------- Login ----------
function showLoginError(text) {
  $('loginError').textContent = text;
  $('loginError').classList.toggle('hidden', !text);
}

$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const email = $('emailInput').value.trim();
  const password = $('passwordInput').value;
  if (!email || !password) return showLoginError('Email and password rendum type pannunga.');

  showLoginError('');
  $('loginBtn').disabled = true;
  try {
    await setPersistence(auth, $('rememberInput').checked ? browserLocalPersistence : browserSessionPersistence);
    await signInWithEmailAndPassword(auth, email, password);
    $('passwordInput').value = '';
  } catch (err) {
    console.error(err);
    showLoginError(
      err.code === 'auth/too-many-requests' ? 'Romba attempts aayiduchu. Konja neram kazhichu try pannunga.'
        : err.code === 'auth/network-request-failed' ? 'Internet connection check pannunga.'
          : 'Email illa password thappu.'
    );
  } finally {
    $('loginBtn').disabled = false;
  }
});

$('togglePasswordBtn').onclick = () => {
  const show = $('passwordInput').type === 'password';
  $('passwordInput').type = show ? 'text' : 'password';
  $('togglePasswordBtn').querySelector('.eye-open').classList.toggle('hidden', show);
  $('togglePasswordBtn').querySelector('.eye-closed').classList.toggle('hidden', !show);
};

$('logoutBtn').onclick = () => signOut(auth);

onAuthStateChanged(auth, user => {
  unsubscribers.forEach(stop => stop());
  unsubscribers = [];
  me = user;
  messages = [];
  names = {};
  firstLoad = true;
  replyingTo = null;
  $('replyBar').classList.add('hidden');
  $('msgInput').value = '';
  $('messagesList').replaceChildren();
  $('pinnedList').replaceChildren();
  $('loginScreen').classList.toggle('hidden', Boolean(user));
  $('appShell').classList.toggle('hidden', !user);
  if (user) listen();
});

// ---------- Live data ----------
function onDenied(err) {
  console.error(err);
  if (err.code === 'permission-denied') {
    showLoginError('Intha account-ku access illa.');
    signOut(auth);
  } else {
    toast('Connection problem. Page-a refresh pannunga.');
  }
}

function listen() {
  unsubscribers.push(onSnapshot(collection(db, 'profiles'), snap => {
    names = {};
    snap.forEach(d => { names[d.id] = d.data().name; });
    render();
  }, onDenied));

  const q = query(collection(db, 'messages'), orderBy('createdAt'), limitToLast(500));
  unsubscribers.push(onSnapshot(q, snap => {
    const added = snap.docChanges().filter(c => c.type === 'added');
    messages = snap.docs.map(d => {
      const data = d.data({ serverTimestamps: 'estimate' });
      return { id: d.id, ...data, date: data.createdAt ? data.createdAt.toDate() : new Date() };
    });
    render();
    if (firstLoad) scrollDown();
    else if (added.length) {
      const latest = added[added.length - 1].doc.data();
      if (latest.uid !== me.uid) notify(latest.text);
      scrollDown();
    }
    firstLoad = false;
  }, onDenied));
}

// ---------- Rendering ----------
function render() {
  if (!me) return;
  const mine = myName();
  const partner = partnerName();
  $('sidebarMyAvatar').textContent = mine[0].toUpperCase();
  $('sidebarPartnerAvatar').textContent = partner[0].toUpperCase();
  $('headerPartnerInitial').textContent = partner[0].toUpperCase();
  $('sidebarCoupleNames').textContent = `${mine} & ${partner}`;
  $('headerTitle').textContent = partner;
  if (document.activeElement !== $('settingMyName')) $('settingMyName').value = mine;

  renderMessages();
  renderPinned();
}

function actionButton(label, title, onClick) {
  const b = node('button', 'msg-action-btn', label);
  b.type = 'button';
  b.title = title;
  b.onclick = e => { e.stopPropagation(); onClick(); };
  return b;
}

function renderMessages() {
  const list = $('messagesList');
  const scroll = list.scrollTop;
  list.replaceChildren();
  const term = search.trim().toLowerCase();
  const shown = messages.filter(m => !term || m.text.toLowerCase().includes(term));
  $('searchCount').textContent = term ? `${shown.length} found` : '';
  $('navMessageCount').textContent = messages.length;

  if (!shown.length) {
    const empty = node('div', 'empty-state');
    empty.appendChild(node('h4', '', term ? 'No matching messages' : 'Your quiet space is ready'));
    list.appendChild(empty);
  }

  let lastDay = '';
  shown.forEach(m => {
    const day = dayOf(m.date);
    if (day !== lastDay) {
      lastDay = day;
      list.appendChild(node('div', 'date-divider', day));
    }

    const row = node('div', `msg-row ${m.uid === me.uid ? 'mine' : 'partner'}`);
    row.dataset.id = m.id;
    const wrap = node('div', 'msg-bubble-wrap');
    const bubble = node('div', 'msg-bubble');
    bubble.onclick = () => row.classList.toggle('show-actions');

    if (m.pinned) bubble.appendChild(node('div', 'msg-pin-tag', '📌 Pinned'));
    const original = m.replyTo && messages.find(x => x.id === m.replyTo);
    if (original) {
      const quote = node('div', 'msg-reply-quote');
      quote.appendChild(node('strong', '', nameOf(original.uid)));
      quote.appendChild(document.createTextNode(original.text.slice(0, 72)));
      bubble.appendChild(quote);
    }
    bubble.appendChild(node('p', 'msg-text', m.text));
    const meta = node('div', 'msg-meta');
    meta.appendChild(node('span', '', timeOf(m)));
    bubble.appendChild(meta);

    if (openReactId === m.id) {
      const bar = node('div', 'quick-react-bar');
      QUICK_REACTIONS.forEach(emoji => {
        const b = node('button', '', emoji);
        b.type = 'button';
        b.onclick = e => { e.stopPropagation(); react(m, emoji); };
        bar.appendChild(b);
      });
      bubble.appendChild(bar);
    }
    wrap.appendChild(bubble);

    const reactions = Object.values(m.reactions || {});
    if (reactions.length) {
      const box = node('div', 'msg-reactions');
      [...new Set(reactions)].forEach(emoji => {
        const count = reactions.filter(r => r === emoji).length;
        const pill = node('button', 'reaction-pill', count > 1 ? `${emoji} ${count}` : emoji);
        pill.type = 'button';
        pill.onclick = () => react(m, emoji);
        box.appendChild(pill);
      });
      wrap.appendChild(box);
    }

    const actions = node('div', 'msg-actions');
    actions.appendChild(actionButton('😊', 'React', () => {
      openReactId = openReactId === m.id ? null : m.id;
      renderMessages();
    }));
    actions.appendChild(actionButton('↩️', 'Reply', () => startReply(m)));
    actions.appendChild(actionButton('📌', m.pinned ? 'Unpin' : 'Pin', () => togglePin(m)));
    actions.appendChild(actionButton('📋', 'Copy', () => {
      navigator.clipboard?.writeText(m.text).then(() => toast('Message copied'));
    }));
    if (m.uid === me.uid) {
      actions.appendChild(actionButton('🗑️', 'Delete', () => {
        if (confirm('Intha message-a delete pannava?')) deleteDoc(doc(db, 'messages', m.id)).catch(failed);
      }));
    }

    row.appendChild(wrap);
    row.appendChild(actions);
    list.appendChild(row);
  });
  list.scrollTop = scroll;
}

function renderPinned() {
  const pinned = messages.filter(m => m.pinned).reverse();
  $('navPinnedCount').textContent = pinned.length;
  $('pinnedStrip').classList.toggle('hidden', !pinned.length);
  if (pinned.length) {
    $('pinnedStripText').textContent = `${nameOf(pinned[0].uid)}: ${pinned[0].text}`;
    $('pinnedStripJumpBtn').onclick = () => jumpTo(pinned[0].id);
  }

  const list = $('pinnedList');
  list.replaceChildren();
  if (!pinned.length) {
    const empty = node('div', 'empty-state');
    empty.appendChild(node('h4', '', 'No pinned notes yet'));
    list.appendChild(empty);
  }
  pinned.forEach(m => {
    const card = node('div', 'pinned-card glass');
    const head = node('div', 'pinned-card-head');
    head.appendChild(node('strong', '', nameOf(m.uid)));
    head.appendChild(node('span', '', `${dayOf(m.date)} • ${timeOf(m)}`));
    const actions = node('div', 'pinned-card-actions');
    const jump = node('button', 'link-btn', 'Jump to message');
    jump.onclick = () => jumpTo(m.id);
    const unpin = node('button', 'link-btn', 'Unpin');
    unpin.onclick = () => togglePin(m);
    actions.append(jump, unpin);
    card.append(head, node('p', '', m.text), actions);
    list.appendChild(card);
  });
}

function scrollDown() {
  requestAnimationFrame(() => { $('messagesList').scrollTop = $('messagesList').scrollHeight; });
}

function jumpTo(id) {
  switchView('chat');
  const target = $('messagesList').querySelector(`[data-id="${id}"]`);
  if (!target) return;
  target.scrollIntoView({ block: 'center' });
  target.classList.add('highlighted');
  setTimeout(() => target.classList.remove('highlighted'), 1600);
}

// ---------- Actions ----------
function send() {
  const text = $('msgInput').value.trim();
  if (!text || !me) return;
  const replyTo = replyingTo;
  $('msgInput').value = '';
  $('msgInput').style.height = 'auto';
  clearReply();
  $('emojiPicker').classList.add('hidden');
  addDoc(collection(db, 'messages'), {
    uid: me.uid, text, replyTo, reactions: {}, pinned: false, createdAt: serverTimestamp()
  }).catch(err => {
    $('msgInput').value = text;
    failed(err);
  });
}

function react(m, emoji) {
  openReactId = null;
  const same = m.reactions?.[me.uid] === emoji;
  updateDoc(doc(db, 'messages', m.id), { [`reactions.${me.uid}`]: same ? deleteField() : emoji }).catch(failed);
  renderMessages();
}

function togglePin(m) {
  updateDoc(doc(db, 'messages', m.id), { pinned: !m.pinned }).catch(failed);
}

function startReply(m) {
  replyingTo = m.id;
  $('replyBarAuthor').textContent = `Replying to ${nameOf(m.uid)}`;
  $('replyBarText').textContent = m.text;
  $('replyBar').classList.remove('hidden');
  $('msgInput').focus();
}

function clearReply() {
  replyingTo = null;
  $('replyBar').classList.add('hidden');
}

// ---------- Notifications ----------
let notificationsOn = readPref('aks_notifications', 'on') === 'on';

function updateNotifUI() {
  $('notifToggleBtn').classList.toggle('muted', !notificationsOn);
  $('notifToggleBtn').querySelector('.bell-on').classList.toggle('hidden', !notificationsOn);
  $('notifToggleBtn').querySelector('.bell-off').classList.toggle('hidden', notificationsOn);
  $('settingNotifications').checked = notificationsOn;
}

function setNotifications(on) {
  notificationsOn = on;
  writePref('aks_notifications', on ? 'on' : 'off');
  updateNotifUI();
  if (on && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  toast(on ? 'Notifications ON' : 'Notifications OFF');
}

function notify(text) {
  if (!notificationsOn || !document.hidden) return;
  if ('Notification' in window && Notification.permission === 'granted') {
    try { new Notification(`AKs World • ${partnerName()}`, { body: text }); } catch { /* not supported */ }
  }
}

// ---------- Views, search, settings ----------
function switchView(view) {
  $('sidebar').classList.remove('open');
  $('sidebarBackdrop').classList.add('hidden');
  $('viewChat').classList.toggle('hidden', view !== 'chat');
  $('viewPinned').classList.toggle('hidden', view !== 'pinned');
  $('viewSettings').classList.toggle('hidden', view !== 'settings');
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === view));
}

document.querySelectorAll('[data-view]').forEach(b => { b.onclick = () => switchView(b.dataset.view); });
$('pinnedStripViewAll').onclick = () => switchView('pinned');
$('quickSettingsBtn').onclick = () => switchView('settings');
$('openSidebarBtn').onclick = () => {
  $('sidebar').classList.add('open');
  $('sidebarBackdrop').classList.remove('hidden');
};
$('closeSidebarBtn').onclick = $('sidebarBackdrop').onclick = () => {
  $('sidebar').classList.remove('open');
  $('sidebarBackdrop').classList.add('hidden');
};

function closeSearch() {
  search = '';
  $('searchInput').value = '';
  $('searchBar').classList.add('hidden');
  renderMessages();
}
$('searchToggleBtn').onclick = () => {
  if (!$('searchBar').classList.contains('hidden')) return closeSearch();
  switchView('chat');
  $('searchBar').classList.remove('hidden');
  $('searchInput').focus();
};
$('closeSearchBtn').onclick = closeSearch;
$('searchInput').oninput = () => { search = $('searchInput').value; renderMessages(); };

$('composerForm').onsubmit = e => { e.preventDefault(); send(); };
$('msgInput').onkeydown = e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
};
$('msgInput').oninput = () => {
  $('msgInput').style.height = 'auto';
  $('msgInput').style.height = `${Math.min($('msgInput').scrollHeight, 132)}px`;
};
$('cancelReplyBtn').onclick = clearReply;

EMOJIS.forEach(emoji => {
  const b = node('button', 'emoji-cell', emoji);
  b.type = 'button';
  b.onclick = () => { $('msgInput').value += emoji; $('msgInput').focus(); };
  $('emojiGrid').appendChild(b);
});
$('emojiBtn').onclick = e => { e.stopPropagation(); $('emojiPicker').classList.toggle('hidden'); };
document.addEventListener('click', e => {
  if (!$('emojiPicker').contains(e.target)) $('emojiPicker').classList.add('hidden');
});

$('messagesList').addEventListener('scroll', () => {
  const l = $('messagesList');
  $('scrollBottomBtn').classList.toggle('hidden', l.scrollHeight - l.scrollTop - l.clientHeight < 160);
});
$('scrollBottomBtn').onclick = scrollDown;

$('saveProfileBtn').onclick = () => {
  const name = $('settingMyName').value.trim();
  if (!name) return toast('Peru type pannunga');
  setDoc(doc(db, 'profiles', me.uid), { name }).then(() => toast('Saved')).catch(failed);
};

$('notifToggleBtn').onclick = () => setNotifications(!notificationsOn);
$('settingNotifications').onchange = () => setNotifications($('settingNotifications').checked);

function applyLook() {
  const theme = readPref('aks_theme', 'violet');
  const wallpaper = readPref('aks_wallpaper', 'aurora');
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.wallpaper = wallpaper;
  document.querySelectorAll('[data-theme-choice]').forEach(b => b.classList.toggle('active', b.dataset.themeChoice === theme));
  document.querySelectorAll('[data-wp-choice]').forEach(b => b.classList.toggle('active', b.dataset.wpChoice === wallpaper));
}
document.querySelectorAll('[data-theme-choice]').forEach(b => {
  b.onclick = () => { writePref('aks_theme', b.dataset.themeChoice); applyLook(); };
});
document.querySelectorAll('[data-wp-choice]').forEach(b => {
  b.onclick = () => { writePref('aks_wallpaper', b.dataset.wpChoice); applyLook(); };
});

$('exportTxtBtn').onclick = () => {
  const lines = messages.map(m => `[${dayOf(m.date)} ${timeOf(m)}] ${nameOf(m.uid)}: ${m.text}`);
  const a = node('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  a.download = 'aks-world-chat.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

applyLook();
updateNotifUI();
