/* ==========================================================================
   AKs World — Interactive Client Application
   Local persistence via localStorage + Multi-Tab Live Sync via BroadcastChannel
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'aks_world_state_v1';
  const CHANNEL_NAME = 'aks_world_live_sync_v1';

  const QUICK_REACTIONS = ['❤️', '😍', '😂', '🥺', '✨', '🔥'];
  const EMOJI_CATEGORIES = [
    {
      icon: '❤️',
      items: ['❤️', '💖', '💗', '💓', '💕', '💞', '💘', '🥰', '😍', '😘', '🤗', '🥺', '🥹', '😊', '🫶', '💋', '🌹', '✨', '💫', '🌙', '⭐']
    },
    {
      icon: '😂',
      items: ['😂', '🤣', '😅', '😄', '😁', '😉', '😌', '😏', '🤭', '😜', '🤪', '🤩', '🥳', '😎', '😴', '🤯', '😭', '😤', '🙈', '🙉', '🙊']
    },
    {
      icon: '☕',
      items: ['☕', '🍵', '🍫', '🍰', '🍓', '🍕', '🍜', '🍿', '🎶', '🎧', '🎬', '📸', '🎁', '🎈', '🎉', '🔥', '🌈', '☁️', '🌸', '🦋', '🏠']
    },
    {
      icon: '👍',
      items: ['👍', '👏', '🙌', '🙏', '🤝', '✌️', '🤞', '🤙', '💪', '👀', '💬', '📞', '🎥', '⏰', '✅', '💯', '🎉', '💌', '📍', '🛫', '🚗']
    }
  ];

  const AUTO_REPLIES = [
    'Always here for you ❤️',
    'Aww that made me smile so much ✨',
    'Miss you already 🥺',
    'Best part of my day is talking to you 💖',
    'Haha stoppp, you always know how to cheer me up 😂',
    'Call me when you are free? 📞',
    'Saving that thought in my heart forever 🫶'
  ];

  const DEFAULT_PROFILE = {
    myName: 'A',
    partnerName: 'K',
    email: '',
    startDate: '',
    theme: 'violet',
    wallpaper: 'aurora',
    autoReply: true,
    ringtone: true,
    notifications: true
  };

  // ---------------- DOM Helpers ----------------
  const $ = id => document.getElementById(id);
  const el = {
    loginScreen: $('loginScreen'),
    loginForm: $('loginForm'),
    emailInput: $('emailInput'),
    passwordInput: $('passwordInput'),
    togglePasswordBtn: $('togglePasswordBtn'),
    rememberInput: $('rememberInput'),
    customizeEntryBtn: $('customizeEntryBtn'),
    entryNamesRow: $('entryNamesRow'),
    myNameInput: $('myNameInput'),
    partnerNameInput: $('partnerNameInput'),
    appShell: $('appShell'),

    sidebar: $('sidebar'),
    sidebarBackdrop: $('sidebarBackdrop'),
    openSidebarBtn: $('openSidebarBtn'),
    closeSidebarBtn: $('closeSidebarBtn'),
    sidebarMyAvatar: $('sidebarMyAvatar'),
    sidebarPartnerAvatar: $('sidebarPartnerAvatar'),
    sidebarCoupleNames: $('sidebarCoupleNames'),
    daysCounterBadge: $('daysCounterBadge'),
    navMessageCount: $('navMessageCount'),
    navPhotoCount: $('navPhotoCount'),
    navPinnedCount: $('navPinnedCount'),
    simVoiceCallBtn: $('simVoiceCallBtn'),
    simVideoCallBtn: $('simVideoCallBtn'),
    logoutBtn: $('logoutBtn'),

    headerPartnerInitial: $('headerPartnerInitial'),
    headerTitle: $('headerTitle'),
    headerStatus: $('headerStatus'),
    notifToggleBtn: $('notifToggleBtn'),
    searchToggleBtn: $('searchToggleBtn'),
    voiceCallBtn: $('voiceCallBtn'),
    videoCallBtn: $('videoCallBtn'),
    quickSettingsBtn: $('quickSettingsBtn'),
    searchBar: $('searchBar'),
    searchInput: $('searchInput'),
    searchCount: $('searchCount'),
    closeSearchBtn: $('closeSearchBtn'),
    pinnedStrip: $('pinnedStrip'),
    pinnedStripJumpBtn: $('pinnedStripJumpBtn'),
    pinnedStripText: $('pinnedStripText'),
    pinnedStripViewAll: $('pinnedStripViewAll'),

    viewChat: $('viewChat'),
    viewGallery: $('viewGallery'),
    viewPinned: $('viewPinned'),
    viewSettings: $('viewSettings'),
    dropOverlay: $('dropOverlay'),
    messagesList: $('messagesList'),
    typingIndicator: $('typingIndicator'),
    typingName: $('typingName'),
    scrollBottomBtn: $('scrollBottomBtn'),

    replyBar: $('replyBar'),
    replyBarAuthor: $('replyBarAuthor'),
    replyBarText: $('replyBarText'),
    cancelReplyBtn: $('cancelReplyBtn'),
    sendAsMeBtn: $('sendAsMeBtn'),
    sendAsPartnerBtn: $('sendAsPartnerBtn'),
    recordingBar: $('recordingBar'),
    recordingTimer: $('recordingTimer'),
    cancelRecordBtn: $('cancelRecordBtn'),
    sendRecordBtn: $('sendRecordBtn'),
    composerForm: $('composerForm'),
    photoBtn: $('photoBtn'),
    photoInput: $('photoInput'),
    emojiBtn: $('emojiBtn'),
    msgInput: $('msgInput'),
    voiceNoteBtn: $('voiceNoteBtn'),
    sendBtn: $('sendBtn'),
    emojiPicker: $('emojiPicker'),
    emojiTabs: $('emojiTabs'),
    emojiGrid: $('emojiGrid'),

    galleryGrid: $('galleryGrid'),
    gallerySubtitle: $('gallerySubtitle'),
    galleryAddPhotoBtn: $('galleryAddPhotoBtn'),
    pinnedList: $('pinnedList'),

    settingMyName: $('settingMyName'),
    settingPartnerName: $('settingPartnerName'),
    settingStartDate: $('settingStartDate'),
    saveProfileBtn: $('saveProfileBtn'),
    settingNotifications: $('settingNotifications'),
    settingAutoReply: $('settingAutoReply'),
    settingRingtone: $('settingRingtone'),
    exportChatBtn: $('exportChatBtn'),
    exportTxtBtn: $('exportTxtBtn'),
    clearChatBtn: $('clearChatBtn'),

    incomingCallModal: $('incomingCallModal'),
    incomingAvatar: $('incomingAvatar'),
    incomingCallerName: $('incomingCallerName'),
    incomingCallType: $('incomingCallType'),
    rejectCallBtn: $('rejectCallBtn'),
    acceptCallBtn: $('acceptCallBtn'),

    activeCallModal: $('activeCallModal'),
    callModeLabel: $('callModeLabel'),
    expandCallBtn: $('expandCallBtn'),
    minimizeCallBtn: $('minimizeCallBtn'),
    inCallChatPanel: $('inCallChatPanel'),
    closeInCallChatBtn: $('closeInCallChatBtn'),
    inCallMessages: $('inCallMessages'),
    inCallChatForm: $('inCallChatForm'),
    inCallMsgInput: $('inCallMsgInput'),
    toggleCallChatBtn: $('toggleCallChatBtn'),
    inCallUnreadBadge: $('inCallUnreadBadge'),
    remoteVideo: $('remoteVideo'),
    remotePlaceholder: $('remotePlaceholder'),
    callPartnerAvatar: $('callPartnerAvatar'),
    callPartnerName: $('callPartnerName'),
    callStatusText: $('callStatusText'),
    callTimer: $('callTimer'),
    callNoticeText: $('callNoticeText'),
    localPip: $('localPip'),
    localVideo: $('localVideo'),
    toggleMuteBtn: $('toggleMuteBtn'),
    toggleCamBtn: $('toggleCamBtn'),
    hangUpBtn: $('hangUpBtn'),

    lightboxModal: $('lightboxModal'),
    lightboxAuthor: $('lightboxAuthor'),
    lightboxTime: $('lightboxTime'),
    lightboxDownload: $('lightboxDownload'),
    closeLightboxBtn: $('closeLightboxBtn'),
    lightboxImg: $('lightboxImg'),

    toastContainer: $('toastContainer'),
    particleCanvas: $('particleCanvas')
  };

  // ---------------- App State ----------------
  let state = loadState();
  let activeView = 'chat';
  let activeSender = 'me';
  let replyingToId = null;
  let searchQuery = '';
  let lastDeleted = null;
  let openReactId = null;
  let typingHideTimer = null;
  let autoReplyTimer = null;
  let currentEmojiCat = 0;

  // Call state
  let callState = {
    active: false,
    incoming: false,
    mode: 'video',
    stream: null,
    muted: false,
    camOff: false,
    chatOpen: false,
    unreadDuringCall: 0,
    startTime: 0,
    timerId: null,
    connectTimer: null
  };
  let ringInterval = null;
  let audioCtx = null;

  // Voice recording state
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordStart = 0;
  let recordTimerId = null;
  let recordCancelled = false;

  // Multi-tab sync
  let channel = null;
  const tabId = Math.random().toString(36).slice(2, 10);
  if ('BroadcastChannel' in window) {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = onChannelMessage;
  }

  // ---------------- Persistence ----------------
  function uid() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function initialSeedMessages() {
    const now = Date.now();
    return [
      {
        id: uid(),
        sender: 'partner',
        type: 'text',
        text: 'Welcome to AKs World ❤️ Just our little private corner.',
        ts: now - 1000 * 60 * 14,
        reactions: ['❤️'],
        pinned: true,
        read: true
      },
      {
        id: uid(),
        sender: 'me',
        type: 'text',
        text: 'Finally set this up! Try sending a photo, voice note, or switching sender below to preview a live chat.',
        ts: now - 1000 * 60 * 8,
        reactions: ['✨'],
        pinned: false,
        read: true
      },
      {
        id: uid(),
        sender: 'partner',
        type: 'text',
        text: 'You can also test a Voice or Video call anytime using the buttons on top 📞🎥',
        ts: now - 1000 * 60 * 3,
        reactions: [],
        pinned: false,
        read: true
      }
    ];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          loggedIn: Boolean(parsed.loggedIn),
          profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) },
          messages: Array.isArray(parsed.messages) ? parsed.messages : initialSeedMessages()
        };
      }
    } catch {
      // Ignore storage parsing errors
    }
    return {
      loggedIn: false,
      profile: { ...DEFAULT_PROFILE },
      messages: initialSeedMessages()
    };
  }

  function saveState(broadcast = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      if (err && err.name === 'QuotaExceededError') {
        showToast('Storage is almost full. Try exporting or removing older photos.');
      }
    }
    if (broadcast && channel) {
      channel.postMessage({ type: 'sync', from: tabId });
    }
  }

  function onChannelMessage(event) {
    const data = event.data;
    if (!data || data.from === tabId) return;

    if (data.type === 'sync') {
      const keepLogin = state.loggedIn;
      const prevIds = new Set(state.messages.map(m => m.id));
      state = loadState();
      state.loggedIn = keepLogin;
      applyThemeAndWallpaper();
      refreshProfileUI();
      renderAll();

      const freshIncoming = state.messages.filter(m => !prevIds.has(m.id) && m.type !== 'call');
      if (freshIncoming.length > 0) {
        const latest = freshIncoming[freshIncoming.length - 1];
        if (callState.active && !callState.chatOpen) {
          callState.unreadDuringCall += freshIncoming.length;
          updateInCallUnreadBadge();
        }
        notifyIncomingMessage(latest);
      }
    } else if (data.type === 'typing' && data.isTyping) {
      showTypingIndicator(data.senderName || state.profile.partnerName);
    } else if (data.type === 'incoming-call' && !callState.active) {
      showIncomingCall(data.mode || 'video', data.caller || state.profile.partnerName);
    }
  }

  // ---------------- Formatting ----------------
  function initialOf(name, fallback = 'A') {
    const clean = (name || '').trim();
    return clean ? clean[0].toUpperCase() : fallback;
  }

  function senderDisplayName(sender) {
    return sender === 'me' ? state.profile.myName : state.profile.partnerName;
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function formatDateLabel(ts) {
    const d = new Date(ts);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function highlightMatch(text, query) {
    if (!query) return escapeHTML(text);
    const safe = escapeHTML(text);
    const qSafe = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${qSafe})`, 'gi'), '<mark>$1</mark>');
  }

  // ---------------- Toasts ----------------
  function showToast(message, actionLabel, onAction) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);

    if (actionLabel && onAction) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = actionLabel;
      btn.onclick = () => {
        onAction();
        toast.remove();
      };
      toast.appendChild(btn);
    }

    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, actionLabel ? 5000 : 3200);
  }

  // ---------------- Theme & Starlight Canvas ----------------
  function applyThemeAndWallpaper() {
    document.documentElement.setAttribute('data-theme', state.profile.theme || 'violet');
    document.documentElement.setAttribute('data-wallpaper', state.profile.wallpaper || 'aurora');

    document.querySelectorAll('[data-theme-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeChoice === state.profile.theme);
    });
    document.querySelectorAll('[data-wp-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.wpChoice === state.profile.wallpaper);
    });
  }

  function initParticles() {
    const canvas = el.particleCanvas;
    const ctx = canvas.getContext('2d');
    let stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: Math.min(75, Math.floor(window.innerWidth / 22)) }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.4,
        a: Math.random(),
        s: Math.random() * 0.015 + 0.004
      }));
    }

    function draw() {
      if (state.profile.wallpaper === 'stars') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        stars.forEach(st => {
          st.a += st.s;
          const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(st.a));
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 244, 255, ${alpha.toFixed(3)})`;
          ctx.fill();
        });
      }
      requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    draw();
  }

  // ---------------- Auth / Screen Switching ----------------
  function showApp(on) {
    state.loggedIn = on;
    el.loginScreen.classList.toggle('hidden', on);
    el.appShell.classList.toggle('hidden', !on);
    if (el.rememberInput.checked || !on) {
      saveState(false);
    }
    if (on) {
      refreshProfileUI();
      renderAll();
      scrollToBottom(false);
      el.msgInput.focus();
    }
  }

  function refreshProfileUI() {
    const my = state.profile.myName || 'A';
    const partner = state.profile.partnerName || 'K';
    const myInit = initialOf(my, 'A');
    const pInit = initialOf(partner, 'K');

    el.sidebarMyAvatar.textContent = myInit;
    el.sidebarPartnerAvatar.textContent = pInit;
    el.sidebarCoupleNames.textContent = `${my} & ${partner}`;
    el.headerPartnerInitial.textContent = pInit;
    el.headerTitle.textContent = partner;
    el.incomingAvatar.textContent = pInit;
    el.incomingCallerName.textContent = partner;
    el.callPartnerAvatar.textContent = pInit;
    el.callPartnerName.textContent = partner;
    el.typingName.textContent = partner;

    el.sendAsMeBtn.textContent = `You (${my})`;
    el.sendAsPartnerBtn.textContent = `Partner (${partner})`;

    el.settingMyName.value = my;
    el.settingPartnerName.value = partner;
    el.settingStartDate.value = state.profile.startDate || '';
    el.settingNotifications.checked = Boolean(state.profile.notifications);
    el.settingAutoReply.checked = Boolean(state.profile.autoReply);
    el.settingRingtone.checked = Boolean(state.profile.ringtone);
    updateNotifUI();

    if (state.profile.startDate) {
      const start = new Date(state.profile.startDate + 'T00:00:00');
      const diffDays = Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24));
      if (!Number.isNaN(diffDays) && diffDays >= 0) {
        el.daysCounterBadge.textContent = `${diffDays.toLocaleString()} day${diffDays === 1 ? '' : 's'} together`;
      } else {
        el.daysCounterBadge.textContent = 'Countdown to your day';
      }
    } else {
      el.daysCounterBadge.textContent = 'Together forever';
    }
  }

  function switchView(viewName) {
    activeView = viewName;
    closeSidebar();
    el.viewChat.classList.toggle('hidden', viewName !== 'chat');
    el.viewGallery.classList.toggle('hidden', viewName !== 'gallery');
    el.viewPinned.classList.toggle('hidden', viewName !== 'pinned');
    el.viewSettings.classList.toggle('hidden', viewName !== 'settings');

    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    if (viewName === 'gallery') renderGallery();
    if (viewName === 'pinned') renderPinned();
    if (viewName === 'chat') scrollToBottom(false);
  }

  function closeSidebar() {
    el.sidebar.classList.remove('open');
    el.sidebarBackdrop.classList.add('hidden');
  }

  // ---------------- Badges & Pinned Banner ----------------
  function updateCounters() {
    const msgs = state.messages.filter(m => m.type !== 'call');
    const photos = state.messages.filter(m => m.type === 'image');
    const pinned = state.messages.filter(m => m.pinned);

    el.navMessageCount.textContent = msgs.length;
    el.navPhotoCount.textContent = photos.length;
    el.navPinnedCount.textContent = pinned.length;

    if (pinned.length > 0 && activeView === 'chat') {
      const latest = pinned[pinned.length - 1];
      const preview = latest.type === 'image'
        ? (latest.text || 'Pinned photo')
        : latest.type === 'audio'
          ? 'Pinned voice note'
          : latest.text;
      el.pinnedStripText.textContent = `${senderDisplayName(latest.sender)}: ${preview}`;
      el.pinnedStrip.classList.remove('hidden');
      el.pinnedStripJumpBtn.onclick = () => jumpToMessage(latest.id);
    } else {
      el.pinnedStrip.classList.add('hidden');
    }
  }

  // ---------------- Message Rendering ----------------
  function renderAll() {
    renderMessages();
    if (callState.active) renderInCallMessages();
    if (activeView === 'gallery') renderGallery();
    if (activeView === 'pinned') renderPinned();
    updateCounters();
  }

  function renderInCallMessages() {
    const box = el.inCallMessages;
    if (!box) return;
    box.innerHTML = '';
    const chatMsgs = state.messages.filter(m => m.type !== 'call').slice(-40);
    if (chatMsgs.length === 0) {
      box.innerHTML = '<div class="incall-empty">No messages yet. Say hi while calling ❤️</div>';
      return;
    }
    chatMsgs.forEach(msg => {
      const bubble = document.createElement('div');
      bubble.className = `incall-msg ${msg.sender}`;
      if (msg.type === 'image') {
        const img = document.createElement('img');
        img.src = msg.src;
        img.alt = 'Shared photo';
        img.onclick = () => openLightbox(msg);
        bubble.appendChild(img);
        if (msg.text) {
          const span = document.createElement('div');
          span.style.marginTop = '4px';
          span.textContent = msg.text;
          bubble.appendChild(span);
        }
      } else if (msg.type === 'audio') {
        bubble.textContent = `🎤 Voice note (${formatDuration(msg.duration || 0)})`;
      } else {
        bubble.textContent = msg.text;
      }
      const time = document.createElement('small');
      time.textContent = formatTime(msg.ts);
      bubble.appendChild(time);
      box.appendChild(bubble);
    });
    requestAnimationFrame(() => {
      box.scrollTop = box.scrollHeight;
    });
  }

  function setInCallChatOpen(open) {
    callState.chatOpen = open;
    el.inCallChatPanel.classList.toggle('hidden', !open);
    el.toggleCallChatBtn.classList.toggle('chat-open', open);
    if (open) {
      callState.unreadDuringCall = 0;
      updateInCallUnreadBadge();
      renderInCallMessages();
      el.inCallMsgInput.focus();
    }
  }

  function updateInCallUnreadBadge() {
    const n = callState.unreadDuringCall;
    el.inCallUnreadBadge.textContent = n > 9 ? '9+' : String(n);
    el.inCallUnreadBadge.classList.toggle('hidden', n <= 0 || callState.chatOpen);
  }

  function renderMessages() {
    const list = el.messagesList;
    const prevScrollBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 90;
    list.innerHTML = '';

    const q = searchQuery.trim().toLowerCase();
    let matches = 0;

    if (state.messages.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <h4>Your quiet space is ready</h4>
          <p>Send a message, drop a photo, or record a voice note to begin your story in AKs World.</p>
        </div>
      `;
      el.searchCount.textContent = '';
      return;
    }

    let lastDate = '';

    state.messages.forEach(msg => {
      if (q) {
        const textHay = `${msg.text || ''} ${senderDisplayName(msg.sender)}`.toLowerCase();
        if (!textHay.includes(q)) return;
        matches++;
      }

      const dateLabel = formatDateLabel(msg.ts);
      if (dateLabel !== lastDate) {
        lastDate = dateLabel;
        const div = document.createElement('div');
        div.className = 'date-divider';
        div.textContent = dateLabel;
        list.appendChild(div);
      }

      if (msg.type === 'call') {
        const chip = document.createElement('div');
        chip.className = `call-log-chip ${msg.missed ? 'missed' : ''}`;
        chip.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${msg.callMode === 'video'
              ? '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>'
              : '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>'}
          </svg>
          <span>${escapeHTML(msg.text)} • ${formatTime(msg.ts)}</span>
        `;
        list.appendChild(chip);
        return;
      }

      const row = document.createElement('div');
      row.className = `msg-row ${msg.sender}`;
      row.dataset.id = msg.id;

      const wrap = document.createElement('div');
      wrap.className = 'msg-bubble-wrap';

      const bubble = document.createElement('div');
      bubble.className = `msg-bubble ${msg.type === 'image' && !msg.text ? 'photo-only' : ''}`;

      // Pinned tag
      if (msg.pinned) {
        const pinTag = document.createElement('div');
        pinTag.className = 'msg-pin-tag';
        pinTag.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
          Pinned
        `;
        bubble.appendChild(pinTag);
      }

      // Reply quote
      if (msg.replyTo) {
        const orig = state.messages.find(m => m.id === msg.replyTo);
        if (orig) {
          const quote = document.createElement('div');
          quote.className = 'msg-reply-quote';
          const preview = orig.type === 'image'
            ? '📷 Photo'
            : orig.type === 'audio'
              ? '🎤 Voice note'
              : orig.text;
          quote.innerHTML = `<strong>${escapeHTML(senderDisplayName(orig.sender))}</strong>${escapeHTML(preview.slice(0, 72))}`;
          quote.onclick = () => jumpToMessage(orig.id);
          bubble.appendChild(quote);
        }
      }

      // Content
      if (msg.type === 'image') {
        const img = document.createElement('img');
        img.className = 'msg-image';
        img.src = msg.src;
        img.alt = msg.text || 'Shared photo';
        img.loading = 'lazy';
        img.onclick = () => openLightbox(msg);
        bubble.appendChild(img);
        if (msg.text) {
          const cap = document.createElement('p');
          cap.className = 'msg-text msg-caption';
          cap.innerHTML = highlightMatch(msg.text, q);
          bubble.appendChild(cap);
        }
      } else if (msg.type === 'audio') {
        bubble.appendChild(buildVoicePlayer(msg));
      } else {
        const p = document.createElement('p');
        p.className = 'msg-text';
        p.innerHTML = highlightMatch(msg.text, q);
        bubble.appendChild(p);
      }

      // Timestamp + receipt
      const meta = document.createElement('div');
      meta.className = 'msg-meta';
      meta.innerHTML = `<span>${formatTime(msg.ts)}</span>`;
      if (msg.sender === 'me') {
        meta.innerHTML += `
          <svg class="receipt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-label="Read">
            <path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>
          </svg>
        `;
      }
      bubble.appendChild(meta);

      // Quick react popover
      if (openReactId === msg.id) {
        const bar = document.createElement('div');
        bar.className = 'quick-react-bar';
        QUICK_REACTIONS.forEach(emoji => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = emoji;
          b.onclick = e => {
            e.stopPropagation();
            toggleReaction(msg.id, emoji);
          };
          bar.appendChild(b);
        });
        bubble.appendChild(bar);
      }

      wrap.appendChild(bubble);

      // Reactions row
      if (msg.reactions && msg.reactions.length > 0) {
        const reacts = document.createElement('div');
        reacts.className = 'msg-reactions';
        const counts = {};
        msg.reactions.forEach(e => { counts[e] = (counts[e] || 0) + 1; });
        Object.entries(counts).forEach(([emoji, count]) => {
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'reaction-pill';
          pill.textContent = count > 1 ? `${emoji} ${count}` : emoji;
          pill.onclick = () => toggleReaction(msg.id, emoji);
          reacts.appendChild(pill);
        });
        wrap.appendChild(reacts);
      }

      // Hover action bar
      const actions = document.createElement('div');
      actions.className = 'msg-actions';
      actions.innerHTML = `
        <button type="button" class="msg-action-btn" data-act="react" title="React">😊</button>
        <button type="button" class="msg-action-btn" data-act="reply" title="Reply">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>
        </button>
        <button type="button" class="msg-action-btn" data-act="pin" title="${msg.pinned ? 'Unpin' : 'Pin'}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
        </button>
        ${msg.type === 'text' ? `
          <button type="button" class="msg-action-btn" data-act="copy" title="Copy">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
        ` : ''}
        <button type="button" class="msg-action-btn delete" data-act="delete" title="Delete">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
        </button>
      `;

      actions.addEventListener('click', e => {
        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        e.stopPropagation();
        const act = btn.dataset.act;
        if (act === 'react') {
          openReactId = openReactId === msg.id ? null : msg.id;
          renderMessages();
        } else if (act === 'reply') {
          startReply(msg);
        } else if (act === 'pin') {
          togglePin(msg.id);
        } else if (act === 'copy') {
          navigator.clipboard?.writeText(msg.text || '').then(() => showToast('Message copied'));
        } else if (act === 'delete') {
          deleteMessage(msg.id);
        }
      });

      // Touch friendly tap to reveal actions
      bubble.addEventListener('dblclick', () => {
        toggleReaction(msg.id, '❤️');
      });

      row.appendChild(wrap);
      row.appendChild(actions);
      list.appendChild(row);
    });

    if (q) {
      el.searchCount.textContent = matches === 0 ? 'No matches' : `${matches} found`;
      if (matches === 0) {
        list.innerHTML = `
          <div class="empty-state">
            <h4>No matching messages</h4>
            <p>Nothing matched "${escapeHTML(searchQuery)}". Try another keyword.</p>
          </div>
        `;
      }
    } else {
      el.searchCount.textContent = '';
    }

    if (prevScrollBottom && !q) {
      scrollToBottom(false);
    }
  }

  function buildVoicePlayer(msg) {
    const wrap = document.createElement('div');
    wrap.className = 'voice-note-player';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'voice-play-btn';
    playBtn.setAttribute('aria-label', 'Play voice note');
    const playIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
    const pauseIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
    playBtn.innerHTML = playIcon;

    const wave = document.createElement('div');
    wave.className = 'voice-wave';
    const bars = Array.from({ length: 18 }, (_, i) => {
      const h = 28 + Math.abs(Math.sin(i * 1.45 + (msg.ts % 9))) * 68;
      const s = document.createElement('span');
      s.style.height = `${h}%`;
      wave.appendChild(s);
      return s;
    });

    const durLabel = document.createElement('span');
    durLabel.className = 'voice-duration';
    durLabel.textContent = formatDuration(msg.duration || 0);

    const audio = new Audio(msg.src);
    audio.addEventListener('timeupdate', () => {
      const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
      const filled = Math.floor(ratio * bars.length);
      bars.forEach((b, i) => b.classList.toggle('played', i <= filled));
      durLabel.textContent = formatDuration(audio.currentTime);
    });
    audio.addEventListener('ended', () => {
      playBtn.innerHTML = playIcon;
      bars.forEach(b => b.classList.remove('played'));
      durLabel.textContent = formatDuration(msg.duration || audio.duration || 0);
    });

    playBtn.onclick = () => {
      if (audio.paused) {
        audio.play().then(() => { playBtn.innerHTML = pauseIcon; }).catch(() => {
          showToast('Could not play audio clip');
        });
      } else {
        audio.pause();
        playBtn.innerHTML = playIcon;
      }
    };

    wrap.appendChild(playBtn);
    wrap.appendChild(wave);
    wrap.appendChild(durLabel);
    return wrap;
  }

  function scrollToBottom(smooth = true) {
    requestAnimationFrame(() => {
      el.messagesList.scrollTo({
        top: el.messagesList.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto'
      });
    });
  }

  function jumpToMessage(id) {
    switchView('chat');
    setTimeout(() => {
      const target = el.messagesList.querySelector(`[data-id="${id}"]`);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.add('highlighted');
      setTimeout(() => target.classList.remove('highlighted'), 1600);
    }, 60);
  }

  // ---------------- Message Actions ----------------
  function addMessage(msg, isRemoteIncoming = false) {
    state.messages.push(msg);
    openReactId = null;
    if (callState.active && !callState.chatOpen && isRemoteIncoming && msg.type !== 'call') {
      callState.unreadDuringCall++;
      updateInCallUnreadBadge();
    }
    saveState();
    renderAll();
    scrollToBottom(true);
    if (isRemoteIncoming && msg.type !== 'call') {
      notifyIncomingMessage(msg);
    }
  }

  function sendTextMessage() {
    const text = el.msgInput.value.trim();
    if (!text) return;

    const sender = activeSender;
    addMessage({
      id: uid(),
      sender,
      type: 'text',
      text,
      ts: Date.now(),
      replyTo: replyingToId,
      reactions: [],
      pinned: false,
      read: true
    });

    el.msgInput.value = '';
    el.msgInput.style.height = 'auto';
    clearReply();
    el.emojiPicker.classList.add('hidden');

    if (sender === 'me' && state.profile.autoReply) {
      scheduleAutoReply();
    }
  }

  function scheduleAutoReply() {
    clearTimeout(autoReplyTimer);
    showTypingIndicator(state.profile.partnerName);
    autoReplyTimer = setTimeout(() => {
      el.typingIndicator.classList.add('hidden');
      const reply = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
      addMessage({
        id: uid(),
        sender: 'partner',
        type: 'text',
        text: reply,
        ts: Date.now(),
        reactions: [],
        pinned: false,
        read: true
      }, true);
    }, 1500 + Math.random() * 900);
  }

  function showTypingIndicator(name) {
    el.typingName.textContent = name || state.profile.partnerName;
    el.typingIndicator.classList.remove('hidden');
    clearTimeout(typingHideTimer);
    typingHideTimer = setTimeout(() => {
      el.typingIndicator.classList.add('hidden');
    }, 2600);
  }

  function startReply(msg) {
    replyingToId = msg.id;
    el.replyBarAuthor.textContent = `Replying to ${senderDisplayName(msg.sender)}`;
    el.replyBarText.textContent = msg.type === 'image' ? '📷 Photo' : msg.type === 'audio' ? '🎤 Voice note' : msg.text;
    el.replyBar.classList.remove('hidden');
    el.msgInput.focus();
  }

  function clearReply() {
    replyingToId = null;
    el.replyBar.classList.add('hidden');
  }

  function toggleReaction(msgId, emoji) {
    const msg = state.messages.find(m => m.id === msgId);
    if (!msg) return;
    msg.reactions = msg.reactions || [];
    const idx = msg.reactions.indexOf(emoji);
    if (idx > -1) {
      msg.reactions.splice(idx, 1);
    } else {
      msg.reactions.push(emoji);
    }
    openReactId = null;
    saveState();
    renderMessages();
  }

  function togglePin(msgId) {
    const msg = state.messages.find(m => m.id === msgId);
    if (!msg) return;
    msg.pinned = !msg.pinned;
    saveState();
    renderAll();
    showToast(msg.pinned ? 'Message pinned to Memories' : 'Message unpinned');
  }

  function deleteMessage(msgId) {
    const idx = state.messages.findIndex(m => m.id === msgId);
    if (idx === -1) return;
    const removed = state.messages.splice(idx, 1)[0];
    lastDeleted = { msg: removed, idx };
    saveState();
    renderAll();

    showToast('Message deleted', 'Undo', () => {
      if (!lastDeleted) return;
      state.messages.splice(lastDeleted.idx, 0, lastDeleted.msg);
      lastDeleted = null;
      saveState();
      renderAll();
    });
  }

  // ---------------- Image Handling (Resized for localStorage) ----------------
  function handleImageFiles(files) {
    const imgFiles = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 5);
    if (imgFiles.length === 0) {
      showToast('Please select a valid image file');
      return;
    }

    imgFiles.forEach(file => {
      compressImage(file, 960, 0.78)
        .then(dataUrl => {
          addMessage({
            id: uid(),
            sender: activeSender,
            type: 'image',
            src: dataUrl,
            text: '',
            ts: Date.now(),
            reactions: [],
            pinned: false,
            read: true
          });
          showToast('Photo shared');
        })
        .catch(() => showToast('Could not load that image'));
    });
  }

  function compressImage(file, maxSize = 960, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          let { width, height } = img;
          if (width > maxSize || height > maxSize) {
            if (width >= height) {
              height = Math.round((height / width) * maxSize);
              width = maxSize;
            } else {
              width = Math.round((width / height) * maxSize);
              height = maxSize;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------------- Gallery & Pinned Views ----------------
  function renderGallery() {
    const photos = state.messages.filter(m => m.type === 'image').reverse();
    el.gallerySubtitle.textContent = photos.length
      ? `${photos.length} photo${photos.length === 1 ? '' : 's'} saved in your private room.`
      : 'Every photo you have shared together in AKs World.';

    if (photos.length === 0) {
      el.galleryGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
          <h4>No memories yet</h4>
          <p>Share photos in the chat or click "Add Photo" to start building your gallery together.</p>
        </div>
      `;
      return;
    }

    el.galleryGrid.innerHTML = '';
    photos.forEach(msg => {
      const card = document.createElement('div');
      card.className = 'gallery-item';
      card.innerHTML = `
        <img src="${msg.src}" alt="Shared memory" loading="lazy">
        <div class="gallery-caption">
          <span>${escapeHTML(senderDisplayName(msg.sender))}</span>
          <span>${formatDateLabel(msg.ts)}</span>
        </div>
      `;
      card.onclick = () => openLightbox(msg);
      el.galleryGrid.appendChild(card);
    });
  }

  function renderPinned() {
    const pinned = state.messages.filter(m => m.pinned).reverse();
    if (pinned.length === 0) {
      el.pinnedList.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
          <h4>No pinned notes yet</h4>
          <p>Hover or tap the pin icon on any special message to keep it here forever.</p>
        </div>
      `;
      return;
    }

    el.pinnedList.innerHTML = '';
    pinned.forEach(msg => {
      const card = document.createElement('div');
      card.className = 'pinned-card glass';
      const content = msg.type === 'image'
        ? `<img src="${msg.src}" alt="Pinned photo" style="max-width:220px;border-radius:10px;cursor:zoom-in;">`
        : msg.type === 'audio'
          ? '<p>🎤 Pinned voice note</p>'
          : `<p>${escapeHTML(msg.text)}</p>`;

      card.innerHTML = `
        <div class="pinned-card-head">
          <strong>${escapeHTML(senderDisplayName(msg.sender))}</strong>
          <span>${formatDateLabel(msg.ts)} • ${formatTime(msg.ts)}</span>
        </div>
        ${content}
        <div class="pinned-card-actions">
          <button type="button" class="link-btn" data-jump="${msg.id}">Jump to message</button>
          <button type="button" class="link-btn" style="color:var(--text-muted);" data-unpin="${msg.id}">Unpin</button>
        </div>
      `;
      const img = card.querySelector('img');
      if (img) img.onclick = () => openLightbox(msg);
      card.querySelector('[data-jump]').onclick = () => jumpToMessage(msg.id);
      card.querySelector('[data-unpin]').onclick = () => togglePin(msg.id);
      el.pinnedList.appendChild(card);
    });
  }

  // ---------------- Lightbox ----------------
  function openLightbox(msg) {
    el.lightboxImg.src = msg.src;
    el.lightboxAuthor.textContent = `Shared by ${senderDisplayName(msg.sender)}`;
    el.lightboxTime.textContent = `${formatDateLabel(msg.ts)} • ${formatTime(msg.ts)}`;
    el.lightboxDownload.href = msg.src;
    el.lightboxModal.classList.remove('hidden');
  }

  function closeLightbox() {
    el.lightboxModal.classList.add('hidden');
    el.lightboxImg.src = '';
  }

  // ---------------- Emoji Picker ----------------
  function initEmojiPicker() {
    el.emojiTabs.innerHTML = '';
    EMOJI_CATEGORIES.forEach((cat, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `emoji-tab ${idx === currentEmojiCat ? 'active' : ''}`;
      btn.textContent = cat.icon;
      btn.onclick = () => {
        currentEmojiCat = idx;
        initEmojiPicker();
      };
      el.emojiTabs.appendChild(btn);
    });

    el.emojiGrid.innerHTML = '';
    EMOJI_CATEGORIES[currentEmojiCat].items.forEach(emoji => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-cell';
      btn.textContent = emoji;
      btn.onclick = () => {
        const start = el.msgInput.selectionStart || el.msgInput.value.length;
        const end = el.msgInput.selectionEnd || start;
        el.msgInput.value = el.msgInput.value.slice(0, start) + emoji + el.msgInput.value.slice(end);
        el.msgInput.focus();
        el.msgInput.selectionStart = el.msgInput.selectionEnd = start + emoji.length;
      };
      el.emojiGrid.appendChild(btn);
    });
  }

  // ---------------- Voice Note Recording ----------------
  async function startVoiceRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('Voice recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunks = [];
      recordCancelled = false;
      mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) recordedChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        clearInterval(recordTimerId);
        el.recordingBar.classList.add('hidden');
        if (recordCancelled || recordedChunks.length === 0) return;

        const durationSec = Math.max(1, Math.round((Date.now() - recordStart) / 1000));
        const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          addMessage({
            id: uid(),
            sender: activeSender,
            type: 'audio',
            src: reader.result,
            duration: durationSec,
            ts: Date.now(),
            reactions: [],
            pinned: false,
            read: true
          });
          showToast('Voice note sent');
        };
        reader.readAsDataURL(blob);
      };

      recordStart = Date.now();
      el.recordingTimer.textContent = '00:00';
      el.recordingBar.classList.remove('hidden');
      mediaRecorder.start();

      recordTimerId = setInterval(() => {
        el.recordingTimer.textContent = formatDuration((Date.now() - recordStart) / 1000);
      }, 400);
    } catch {
      showToast('Microphone permission denied — allow mic access to send voice notes.');
    }
  }

  function stopVoiceRecording(cancel) {
    recordCancelled = cancel;
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    } else {
      el.recordingBar.classList.add('hidden');
      clearInterval(recordTimerId);
    }
  }

  // ---------------- Notifications & Soft Sounds ----------------
  function updateNotifUI() {
    const on = Boolean(state.profile.notifications);
    el.notifToggleBtn.classList.toggle('muted', !on);
    el.notifToggleBtn.setAttribute('aria-pressed', String(on));
    el.notifToggleBtn.title = on ? 'Notifications On (click to mute)' : 'Notifications Off (click to turn on)';
    el.notifToggleBtn.querySelector('.bell-on').classList.toggle('hidden', !on);
    el.notifToggleBtn.querySelector('.bell-off').classList.toggle('hidden', on);
    if (el.settingNotifications) {
      el.settingNotifications.checked = on;
    }
  }

  function setNotificationsEnabled(on, fromUser = true) {
    state.profile.notifications = Boolean(on);
    saveState();
    updateNotifUI();
    if (fromUser) {
      if (on) {
        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {});
        }
        playMessageChime();
        showToast('Notifications turned ON');
      } else {
        stopRingtone();
        showToast('Notifications muted');
      }
    }
  }

  function playMessageChime() {
    if (!state.profile.notifications) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch {
      // Autoplay blocked silently
    }
  }

  function notifyIncomingMessage(msg) {
    if (!state.profile.notifications) return;
    const sender = senderDisplayName(msg.sender);
    const body = msg.type === 'image' ? 'Sent a photo' : msg.type === 'audio' ? 'Sent a voice note' : (msg.text || 'New message');

    playMessageChime();

    // Show toast when not looking directly at the chat messages
    if (activeView !== 'chat' || (callState.active && !callState.chatOpen)) {
      showToast(`${sender}: ${body.slice(0, 48)}`);
    }

    // Native browser notification when tab is in background
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const n = new Notification(`AKs World • ${sender}`, { body });
        n.onclick = () => {
          window.focus();
          switchView('chat');
          n.close();
        };
      } catch {
        // Ignore notification errors
      }
    }
  }

  // ---------------- Soft Ringtone Synth ----------------
  function startRingtone() {
    if (!state.profile.ringtone || !state.profile.notifications) return;
    stopRingtone();
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      const chime = () => {
        if (!audioCtx || audioCtx.state === 'suspended') {
          audioCtx?.resume().catch(() => {});
        }
        const now = audioCtx.currentTime;
        [523.25, 659.25].forEach((freq, i) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.16);
          gain.gain.setValueAtTime(0.001, now + i * 0.16);
          gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.16 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.45);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + i * 0.16);
          osc.stop(now + i * 0.16 + 0.48);
        });
      };
      chime();
      ringInterval = setInterval(chime, 2200);
    } catch {
      // Autoplay blocked silently
    }
  }

  function stopRingtone() {
    clearInterval(ringInterval);
    ringInterval = null;
  }

  // ---------------- Voice & Video Call Flows ----------------
  function showIncomingCall(mode = 'video', caller = state.profile.partnerName) {
    if (callState.active) return;
    callState.incoming = true;
    callState.mode = mode;
    el.incomingCallerName.textContent = caller;
    el.incomingAvatar.textContent = initialOf(caller, 'K');
    el.incomingCallType.textContent = `Incoming ${mode} call...`;
    // Incoming browser notification when tab is hidden
    if (state.profile.notifications && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const n = new Notification(`AKs World • ${caller}`, { body: `Incoming ${mode} call...` });
        n.onclick = () => { window.focus(); n.close(); };
      } catch {
        // Ignore
      }
    }
    el.incomingCallModal.classList.remove('hidden');
    startRingtone();
  }

  function dismissIncoming(logMissed = false) {
    callState.incoming = false;
    el.incomingCallModal.classList.add('hidden');
    stopRingtone();
    if (logMissed) {
      addMessage({
        id: uid(),
        sender: 'partner',
        type: 'call',
        callMode: callState.mode,
        missed: true,
        text: `Missed ${callState.mode} call from ${state.profile.partnerName}`,
        ts: Date.now(),
        reactions: [],
        pinned: false
      });
    }
  }

  async function startCall(mode = 'video') {
    if (callState.active) return;
    dismissIncoming(false);

    callState = {
      active: true,
      incoming: false,
      mode,
      stream: null,
      muted: false,
      camOff: mode === 'voice',
      chatOpen: false,
      unreadDuringCall: 0,
      startTime: 0,
      timerId: null,
      connectTimer: null
    };
    setInCallChatOpen(false);
    updateInCallUnreadBadge();

    el.callModeLabel.textContent = `${mode === 'video' ? 'Video' : 'Voice'} Call • Demo Preview`;
    el.callStatusText.textContent = 'Calling...';
    el.callTimer.classList.add('hidden');
    el.activeCallModal.classList.remove('hidden', 'minimized');
    updateCallButtonsUI();

    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: mode === 'video'
        });
        callState.stream = stream;
        if (mode === 'video') {
          el.localVideo.srcObject = stream;
          el.localPip.classList.remove('hidden');
        }
        el.callNoticeText.textContent = 'Your camera/mic preview is live locally. Remote WebRTC signaling is not connected in this standalone demo.';
      } catch {
        el.localPip.classList.add('hidden');
        el.callNoticeText.textContent = 'Camera/mic access unavailable — showing animated call preview.';
      }
    } else {
      el.localPip.classList.add('hidden');
    }

    callState.connectTimer = setTimeout(() => {
      if (!callState.active) return;
      callState.startTime = Date.now();
      el.callStatusText.textContent = 'Connected (local preview)';
      el.callTimer.textContent = '00:00';
      el.callTimer.classList.remove('hidden');
      callState.timerId = setInterval(() => {
        el.callTimer.textContent = formatDuration((Date.now() - callState.startTime) / 1000);
      }, 1000);
    }, 1400);
  }

  function updateCallButtonsUI() {
    el.toggleMuteBtn.classList.toggle('active-off', callState.muted);
    el.toggleMuteBtn.querySelector('.mic-on').classList.toggle('hidden', callState.muted);
    el.toggleMuteBtn.querySelector('.mic-off').classList.toggle('hidden', !callState.muted);

    el.toggleCamBtn.classList.toggle('active-off', callState.camOff);
    el.toggleCamBtn.querySelector('.cam-on').classList.toggle('hidden', callState.camOff);
    el.toggleCamBtn.querySelector('.cam-off').classList.toggle('hidden', !callState.camOff);
    el.toggleCamBtn.style.display = callState.mode === 'voice' ? 'none' : 'inline-flex';
  }

  function endCall() {
    if (!callState.active) return;
    clearInterval(callState.timerId);
    clearTimeout(callState.connectTimer);

    const durSec = callState.startTime ? Math.round((Date.now() - callState.startTime) / 1000) : 0;
    const mode = callState.mode;

    if (callState.stream) {
      callState.stream.getTracks().forEach(t => t.stop());
    }
    el.localVideo.srcObject = null;
    el.localPip.classList.add('hidden');
    el.activeCallModal.classList.add('hidden', 'minimized');
    el.inCallChatPanel.classList.add('hidden');
    el.toggleCallChatBtn.classList.remove('chat-open');

    callState.active = false;
    callState.chatOpen = false;
    callState.unreadDuringCall = 0;
    callState.stream = null;
    updateInCallUnreadBadge();

    addMessage({
      id: uid(),
      sender: 'me',
      type: 'call',
      callMode: mode,
      missed: durSec === 0,
      text: durSec > 0
        ? `${mode === 'video' ? 'Video' : 'Voice'} call • ${formatDuration(durSec)}`
        : `Cancelled ${mode} call`,
      ts: Date.now(),
      reactions: [],
      pinned: false
    });
  }

  // ---------------- Export & Clear ----------------
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJSON() {
    downloadFile(
      'aks-world-chat.json',
      JSON.stringify({ exportedAt: new Date().toISOString(), profile: state.profile, messages: state.messages }, null, 2),
      'application/json'
    );
    showToast('Exported chat backup (.json)');
  }

  function exportTXT() {
    const lines = [
      `AKs World — ${state.profile.myName} & ${state.profile.partnerName}`,
      `Exported: ${new Date().toLocaleString()}`,
      '----------------------------------------',
      ...state.messages.map(m => {
        const who = senderDisplayName(m.sender);
        const body = m.type === 'image' ? '[Photo]' : m.type === 'audio' ? `[Voice note ${formatDuration(m.duration || 0)}]` : m.text;
        return `[${formatDateLabel(m.ts)} ${formatTime(m.ts)}] ${who}: ${body}`;
      })
    ];
    downloadFile('aks-world-chat.txt', lines.join('\n'), 'text/plain;charset=utf-8');
    showToast('Exported readable chat (.txt)');
  }

  // ---------------- Event Wiring ----------------
  function bindEvents() {
    // Login
    el.togglePasswordBtn.onclick = () => {
      const hidden = el.passwordInput.type === 'password';
      el.passwordInput.type = hidden ? 'text' : 'password';
      el.togglePasswordBtn.querySelector('.eye-open').classList.toggle('hidden', hidden);
      el.togglePasswordBtn.querySelector('.eye-closed').classList.toggle('hidden', !hidden);
      el.togglePasswordBtn.setAttribute('aria-label', hidden ? 'Hide password' : 'Show password');
    };

    el.customizeEntryBtn.onclick = () => {
      el.entryNamesRow.classList.toggle('hidden');
      if (!el.entryNamesRow.classList.contains('hidden')) {
        el.myNameInput.value = state.profile.myName;
        el.partnerNameInput.value = state.profile.partnerName;
        el.myNameInput.focus();
      }
    };

    el.loginForm.onsubmit = e => {
      e.preventDefault();
      const my = el.myNameInput.value.trim();
      const partner = el.partnerNameInput.value.trim();
      const email = el.emailInput.value.trim();
      if (my) state.profile.myName = my;
      if (partner) state.profile.partnerName = partner;
      if (email) state.profile.email = email;
      showApp(true);
    };

    el.logoutBtn.onclick = () => {
      endCall();
      showApp(false);
    };

    // Navigation
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.onclick = () => switchView(btn.dataset.view);
    });
    el.pinnedStripViewAll.onclick = () => switchView('pinned');
    el.quickSettingsBtn.onclick = () => switchView('settings');

    el.openSidebarBtn.onclick = () => {
      el.sidebar.classList.add('open');
      el.sidebarBackdrop.classList.remove('hidden');
    };
    el.closeSidebarBtn.onclick = closeSidebar;
    el.sidebarBackdrop.onclick = closeSidebar;

    // Notifications quick toggle
    el.notifToggleBtn.onclick = () => setNotificationsEnabled(!state.profile.notifications, true);

    // Search
    el.searchToggleBtn.onclick = () => {
      el.searchBar.classList.toggle('hidden');
      if (!el.searchBar.classList.contains('hidden')) {
        switchView('chat');
        el.searchInput.focus();
      } else {
        searchQuery = '';
        el.searchInput.value = '';
        renderMessages();
      }
    };
    el.closeSearchBtn.onclick = () => {
      el.searchBar.classList.add('hidden');
      searchQuery = '';
      el.searchInput.value = '';
      renderMessages();
    };
    el.searchInput.oninput = () => {
      searchQuery = el.searchInput.value;
      renderMessages();
    };

    // Sender switch
    [el.sendAsMeBtn, el.sendAsPartnerBtn].forEach(btn => {
      btn.onclick = () => {
        activeSender = btn.dataset.sender;
        el.sendAsMeBtn.classList.toggle('active', activeSender === 'me');
        el.sendAsPartnerBtn.classList.toggle('active', activeSender === 'partner');
        el.msgInput.focus();
      };
    });

    // Composer
    el.composerForm.onsubmit = e => {
      e.preventDefault();
      sendTextMessage();
    };

    el.msgInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendTextMessage();
      }
    });

    let lastTypingBroadcast = 0;
    el.msgInput.addEventListener('input', () => {
      el.msgInput.style.height = 'auto';
      el.msgInput.style.height = `${Math.min(el.msgInput.scrollHeight, 132)}px`;
      if (channel && Date.now() - lastTypingBroadcast > 1200) {
        lastTypingBroadcast = Date.now();
        channel.postMessage({ type: 'typing', from: tabId, isTyping: true, senderName: senderDisplayName(activeSender) });
      }
    });

    el.cancelReplyBtn.onclick = clearReply;

    // Photos
    el.photoBtn.onclick = () => el.photoInput.click();
    el.galleryAddPhotoBtn.onclick = () => el.photoInput.click();
    el.photoInput.onchange = () => {
      handleImageFiles(el.photoInput.files);
      el.photoInput.value = '';
    };

    // Drag & Drop photos
    let dragCounter = 0;
    el.viewChat.addEventListener('dragenter', e => {
      e.preventDefault();
      dragCounter++;
      el.dropOverlay.classList.remove('hidden');
    });
    el.viewChat.addEventListener('dragover', e => e.preventDefault());
    el.viewChat.addEventListener('dragleave', () => {
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) el.dropOverlay.classList.add('hidden');
    });
    el.viewChat.addEventListener('drop', e => {
      e.preventDefault();
      dragCounter = 0;
      el.dropOverlay.classList.add('hidden');
      if (e.dataTransfer?.files?.length) handleImageFiles(e.dataTransfer.files);
    });

    // Emoji picker
    el.emojiBtn.onclick = e => {
      e.stopPropagation();
      el.emojiPicker.classList.toggle('hidden');
    };
    document.addEventListener('click', e => {
      if (!el.emojiPicker.contains(e.target) && e.target !== el.emojiBtn) {
        el.emojiPicker.classList.add('hidden');
      }
      if (openReactId && !e.target.closest('.msg-row')) {
        openReactId = null;
        renderMessages();
      }
    });

    // Voice note
    el.voiceNoteBtn.onclick = startVoiceRecording;
    el.cancelRecordBtn.onclick = () => stopVoiceRecording(true);
    el.sendRecordBtn.onclick = () => stopVoiceRecording(false);

    // Scroll to bottom button
    el.messagesList.addEventListener('scroll', () => {
      const dist = el.messagesList.scrollHeight - el.messagesList.scrollTop - el.messagesList.clientHeight;
      el.scrollBottomBtn.classList.toggle('hidden', dist < 160);
    });
    el.scrollBottomBtn.onclick = () => scrollToBottom(true);

    // Calls
    el.voiceCallBtn.onclick = () => startCall('voice');
    el.videoCallBtn.onclick = () => startCall('video');
    el.simVoiceCallBtn.onclick = () => {
      closeSidebar();
      if (channel) channel.postMessage({ type: 'incoming-call', from: tabId, mode: 'voice', caller: senderDisplayName('me') });
      showIncomingCall('voice', state.profile.partnerName);
    };
    el.simVideoCallBtn.onclick = () => {
      closeSidebar();
      if (channel) channel.postMessage({ type: 'incoming-call', from: tabId, mode: 'video', caller: senderDisplayName('me') });
      showIncomingCall('video', state.profile.partnerName);
    };
    el.acceptCallBtn.onclick = () => startCall(callState.mode);
    el.rejectCallBtn.onclick = () => dismissIncoming(true);
    el.hangUpBtn.onclick = endCall;
    el.minimizeCallBtn.onclick = () => {
      setInCallChatOpen(false);
      el.activeCallModal.classList.add('minimized');
      switchView('chat');
      scrollToBottom(false);
    };
    el.expandCallBtn.onclick = () => el.activeCallModal.classList.remove('minimized');
    el.toggleCallChatBtn.onclick = () => setInCallChatOpen(!callState.chatOpen);
    el.closeInCallChatBtn.onclick = () => setInCallChatOpen(false);

    el.inCallChatForm.onsubmit = e => {
      e.preventDefault();
      const text = el.inCallMsgInput.value.trim();
      if (!text) return;
      el.inCallMsgInput.value = '';
      addMessage({
        id: uid(),
        sender: activeSender,
        type: 'text',
        text,
        ts: Date.now(),
        reactions: [],
        pinned: false,
        read: true
      });
      if (activeSender === 'me' && state.profile.autoReply) {
        scheduleAutoReply();
      }
    };

    document.querySelectorAll('[data-call-emoji]').forEach(btn => {
      btn.onclick = () => {
        const emoji = btn.dataset.callEmoji;
        addMessage({
          id: uid(),
          sender: activeSender,
          type: 'text',
          text: emoji,
          ts: Date.now(),
          reactions: [],
          pinned: false,
          read: true
        });
      };
    });

    el.toggleMuteBtn.onclick = () => {
      callState.muted = !callState.muted;
      callState.stream?.getAudioTracks().forEach(t => { t.enabled = !callState.muted; });
      updateCallButtonsUI();
    };
    el.toggleCamBtn.onclick = () => {
      callState.camOff = !callState.camOff;
      callState.stream?.getVideoTracks().forEach(t => { t.enabled = !callState.camOff; });
      el.localPip.classList.toggle('hidden', callState.camOff || !callState.stream);
      updateCallButtonsUI();
    };

    // Lightbox
    el.closeLightboxBtn.onclick = closeLightbox;
    el.lightboxModal.addEventListener('click', e => {
      if (e.target === el.lightboxModal || e.target === el.lightboxModal.querySelector('.lightbox-content')) {
        closeLightbox();
      }
    });

    // Settings
    el.saveProfileBtn.onclick = () => {
      state.profile.myName = el.settingMyName.value.trim() || 'A';
      state.profile.partnerName = el.settingPartnerName.value.trim() || 'K';
      state.profile.startDate = el.settingStartDate.value;
      saveState();
      refreshProfileUI();
      renderAll();
      showToast('Profile saved');
    };

    document.querySelectorAll('[data-theme-choice]').forEach(btn => {
      btn.onclick = () => {
        state.profile.theme = btn.dataset.themeChoice;
        applyThemeAndWallpaper();
        saveState();
      };
    });

    document.querySelectorAll('[data-wp-choice]').forEach(btn => {
      btn.onclick = () => {
        state.profile.wallpaper = btn.dataset.wpChoice;
        applyThemeAndWallpaper();
        saveState();
      };
    });

    el.settingNotifications.onchange = () => {
      setNotificationsEnabled(el.settingNotifications.checked, true);
    };
    el.settingAutoReply.onchange = () => {
      state.profile.autoReply = el.settingAutoReply.checked;
      saveState();
    };
    el.settingRingtone.onchange = () => {
      state.profile.ringtone = el.settingRingtone.checked;
      saveState();
    };

    el.exportChatBtn.onclick = exportJSON;
    el.exportTxtBtn.onclick = exportTXT;
    el.clearChatBtn.onclick = () => {
      const backup = [...state.messages];
      state.messages = [];
      saveState();
      renderAll();
      showToast('All messages cleared', 'Undo', () => {
        state.messages = backup;
        saveState();
        renderAll();
      });
    };

    // Global keyboard shortcuts
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!el.lightboxModal.classList.contains('hidden')) closeLightbox();
        else if (!el.emojiPicker.classList.contains('hidden')) el.emojiPicker.classList.add('hidden');
        else if (!el.searchBar.classList.contains('hidden')) el.closeSearchBtn.click();
        else if (openReactId) { openReactId = null; renderMessages(); }
        else if (callState.active && callState.chatOpen) setInCallChatOpen(false);
        else if (callState.active && !el.activeCallModal.classList.contains('minimized')) {
          el.activeCallModal.classList.add('minimized');
          switchView('chat');
        }
      } else if (e.key === '/' && state.loggedIn && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        el.searchBar.classList.remove('hidden');
        switchView('chat');
        el.searchInput.focus();
      }
    });
  }

  // ---------------- Boot ----------------
  initEmojiPicker();
  initParticles();
  applyThemeAndWallpaper();
  bindEvents();

  if (state.loggedIn) {
    showApp(true);
  } else {
    el.emailInput.value = state.profile.email || '';
  }
})();
