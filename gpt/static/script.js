/* =============================================================
   ShwethanGPT — script.js
   Complete frontend logic for the AI chatbot interface
   ============================================================= */

'use strict';

// ─────────────────────────────────────────────────────────────
// 1. CONSTANTS & STATE
// ─────────────────────────────────────────────────────────────

const STORAGE_KEYS = {
  theme:        'shwethangpt_theme',
  tts:          'shwethangpt_tts',
  sound:        'shwethangpt_sound',
  currentChat:  'shwethangpt_current_chat',
  chatHistory:  'shwethangpt_chat_history',
};

const state = {
  isRecording:    false,
  ttsEnabled:     false,
  soundEnabled:   false,
  recognition:    null,
  currentMessages: [],   // [{role, text, timestamp}]
  emojiOpen:      false,
};

// ─────────────────────────────────────────────────────────────
// 2. DOM REFERENCES
// ─────────────────────────────────────────────────────────────

const $ = id => document.getElementById(id);

const splashScreen        = $('splash-screen');
const app                 = $('app');
const chatMessages        = $('chatMessages');
const welcomeScreen       = $('welcomeScreen');
const userInput           = $('userInput');
const sendBtn             = $('sendBtn');
const typingIndicator     = $('typingIndicator');
const liveClock           = $('liveClock');
const themeToggle         = $('themeToggle');
const newChatBtn          = $('newChatBtn');
const clearChatBtn        = $('clearChatBtn');
const clearModal          = $('clearModal');
const confirmClear        = $('confirmClear');
const cancelClear         = $('cancelClear');
const aboutBtn            = $('aboutBtn');
const aboutModal          = $('aboutModal');
const closeAboutModal     = $('closeAboutModal');
const exportBtn           = $('exportBtn');
const emojiBtn            = $('emojiBtn');
const emojiPickerContainer= $('emojiPickerContainer');
const voiceBtn            = $('voiceBtn');
const voiceToggleBtn      = $('voiceToggleBtn');
const ttsToggleBtn        = $('ttsToggleBtn');
const soundToggleBtn      = $('soundToggleBtn');
const chatHistoryList     = $('chatHistoryList');
const mobileMenuBtn       = $('mobileMenuBtn');
const headerStatus        = $('headerStatus');
const toast               = $('toast');
const toastMessage        = $('toastMessage');
const sidebar             = $('sidebar');

// ─────────────────────────────────────────────────────────────
// 3. SPLASH SCREEN
// ─────────────────────────────────────────────────────────────

/**
 * Hide the splash screen after 2.5 s and reveal the main app.
 */
const initSplash = () => {
  console.log('[Splash] Starting splash screen timer');
  setTimeout(() => {
    splashScreen.style.opacity = '0';
    splashScreen.style.transition = 'opacity 0.6s ease';
    setTimeout(() => {
      splashScreen.style.display = 'none';
      app.classList.remove('hidden');
      app.style.opacity = '0';
      app.style.transition = 'opacity 0.6s ease';
      requestAnimationFrame(() => {
        app.style.opacity = '1';
      });
      console.log('[Splash] App revealed');
    }, 600);
  }, 2500);
};

// ─────────────────────────────────────────────────────────────
// 4. PARTICLES.JS BACKGROUND
// ─────────────────────────────────────────────────────────────

/**
 * Initialise particles.js with dark-blue/purple theme,
 * connecting lines, and mouse interactivity.
 */
const initParticles = () => {
  if (typeof particlesJS === 'undefined') {
    console.warn('[Particles] particles.js not loaded');
    return;
  }
  particlesJS('particles-js', {
    particles: {
      number:  { value: 80, density: { enable: true, value_area: 900 } },
      color:   { value: ['#6c63ff', '#4a90d9', '#a78bfa', '#38bdf8'] },
      shape:   { type: 'circle' },
      opacity: { value: 0.5, random: true, anim: { enable: true, speed: 0.8, opacity_min: 0.1 } },
      size:    { value: 3, random: true, anim: { enable: false } },
      line_linked: {
        enable:   true,
        distance: 150,
        color:    '#6c63ff',
        opacity:  0.3,
        width:    1,
      },
      move: {
        enable:    true,
        speed:     1.2,
        direction: 'none',
        random:    true,
        straight:  false,
        out_mode:  'out',
        bounce:    false,
      },
    },
    interactivity: {
      detect_on: 'canvas',
      events: {
        onhover: { enable: true,  mode: 'grab' },
        onclick: { enable: true,  mode: 'push' },
        resize:  true,
      },
      modes: {
        grab: { distance: 180, line_linked: { opacity: 0.6 } },
        push: { particles_nb: 4 },
      },
    },
    retina_detect: true,
  });
  console.log('[Particles] Initialised');
};

// ─────────────────────────────────────────────────────────────
// 5. REAL-TIME CLOCK
// ─────────────────────────────────────────────────────────────

/**
 * Update #liveClock every second with HH:MM:SS.
 */
const initClock = () => {
  const tick = () => {
    const now  = new Date();
    const hh   = String(now.getHours()).padStart(2, '0');
    const mm   = String(now.getMinutes()).padStart(2, '0');
    const ss   = String(now.getSeconds()).padStart(2, '0');
    if (liveClock) liveClock.textContent = `${hh}:${mm}:${ss}`;
  };
  tick();
  setInterval(tick, 1000);
};

// ─────────────────────────────────────────────────────────────
// 6. THEME TOGGLE
// ─────────────────────────────────────────────────────────────

/**
 * Apply a theme ('dark' | 'light') to <html> and persist it.
 */
const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.theme, theme);
  if (themeToggle) themeToggle.checked = (theme === 'light');
  console.log(`[Theme] Applied: ${theme}`);
};

const initTheme = () => {
  const saved = localStorage.getItem(STORAGE_KEYS.theme) || 'dark';
  applyTheme(saved);
  if (themeToggle) {
    themeToggle.addEventListener('change', () => {
      applyTheme(themeToggle.checked ? 'light' : 'dark');
    });
  }
};

// ─────────────────────────────────────────────────────────────
// 7. TOAST NOTIFICATIONS
// ─────────────────────────────────────────────────────────────

let toastTimer = null;

/**
 * Show a toast notification.
 * @param {string} message
 * @param {'info'|'success'|'error'|'warning'} type
 */
const showToast = (message, type = 'info') => {
  if (!toast) return;
  // Clear any running timer
  if (toastTimer) clearTimeout(toastTimer);

  // Update icon based on type
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
  const iconEl = toast.querySelector('i');
  if (iconEl) {
    iconEl.className = `fas ${icons[type] || icons.info}`;
  }

  if (toastMessage) toastMessage.textContent = message;

  // Reset classes then apply type
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');

  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
};

// ─────────────────────────────────────────────────────────────
// 8. SOUND EFFECTS (Web Audio API — no external files)
// ─────────────────────────────────────────────────────────────

let audioCtx = null;

const getAudioCtx = () => {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
};

/**
 * Play a short beep tone.
 * @param {number} freq   Frequency in Hz
 * @param {number} dur    Duration in seconds
 * @param {'sine'|'triangle'} type  Oscillator type
 */
const playTone = (freq = 440, dur = 0.12, type = 'sine') => {
  if (!state.soundEnabled) return;
  try {
    const ctx  = getAudioCtx();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type      = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + dur);
  } catch (e) {
    console.warn('[Sound] Could not play tone:', e);
  }
};

const playSendSound    = () => playTone(660, 0.1, 'sine');
const playReceiveSound = () => playTone(520, 0.15, 'triangle');

const initSound = () => {
  const saved = localStorage.getItem(STORAGE_KEYS.sound);
  state.soundEnabled = saved === 'true';
  updateSoundBtn();

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      localStorage.setItem(STORAGE_KEYS.sound, state.soundEnabled);
      updateSoundBtn();
      showToast(`Sound effects ${state.soundEnabled ? 'enabled' : 'disabled'}`, 'info');
    });
  }
};

const updateSoundBtn = () => {
  if (!soundToggleBtn) return;
  soundToggleBtn.classList.toggle('active', state.soundEnabled);
  const icon = soundToggleBtn.querySelector('i');
  if (icon) icon.className = state.soundEnabled ? 'fas fa-bell' : 'fas fa-bell-slash';
};

// ─────────────────────────────────────────────────────────────
// 9. TEXT-TO-SPEECH
// ─────────────────────────────────────────────────────────────

/**
 * Speak text using the Web Speech Synthesis API.
 * Picks a pleasant voice when available.
 */
const speak = (text) => {
  if (!state.ttsEnabled || !window.speechSynthesis) return;
  // Strip markdown symbols for cleaner speech
  const clean = text.replace(/[#*`_~>\[\]]/g, '').trim();
  const utt   = new SpeechSynthesisUtterance(clean);
  utt.rate    = 1.0;
  utt.pitch   = 1.0;
  utt.volume  = 0.9;

  // Try to pick a natural-sounding voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v =>
    /Google|Natural|Samantha|Karen|Daniel/i.test(v.name)
  );
  if (preferred) utt.voice = preferred;

  window.speechSynthesis.cancel(); // stop any ongoing speech
  window.speechSynthesis.speak(utt);
};

const initTTS = () => {
  const saved = localStorage.getItem(STORAGE_KEYS.tts);
  state.ttsEnabled = saved === 'true';
  updateTTSBtn();

  if (ttsToggleBtn) {
    ttsToggleBtn.addEventListener('click', () => {
      state.ttsEnabled = !state.ttsEnabled;
      localStorage.setItem(STORAGE_KEYS.tts, state.ttsEnabled);
      updateTTSBtn();
      showToast(`Text-to-speech ${state.ttsEnabled ? 'enabled' : 'disabled'}`, 'info');
    });
  }
};

const updateTTSBtn = () => {
  if (!ttsToggleBtn) return;
  ttsToggleBtn.classList.toggle('active', state.ttsEnabled);
  const icon = ttsToggleBtn.querySelector('i');
  if (icon) icon.className = state.ttsEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
};

// ─────────────────────────────────────────────────────────────
// 10. VOICE INPUT (Web Speech API)
// ─────────────────────────────────────────────────────────────

const initVoice = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.warn('[Voice] Web Speech API not supported');
    [voiceBtn, voiceToggleBtn].forEach(btn => {
      if (btn) {
        btn.disabled = true;
        btn.title    = 'Voice input not supported in this browser';
      }
    });
    return;
  }

  state.recognition = new SpeechRecognition();
  state.recognition.continuous      = false;
  state.recognition.interimResults  = false;
  state.recognition.lang            = 'en-US';

  state.recognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    if (userInput) {
      userInput.value = transcript;
      autoResizeTextarea();
      updateCharCounter();
    }
    console.log('[Voice] Recognised:', transcript);
  };

  state.recognition.onend = () => {
    state.isRecording = false;
    updateVoiceBtns();
    if (headerStatus) headerStatus.textContent = 'Online — Ready to chat';
  };

  state.recognition.onerror = (e) => {
    console.error('[Voice] Error:', e.error);
    state.isRecording = false;
    updateVoiceBtns();
    showToast('Voice recognition error: ' + e.error, 'error');
  };

  const toggleRecording = () => {
    if (state.isRecording) {
      state.recognition.stop();
    } else {
      state.recognition.start();
      state.isRecording = true;
      if (headerStatus) headerStatus.textContent = '🎙️ Listening...';
      showToast('Listening… speak now', 'info');
    }
    updateVoiceBtns();
  };

  if (voiceBtn)       voiceBtn.addEventListener('click', toggleRecording);
  if (voiceToggleBtn) voiceToggleBtn.addEventListener('click', toggleRecording);
};

const updateVoiceBtns = () => {
  [voiceBtn, voiceToggleBtn].forEach(btn => {
    if (!btn) return;
    btn.classList.toggle('active', state.isRecording);
    const icon = btn.querySelector('i');
    if (icon) icon.className = state.isRecording ? 'fas fa-microphone-slash' : 'fas fa-microphone';
  });
};

// ─────────────────────────────────────────────────────────────
// 11. TYPING INDICATOR
// ─────────────────────────────────────────────────────────────

const showTyping = () => {
  if (typingIndicator) typingIndicator.classList.remove('hidden');
  scrollToBottom();
};

const hideTyping = () => {
  if (typingIndicator) typingIndicator.classList.add('hidden');
};

// ─────────────────────────────────────────────────────────────
// 12. TYPING EFFECT
// ─────────────────────────────────────────────────────────────

/**
 * Type text character-by-character into an element.
 * After completion, renders markdown via marked.js.
 * @param {HTMLElement} element  Target element
 * @param {string}      text     Raw text / markdown
 * @param {number}      speed    Milliseconds per character
 * @returns {Promise<void>}
 */
const typeText = (element, text, speed = 20) => {
  return new Promise(resolve => {
    let i = 0;
    element.textContent = '';

    const type = () => {
      if (i < text.length) {
        element.textContent += text[i];
        i++;
        setTimeout(type, speed);
      } else {
        // Render markdown after typing completes
        if (window.marked) {
          element.innerHTML = window.marked.parse(text);
        }
        resolve();
      }
    };
    type();
  });
};

// ─────────────────────────────────────────────────────────────
// 13. MESSAGE BUBBLES
// ─────────────────────────────────────────────────────────────

/**
 * Format a Date object as HH:MM.
 */
const formatTime = (date = new Date()) => {
  return `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
};

/**
 * Create a user message bubble DOM element.
 * @param {string} text
 * @param {string} timestamp  Formatted time string
 * @returns {HTMLElement}
 */
const createUserBubble = (text, timestamp) => {
  const wrap = document.createElement('div');
  wrap.className = 'message user';

  wrap.innerHTML = `
    <div class="message-bubble">
      <div class="message-content">${escapeHTML(text)}</div>
      <div class="message-timestamp">${timestamp}</div>
    </div>
    <div class="message-avatar">👤</div>
  `;
  return wrap;
};

/**
 * Create a bot message bubble DOM element.
 * The .message-content element is returned separately for typing animation.
 * @param {string} timestamp
 * @returns {{ element: HTMLElement, contentEl: HTMLElement }}
 */
const createBotBubble = (timestamp) => {
  const wrap = document.createElement('div');
  wrap.className = 'message bot';

  const contentEl = document.createElement('div');
  contentEl.className = 'message-content';

  wrap.innerHTML = `<div class="message-avatar">🤖</div>`;
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.appendChild(contentEl);
  bubble.innerHTML += `<div class="message-timestamp">${timestamp}</div>`;
  // Re-insert contentEl since innerHTML replaced it
  bubble.insertBefore(contentEl, bubble.firstChild);
  wrap.appendChild(bubble);

  return { element: wrap, contentEl };
};

/**
 * Escape HTML special characters to prevent XSS in user input display.
 */
const escapeHTML = (str) =>
  str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
     .replace(/"/g,'&quot;').replace(/'/g,'&#39;');

// ─────────────────────────────────────────────────────────────
// 14. SCROLL
// ─────────────────────────────────────────────────────────────

const scrollToBottom = () => {
  if (chatMessages) {
    chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
  }
};

// ─────────────────────────────────────────────────────────────
// 15. CHAT HISTORY (localStorage)
// ─────────────────────────────────────────────────────────────

/**
 * Save the current message array to localStorage.
 */
const saveCurrentChat = () => {
  localStorage.setItem(STORAGE_KEYS.currentChat, JSON.stringify(state.currentMessages));
};

/**
 * Load the current chat from localStorage and render messages.
 */
const loadCurrentChat = () => {
  const raw = localStorage.getItem(STORAGE_KEYS.currentChat);
  if (!raw) return;
  try {
    const messages = JSON.parse(raw);
    if (!Array.isArray(messages) || messages.length === 0) return;

    hideWelcomeScreen();
    messages.forEach(msg => {
      if (msg.role === 'user') {
        const bubble = createUserBubble(msg.text, msg.timestamp);
        chatMessages.appendChild(bubble);
      } else {
        const { element, contentEl } = createBotBubble(msg.timestamp);
        if (window.marked) {
          contentEl.innerHTML = window.marked.parse(msg.text);
        } else {
          contentEl.textContent = msg.text;
        }
        chatMessages.appendChild(element);
      }
    });
    state.currentMessages = messages;
    scrollToBottom();
    console.log('[History] Loaded', messages.length, 'messages');
  } catch (e) {
    console.error('[History] Failed to load chat:', e);
  }
};

/**
 * Archive the current chat into the persistent history list.
 */
const archiveCurrentChat = () => {
  if (state.currentMessages.length === 0) return;

  const history = getSavedHistory();
  const entry = {
    id:        Date.now(),
    timestamp: new Date().toLocaleString(),
    preview:   state.currentMessages[0]?.text?.slice(0, 50) || 'Chat',
    messages:  [...state.currentMessages],
  };
  history.unshift(entry);
  // Keep only the last 20 chats
  if (history.length > 20) history.pop();
  localStorage.setItem(STORAGE_KEYS.chatHistory, JSON.stringify(history));
  renderChatHistory();
  console.log('[History] Archived chat:', entry.id);
};

const getSavedHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.chatHistory)) || [];
  } catch { return []; }
};

/**
 * Render the sidebar chat history list.
 */
const renderChatHistory = () => {
  if (!chatHistoryList) return;
  const history = getSavedHistory();

  if (history.length === 0) {
    chatHistoryList.innerHTML = '<p class="no-history">No previous chats yet.</p>';
    return;
  }

  chatHistoryList.innerHTML = history.map(entry => `
    <button class="history-item" data-id="${entry.id}" title="${entry.timestamp}">
      <i class="fas fa-comment-dots"></i>
      <span class="history-preview">${escapeHTML(entry.preview)}…</span>
      <span class="history-time">${entry.timestamp}</span>
    </button>
  `).join('');

  // Attach click handlers
  chatHistoryList.querySelectorAll('.history-item').forEach(btn => {
    btn.addEventListener('click', () => loadHistoryChat(Number(btn.dataset.id)));
  });
};

/**
 * Load a specific archived chat by ID.
 */
const loadHistoryChat = (id) => {
  const history = getSavedHistory();
  const entry   = history.find(h => h.id === id);
  if (!entry) return;

  // Archive current before switching
  archiveCurrentChat();
  clearChatUI();

  entry.messages.forEach(msg => {
    if (msg.role === 'user') {
      chatMessages.appendChild(createUserBubble(msg.text, msg.timestamp));
    } else {
      const { element, contentEl } = createBotBubble(msg.timestamp);
      if (window.marked) {
        contentEl.innerHTML = window.marked.parse(msg.text);
      } else {
        contentEl.textContent = msg.text;
      }
      chatMessages.appendChild(element);
    }
  });

  state.currentMessages = [...entry.messages];
  saveCurrentChat();
  scrollToBottom();
  showToast('Chat loaded', 'success');
  // Close sidebar on mobile
  if (sidebar) sidebar.classList.remove('open');
};

// ─────────────────────────────────────────────────────────────
// 16. WELCOME SCREEN
// ─────────────────────────────────────────────────────────────

const hideWelcomeScreen = () => {
  if (welcomeScreen) {
    welcomeScreen.style.display = 'none';
  }
};

const showWelcomeScreen = () => {
  if (welcomeScreen) {
    welcomeScreen.style.display = '';
    welcomeScreen.classList.remove('hidden');
  }
};

// ─────────────────────────────────────────────────────────────
// 17. SEND MESSAGE
// ─────────────────────────────────────────────────────────────

/**
 * Core send-message flow:
 *  1. Validate input
 *  2. Render user bubble
 *  3. POST to /chat
 *  4. Render bot response with typing effect
 */
const sendMessage = async () => {
  const text = userInput ? userInput.value.trim() : '';
  if (!text) return;

  // Hide welcome screen on first message
  hideWelcomeScreen();

  // Capture timestamp
  const timestamp = formatTime();

  // Clear input
  userInput.value = '';
  autoResizeTextarea();
  updateCharCounter();

  // Render user bubble
  const userBubble = createUserBubble(text, timestamp);
  chatMessages.appendChild(userBubble);
  scrollToBottom();

  // Persist user message
  state.currentMessages.push({ role: 'user', text, timestamp });
  saveCurrentChat();

  // Play send sound
  playSendSound();

  // Update header status
  if (headerStatus) headerStatus.textContent = 'ShwethanGPT is thinking…';

  // Show typing indicator
  showTyping();

  try {
    console.log('[Chat] Sending:', text);
    const response = await fetch('/chat', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ message: text }),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data    = await response.json();
    const botText = data.reply || data.response || data.message || 'Sorry, I could not understand that.';

    hideTyping();

    // Render bot bubble
    const botTimestamp = formatTime();
    const { element, contentEl } = createBotBubble(botTimestamp);
    chatMessages.appendChild(element);
    scrollToBottom();

    // Typing effect
    await typeText(contentEl, botText, 20);
    scrollToBottom();

    // Persist bot message
    state.currentMessages.push({ role: 'bot', text: botText, timestamp: botTimestamp });
    saveCurrentChat();

    // TTS
    speak(botText);

    // Play receive sound
    playReceiveSound();

    // Restore header status
    if (headerStatus) headerStatus.textContent = 'Online — Ready to chat';

    console.log('[Chat] Response received');
  } catch (err) {
    hideTyping();
    console.error('[Chat] Error:', err);

    const errTimestamp = formatTime();
    const { element, contentEl } = createBotBubble(errTimestamp);
    contentEl.textContent = '⚠️ Sorry, something went wrong. Please try again.';
    contentEl.style.color = 'var(--error, #f87171)';
    chatMessages.appendChild(element);
    scrollToBottom();

    if (headerStatus) headerStatus.textContent = 'Online — Ready to chat';
    showToast('Failed to get a response', 'error');
  }
};

// ─────────────────────────────────────────────────────────────
// 18. AUTO-RESIZE TEXTAREA & CHARACTER COUNTER
// ─────────────────────────────────────────────────────────────

const autoResizeTextarea = () => {
  if (!userInput) return;
  userInput.style.height = 'auto';
  const maxH = 160;
  userInput.style.height = Math.min(userInput.scrollHeight, maxH) + 'px';
};

// Locate or create the character counter element
let charCounter = null;

const getCharCounter = () => {
  if (charCounter) return charCounter;
  // Try to find an existing one
  charCounter = document.querySelector('.char-counter');
  if (!charCounter) {
    charCounter = document.createElement('span');
    charCounter.className = 'char-counter';
    charCounter.style.cssText = 'font-size:0.72rem;opacity:0.6;margin-left:auto;padding-right:4px;';
    const hint = document.querySelector('.input-hint');
    if (hint) hint.prepend(charCounter);
  }
  return charCounter;
};

const updateCharCounter = () => {
  if (!userInput) return;
  const len = userInput.value.length;
  const max = parseInt(userInput.getAttribute('maxlength') || '500', 10);
  const el  = getCharCounter();
  if (!el) return;

  el.textContent = `${len}/${max}`;
  el.classList.remove('warn', 'danger');
  if (len >= 480)      el.classList.add('danger');
  else if (len >= 400) el.classList.add('warn');
};

// ─────────────────────────────────────────────────────────────
// 19. KEYBOARD SHORTCUTS
// ─────────────────────────────────────────────────────────────

const initKeyboardShortcuts = () => {
  if (!userInput) return;

  userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
    // Shift+Enter → natural newline (default behaviour, no override needed)
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // Close emoji picker
      closeEmojiPicker();
      // Close modals
      if (aboutModal && !aboutModal.classList.contains('hidden')) {
        aboutModal.classList.add('hidden');
      }
      if (clearModal && !clearModal.classList.contains('hidden')) {
        clearModal.classList.add('hidden');
      }
    }
  });
};

// ─────────────────────────────────────────────────────────────
// 20. EMOJI PICKER
// ─────────────────────────────────────────────────────────────

const EMOJIS = {
  'Smileys':   ['😀','😂','😍','🥰','😎','🤔','😢','😡','🤯','🥳','😴','🤗','😇','🙃','😏'],
  'Gestures':  ['👍','👎','👋','🤝','🙌','👏','🤜','✌️','🤞','🖐️','💪','🤙','👌','🤌','🫶'],
  'Animals':   ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐸','🐵','🦄','🐙'],
  'Food':      ['🍕','🍔','🌮','🍜','🍣','🍩','🍪','🎂','🍦','🍓','🍎','🥑','🍟','🌯','🧁'],
  'Tech':      ['💻','📱','⌨️','🖥️','🖨️','🖱️','💾','💿','📡','🔋','🔌','📷','🎮','🤖','🧠'],
  'Symbols':   ['❤️','🔥','⭐','✨','💡','🎯','🚀','🌈','💎','🏆','🎉','🔑','⚡','🌙','☀️'],
};

const buildEmojiPicker = () => {
  const grid = $('emojiGrid');
  if (!grid) return;

  Object.entries(EMOJIS).forEach(([category, emojis]) => {
    const label = document.createElement('p');
    label.className = 'emoji-category-label';
    label.textContent = category;
    grid.appendChild(label);

    const row = document.createElement('div');
    row.className = 'emoji-row';
    emojis.forEach(emoji => {
      const btn = document.createElement('button');
      btn.className   = 'emoji-item';
      btn.textContent = emoji;
      btn.setAttribute('aria-label', emoji);
      btn.addEventListener('click', () => {
        if (userInput) {
          const pos   = userInput.selectionStart;
          const val   = userInput.value;
          userInput.value = val.slice(0, pos) + emoji + val.slice(pos);
          userInput.selectionStart = userInput.selectionEnd = pos + emoji.length;
          userInput.focus();
          autoResizeTextarea();
          updateCharCounter();
        }
        closeEmojiPicker();
      });
      row.appendChild(btn);
    });
    grid.appendChild(row);
  });
};

const openEmojiPicker = () => {
  if (emojiPickerContainer) {
    emojiPickerContainer.classList.add('open');
    state.emojiOpen = true;
  }
};

const closeEmojiPicker = () => {
  if (emojiPickerContainer) {
    emojiPickerContainer.classList.remove('open');
    state.emojiOpen = false;
  }
};

const initEmojiPicker = () => {
  buildEmojiPicker();

  if (emojiBtn) {
    emojiBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.emojiOpen ? closeEmojiPicker() : openEmojiPicker();
    });
  }

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (state.emojiOpen &&
        emojiPickerContainer &&
        !emojiPickerContainer.contains(e.target) &&
        e.target !== emojiBtn) {
      closeEmojiPicker();
    }
  });
};

// ─────────────────────────────────────────────────────────────
// 21. NEW CHAT
// ─────────────────────────────────────────────────────────────

/**
 * Clear the chat UI (messages area) without touching localStorage history.
 */
const clearChatUI = () => {
  if (!chatMessages) return;
  // Remove all message elements but keep the welcome screen node
  const children = Array.from(chatMessages.children);
  children.forEach(child => {
    if (child.id !== 'welcomeScreen') child.remove();
  });
  showWelcomeScreen();
};

const startNewChat = () => {
  // Archive current chat before clearing
  archiveCurrentChat();

  // Reset state
  state.currentMessages = [];
  localStorage.removeItem(STORAGE_KEYS.currentChat);

  clearChatUI();
  renderChatHistory();

  if (headerStatus) headerStatus.textContent = 'Online — Ready to chat';
  showToast('New chat started', 'success');
  console.log('[Chat] New chat started');

  // Close sidebar on mobile
  if (sidebar) sidebar.classList.remove('open');
};

// ─────────────────────────────────────────────────────────────
// 22. CLEAR CHAT (with confirm modal)
// ─────────────────────────────────────────────────────────────

const openClearModal = () => {
  if (clearModal) clearModal.classList.remove('hidden');
};

const closeClearModal = () => {
  if (clearModal) clearModal.classList.add('hidden');
};

const doClearChat = () => {
  state.currentMessages = [];
  localStorage.removeItem(STORAGE_KEYS.currentChat);
  clearChatUI();
  closeClearModal();
  showToast('Chat cleared', 'info');
  console.log('[Chat] Chat cleared');
};

// ─────────────────────────────────────────────────────────────
// 23. ABOUT MODAL
// ─────────────────────────────────────────────────────────────

const openAboutModal = () => {
  if (aboutModal) aboutModal.classList.remove('hidden');
};

const closeAboutModalFn = () => {
  if (aboutModal) aboutModal.classList.add('hidden');
};

// ─────────────────────────────────────────────────────────────
// 24. EXPORT CHAT
// ─────────────────────────────────────────────────────────────

const exportChat = () => {
  if (state.currentMessages.length === 0) {
    showToast('Nothing to export yet', 'warning');
    return;
  }

  const lines = ['ShwethanGPT — Chat Export', '='.repeat(40), ''];
  state.currentMessages.forEach(msg => {
    const sender = msg.role === 'user' ? 'You' : 'ShwethanGPT';
    lines.push(`[${msg.timestamp}] ${sender}:`);
    lines.push(msg.text);
    lines.push('');
  });
  lines.push('='.repeat(40));
  lines.push(`Exported on ${new Date().toLocaleString()}`);

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `shwethangpt-chat-${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('Chat exported!', 'success');
  console.log('[Export] Chat exported');
};

// ─────────────────────────────────────────────────────────────
// 25. MOBILE SIDEBAR
// ─────────────────────────────────────────────────────────────

let sidebarOverlay = null;

const initMobileSidebar = () => {
  // Create overlay element
  sidebarOverlay = document.createElement('div');
  sidebarOverlay.className = 'sidebar-overlay';
  sidebarOverlay.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.5);
    z-index: 99;
    backdrop-filter: blur(2px);
  `;
  document.body.appendChild(sidebarOverlay);

  sidebarOverlay.addEventListener('click', closeMobileSidebar);

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      if (sidebar && sidebar.classList.contains('open')) {
        closeMobileSidebar();
      } else {
        openMobileSidebar();
      }
    });
  }

  // Also wire up the sidebar's own toggle button
  const sidebarToggle = $('sidebarToggle');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', closeMobileSidebar);
  }
};

const openMobileSidebar = () => {
  if (sidebar) sidebar.classList.add('open');
  if (sidebarOverlay) sidebarOverlay.style.display = 'block';
};

const closeMobileSidebar = () => {
  if (sidebar) sidebar.classList.remove('open');
  if (sidebarOverlay) sidebarOverlay.style.display = 'none';
};

// ─────────────────────────────────────────────────────────────
// 26. WELCOME / SUGGESTION CHIPS
// ─────────────────────────────────────────────────────────────

/**
 * Wire up all .welcome-chip and .suggestion-chip buttons so
 * clicking them fills the textarea and sends the message.
 */
const initChips = () => {
  document.querySelectorAll('.welcome-chip, .suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.q || chip.textContent.trim();
      if (userInput) {
        userInput.value = q;
        autoResizeTextarea();
        updateCharCounter();
      }
      sendMessage();
    });
  });
};

// ─────────────────────────────────────────────────────────────
// 27. SEND BUTTON & INPUT EVENTS
// ─────────────────────────────────────────────────────────────

const initInputArea = () => {
  if (sendBtn) {
    sendBtn.addEventListener('click', sendMessage);
  }

  if (userInput) {
    userInput.addEventListener('input', () => {
      autoResizeTextarea();
      updateCharCounter();
    });
  }
};

// ─────────────────────────────────────────────────────────────
// 28. MODAL & BUTTON EVENT WIRING
// ─────────────────────────────────────────────────────────────

const initModals = () => {
  // Clear chat
  if (clearChatBtn)  clearChatBtn.addEventListener('click', openClearModal);
  if (confirmClear)  confirmClear.addEventListener('click', doClearChat);
  if (cancelClear)   cancelClear.addEventListener('click', closeClearModal);

  // Close clear modal on overlay click
  if (clearModal) {
    clearModal.addEventListener('click', (e) => {
      if (e.target === clearModal) closeClearModal();
    });
  }

  // About modal
  if (aboutBtn)          aboutBtn.addEventListener('click', openAboutModal);
  if (closeAboutModal)   closeAboutModal.addEventListener('click', closeAboutModalFn);
  if (aboutModal) {
    aboutModal.addEventListener('click', (e) => {
      if (e.target === aboutModal) closeAboutModalFn();
    });
  }

  // New chat
  if (newChatBtn) newChatBtn.addEventListener('click', startNewChat);

  // Export
  if (exportBtn) exportBtn.addEventListener('click', exportChat);
};

// ─────────────────────────────────────────────────────────────
// 29. MARKED.JS CONFIGURATION
// ─────────────────────────────────────────────────────────────

const initMarked = () => {
  if (window.marked) {
    window.marked.setOptions({
      breaks:   true,   // Convert \n to <br>
      gfm:      true,   // GitHub Flavoured Markdown
      sanitize: false,  // We escape user input ourselves
    });
    console.log('[Marked] Configured');
  } else {
    console.warn('[Marked] marked.js not loaded — markdown will not render');
  }
};

// ─────────────────────────────────────────────────────────────
// 30. INITIALISATION
// ─────────────────────────────────────────────────────────────

/**
 * Bootstrap everything once the DOM is ready.
 */
const init = () => {
  console.log('[ShwethanGPT] Initialising…');

  initMarked();
  initSplash();
  initParticles();
  initClock();
  initTheme();
  initSound();
  initTTS();
  initVoice();
  initEmojiPicker();
  initKeyboardShortcuts();
  initInputArea();
  initModals();
  initMobileSidebar();
  initChips();

  // Load persisted chat
  loadCurrentChat();

  // Render sidebar history
  renderChatHistory();

  // Initial char counter state
  updateCharCounter();

  console.log('[ShwethanGPT] Ready ✓');
};

// Run after DOM is fully parsed
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
