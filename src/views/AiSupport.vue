<template>
  <div class="chat-shell">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-top">
        <div class="ai-profile">
          <div class="ai-avatar-lg">
            <span>✦</span>
            <div class="avatar-ring"></div>
          </div>
          <h3>Aria</h3>
          <p>AI Wellness Companion</p>
          <div class="online-badge"><span class="pulse"></span>Online & ready</div>
        </div>

        <div class="divider"></div>

        <div class="field-group">
          <label>Your Name</label>
          <input
            v-model="userName"
            type="text"
            class="sidebar-input"
            placeholder="Enter your name…"
            @keyup.enter="focusInput"
          />
        </div>

        <div class="field-group">
          <label>Quick Feelings</label>
          <div class="quick-chips">
            <button v-for="chip in quickChips" :key="chip.label" class="chip" @click="sendQuick(chip.text)">
              {{ chip.label }}
            </button>
          </div>
        </div>

        <div class="mood-meter">
          <label>Today's Mood</label>
          <div class="mood-emojis">
            <button
              v-for="m in moods"
              :key="m.val"
              class="mood-btn"
              :class="{ selected: selectedMood === m.val }"
              @click="selectedMood = m.val; sendQuick(m.prompt)"
            >{{ m.emoji }}</button>
          </div>
        </div>
      </div>

      <div class="sidebar-bottom">
        <div class="msg-count">{{ messages.length }} messages</div>
        <button class="clear-btn" @click="clearChat">🗑 Clear Chat</button>
      </div>
    </aside>

    <!-- Main -->
    <div class="chat-main">
      <!-- Header -->
      <div class="chat-header">
        <div class="header-left">
          <div class="header-avatar">✦</div>
          <div>
            <strong>Aria</strong>
            <div class="header-sub">{{ loading ? 'Typing…' : 'Your personal AI wellness companion' }}</div>
          </div>
        </div>
        <div class="header-pill">
          <span class="pill-dot"></span>
          Active conversation
        </div>
      </div>

      <!-- Messages -->
      <div class="messages-area" ref="messagesArea">
        <!-- Welcome -->
        <div v-if="messages.length === 0" class="welcome-wrap">
          <div class="welcome-glow"></div>
          <div class="welcome-icon">✦</div>
          <h2>Hi{{ userName ? ', ' + userName : '' }}! I'm Aria.</h2>
          <p>I'm here to listen without judgment. Share what's on your mind — how you're feeling, what's stressing you, or anything you need support with.</p>
          <div class="starter-grid">
            <button v-for="s in starters" :key="s" class="starter-btn" @click="sendQuick(s)">
              {{ s }}
            </button>
          </div>
        </div>

        <!-- Bubbles -->
        <transition-group name="msg" tag="div" class="bubble-list">
          <div v-for="msg in messages" :key="msg.id" class="msg-row" :class="msg.role">
            <div v-if="msg.role === 'assistant'" class="bubble-avatar">✦</div>
            <div class="bubble-col" :class="msg.role">
              <div class="bubble" :class="msg.role">
                <span v-if="msg.role === 'assistant'" v-html="renderMarkdown(msg.content)"></span>
                <span v-else>{{ msg.content }}</span>
              </div>
              <span class="bubble-time">{{ msg.time }}</span>
            </div>
            <div v-if="msg.role === 'user'" class="bubble-avatar user">{{ userInitial }}</div>
          </div>
        </transition-group>

        <!-- Typing -->
        <div v-if="loading" class="msg-row assistant typing-row">
          <div class="bubble-avatar">✦</div>
          <div class="bubble-col assistant">
            <div class="bubble assistant typing-bubble">
              <span class="dot"></span><span class="dot"></span><span class="dot"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Error -->
      <transition name="slide-up">
        <div v-if="errorMessage" class="error-bar">
          <span>⚠️ {{ errorMessage }}</span>
          <button @click="errorMessage = ''">✕</button>
        </div>
      </transition>

      <!-- Input -->
      <div class="input-zone">
        <div class="input-box" :class="{ focused: inputFocused }">
          <textarea
            ref="chatInput"
            v-model="currentMessage"
            class="chat-textarea"
            placeholder="Share how you're feeling…"
            rows="1"
            @keydown.enter.prevent="handleEnter"
            @focus="inputFocused = true"
            @blur="inputFocused = false"
            @input="autoResize"
          ></textarea>
          <button
            class="send-btn"
            :class="{ ready: currentMessage.trim() && !loading }"
            :disabled="!currentMessage.trim() || loading"
            @click="sendMessage"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <div class="input-footer">
          <span>Press <kbd>Enter</kbd> to send &middot; <kbd>Shift+Enter</kbd> for new line</span>
          <span class="powered-by">Powered by Groq · Llama 3.1</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AiSupport',
  data() {
    return {
      userName: '',
      currentMessage: '',
      messages: [],
      loading: false,
      errorMessage: '',
      inputFocused: false,
      selectedMood: null,
      msgCounter: 0,
      quickChips: [
        { label: '😟 Anxious', text: "I've been feeling really anxious lately." },
        { label: '😔 Sad', text: "I've been feeling sad and low." },
        { label: '😤 Stressed', text: "I feel stressed and overwhelmed." },
        { label: '😴 Exhausted', text: "I feel completely drained and tired." },
        { label: '😶 Numb', text: "I feel emotionally numb right now." },
        { label: '😊 Good', text: "I'm actually feeling pretty good today!" },
      ],
      moods: [
        { val: 1, emoji: '😭', prompt: "I am feeling terrible today, deeply upset." },
        { val: 2, emoji: '😔', prompt: "I am feeling pretty down today." },
        { val: 3, emoji: '😐', prompt: "I am feeling okay, neither good nor bad." },
        { val: 4, emoji: '🙂', prompt: "I am feeling good today." },
        { val: 5, emoji: '😄', prompt: "I am feeling great and energized today!" },
      ],
      starters: [
        "I've been feeling anxious lately…",
        "I'm struggling with work stress",
        "I can't sleep and feel overwhelmed",
        "I just need someone to talk to",
        "Help me calm down",
        "Give me a self-care tip",
      ],
    };
  },
  computed: {
    userInitial() {
      return this.userName ? this.userName.charAt(0).toUpperCase() : 'Y';
    },
    conversationHistory() {
      return this.messages.map((m) => ({ role: m.role, content: m.content }));
    },
  },
  methods: {
    now() {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    },
    autoResize(e) {
      const el = e.target;
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 150) + 'px';
    },
    focusInput() {
      this.$refs.chatInput?.focus();
    },
    handleEnter(e) {
      if (e.shiftKey) return;
      this.sendMessage();
    },
    async sendQuick(text) {
      this.currentMessage = text;
      await this.sendMessage();
    },
    async sendMessage() {
      const text = this.currentMessage.trim();
      if (!text || this.loading) return;

      this.currentMessage = '';
      this.$nextTick(() => {
        if (this.$refs.chatInput) this.$refs.chatInput.style.height = 'auto';
      });

      this.messages.push({
        id: ++this.msgCounter,
        role: 'user',
        content: text,
        time: this.now(),
      });
      this.scrollToBottom();

      this.loading = true;
      this.errorMessage = '';

      const name = this.userName?.trim() || 'friend';
      const systemPrompt = `You are Aria, a warm, empathetic, and professional AI mental wellness companion for the MindCare app.

The user's name is "${name}".

Your guidelines:
- Listen deeply and validate emotions with genuine compassion before offering advice
- Use evidence-based techniques: CBT, mindfulness, breathing exercises, grounding
- Keep responses focused and concise — 2-4 short paragraphs at most
- Use **bold** to highlight key tips or action steps
- Add gentle emojis (1-2 per message) to feel warm, not clinical
- NEVER diagnose, prescribe, or replace professional mental health care
- If someone appears in crisis, kindly encourage professional help (hotlines, therapists)
- Remember and reference earlier parts of this conversation naturally
- Respond ONLY in a supportive, therapeutic context — stay focused on wellness`;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userName: this.userName,
            messages: [
              { role: 'system', content: systemPrompt },
              ...this.conversationHistory,
            ],
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          this.errorMessage = data.reply || 'Something went wrong. Please try again.';
          return;
        }

        this.messages.push({
          id: ++this.msgCounter,
          role: 'assistant',
          content: data.reply || "I'm here. Please tell me more.",
          time: this.now(),
        });
      } catch (err) {
        console.error(err);
        this.errorMessage = 'Could not reach the server. Check your connection.';
      } finally {
        this.loading = false;
        this.scrollToBottom();
      }
    },
    scrollToBottom() {
      this.$nextTick(() => {
        const el = this.$refs.messagesArea;
        if (el) el.scrollTop = el.scrollHeight;
      });
    },
    clearChat() {
      this.messages = [];
      this.errorMessage = '';
      this.msgCounter = 0;
      this.selectedMood = null;
    },
    renderMarkdown(text) {
      if (!text) return '';
      return text
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
    },
  },
};
</script>

<style scoped>
/* ── Shell Layout ── */
.chat-shell {
  display: flex;
  height: calc(100vh - 68px);
  background: var(--bg);
  overflow: hidden;
}

/* ── Sidebar ── */
.sidebar {
  width: 268px;
  min-width: 268px;
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border-right: 1px solid var(--border);
  overflow-y: auto;
}

.sidebar-top { flex: 1; padding: 24px 18px 16px; display: flex; flex-direction: column; gap: 20px; }

.ai-profile { text-align: center; }

.ai-avatar-lg {
  position: relative;
  width: 72px;
  height: 72px;
  margin: 0 auto 12px;
  background: linear-gradient(135deg, var(--teal), var(--purple));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #080c14;
}

.avatar-ring {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 2px solid transparent;
  background: linear-gradient(135deg, var(--teal), var(--purple)) border-box;
  -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: destination-out;
  mask-composite: exclude;
  animation: spin 6s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.ai-profile h3 { font-size: 18px; font-weight: 700; color: var(--text); margin-bottom: 3px; }
.ai-profile p { font-size: 12px; color: var(--text-3); margin-bottom: 10px; }

.online-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(34,211,165,0.1);
  border: 1px solid rgba(34,211,165,0.2);
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12px;
  color: var(--green);
  font-weight: 500;
}

.pulse {
  width: 7px; height: 7px;
  background: var(--green);
  border-radius: 50%;
  display: inline-block;
  animation: blink 2s infinite;
}
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.25} }

.divider { height: 1px; background: var(--border); }

label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-3);
  margin-bottom: 8px;
}

.sidebar-input {
  width: 100%;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text);
  font-size: 14px;
  padding: 9px 12px;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
  font-family: inherit;
}
.sidebar-input::placeholder { color: var(--text-3); }
.sidebar-input:focus { border-color: rgba(0,229,204,0.4); }

.quick-chips { display: flex; flex-direction: column; gap: 6px; }

.chip {
  background: rgba(255,255,255,0.03);
  border: 1px solid var(--border);
  border-radius: 9px;
  color: var(--text-2);
  font-size: 13px;
  padding: 8px 11px;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}
.chip:hover { background: var(--teal-dim); border-color: rgba(0,229,204,0.3); color: var(--text); }

.mood-meter label { margin-bottom: 10px; }
.mood-emojis { display: flex; gap: 8px; }
.mood-btn {
  flex: 1;
  padding: 8px 4px;
  background: rgba(255,255,255,0.03);
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s;
}
.mood-btn:hover { transform: scale(1.1); border-color: var(--border-2); }
.mood-btn.selected { background: var(--teal-dim); border-color: rgba(0,229,204,0.4); }

.sidebar-bottom {
  padding: 14px 18px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.msg-count { font-size: 12px; color: var(--text-3); }

.clear-btn {
  background: rgba(248,113,113,0.08);
  border: 1px solid rgba(248,113,113,0.15);
  border-radius: 9px;
  color: var(--danger);
  font-size: 12px;
  padding: 7px 12px;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
}
.clear-btn:hover { background: rgba(248,113,113,0.16); }

/* ── Chat Main ── */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: var(--bg-2);
  min-width: 0;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 28px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.header-left { display: flex; align-items: center; gap: 12px; }

.header-avatar {
  width: 42px; height: 42px;
  background: linear-gradient(135deg, var(--teal), var(--purple));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #080c14;
  font-weight: 700;
  flex-shrink: 0;
}

.header-left strong { color: var(--text); font-size: 15px; display: block; }
.header-sub { color: var(--text-3); font-size: 12px; margin-top: 1px; }

.header-pill {
  display: flex;
  align-items: center;
  gap: 7px;
  background: rgba(34,211,165,0.08);
  border: 1px solid rgba(34,211,165,0.18);
  border-radius: 20px;
  padding: 6px 14px;
  font-size: 12px;
  color: var(--green);
  font-weight: 500;
}

.pill-dot {
  width: 7px; height: 7px;
  background: var(--green);
  border-radius: 50%;
  animation: pulse-dot 2s infinite;
}
@keyframes pulse-dot {
  0% { box-shadow: 0 0 0 0 rgba(34,211,165,0.5); }
  70% { box-shadow: 0 0 0 7px rgba(34,211,165,0); }
  100% { box-shadow: 0 0 0 0 rgba(34,211,165,0); }
}

/* ── Messages ── */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 28px 28px 16px;
  scroll-behavior: smooth;
  display: flex;
  flex-direction: column;
}

.welcome-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 16px;
  position: relative;
}

.welcome-glow {
  position: absolute;
  width: 360px; height: 360px;
  background: var(--teal);
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.06;
  pointer-events: none;
}

.welcome-icon {
  width: 72px; height: 72px;
  background: linear-gradient(135deg, var(--teal), var(--purple));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  color: #080c14;
  font-weight: 700;
  margin-bottom: 20px;
  box-shadow: 0 0 40px rgba(0,229,204,0.25);
}

.welcome-wrap h2 {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 28px;
  font-weight: 800;
  color: var(--text);
  margin-bottom: 12px;
}

.welcome-wrap p {
  color: var(--text-2);
  font-size: 15px;
  line-height: 1.7;
  max-width: 440px;
  margin-bottom: 30px;
}

.starter-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  width: 100%;
  max-width: 480px;
}

.starter-btn {
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border);
  border-radius: 12px;
  color: var(--text-2);
  font-size: 13px;
  padding: 11px 14px;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  transition: all 0.2s;
  line-height: 1.4;
}
.starter-btn:hover {
  background: var(--teal-dim);
  border-color: rgba(0,229,204,0.3);
  color: var(--text);
  transform: translateY(-1px);
}

/* ── Bubble list ── */
.bubble-list { display: flex; flex-direction: column; gap: 20px; padding-bottom: 4px; }

.msg-row {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}
.msg-row.user { flex-direction: row-reverse; }

.bubble-avatar {
  width: 34px; height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal), var(--purple));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #080c14;
  font-weight: 700;
  flex-shrink: 0;
}
.bubble-avatar.user {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  font-size: 13px;
}

.bubble-col { display: flex; flex-direction: column; gap: 4px; max-width: 66%; }
.bubble-col.user { align-items: flex-end; }

.bubble {
  padding: 14px 18px;
  border-radius: 20px;
  font-size: 15px;
  line-height: 1.7;
  word-break: break-word;
}

.bubble.assistant {
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--text);
  border-bottom-left-radius: 5px;
}

.bubble.user {
  background: linear-gradient(135deg, #00e5cc 0%, #0ea5e9 100%);
  color: #080c14;
  font-weight: 500;
  border-bottom-right-radius: 5px;
}

.bubble :deep(strong) { font-weight: 700; color: #86efac; }
.bubble :deep(em) { font-style: italic; color: #a5b4fc; }
.bubble :deep(code) {
  background: rgba(255,255,255,0.1);
  padding: 2px 7px;
  border-radius: 5px;
  font-size: 13px;
  font-family: 'JetBrains Mono', monospace;
}

.bubble-time { font-size: 11px; color: var(--text-3); padding: 0 3px; }

/* ── Typing ── */
.typing-bubble { padding: 14px 20px; min-width: 60px; }
.typing-bubble, .typing-row .bubble-col { display: flex; align-items: center; }

.dot {
  width: 7px; height: 7px;
  background: var(--teal);
  border-radius: 50%;
  animation: bounce 1.3s infinite ease-in-out;
  margin-right: 5px;
}
.dot:nth-child(2) { animation-delay: 0.18s; }
.dot:nth-child(3) { animation-delay: 0.36s; margin-right: 0; }
@keyframes bounce {
  0%,80%,100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-8px); opacity: 1; }
}

/* ── Error ── */
.error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 24px;
  background: rgba(248,113,113,0.1);
  border-top: 1px solid rgba(248,113,113,0.2);
  color: #fca5a5;
  font-size: 14px;
}
.error-bar button {
  background: none;
  border: none;
  color: var(--danger);
  cursor: pointer;
  font-size: 16px;
  padding: 0;
}

/* ── Input ── */
.input-zone {
  padding: 16px 28px 20px;
  background: var(--surface);
  border-top: 1px solid var(--border);
}

.input-box {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 10px 10px 10px 18px;
  transition: border-color 0.25s, box-shadow 0.25s;
}

.input-box.focused {
  border-color: rgba(0,229,204,0.4);
  box-shadow: 0 0 0 4px rgba(0,229,204,0.06);
}

.chat-textarea {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font-size: 15px;
  font-family: inherit;
  resize: none;
  line-height: 1.55;
  max-height: 150px;
  overflow-y: auto;
}
.chat-textarea::placeholder { color: var(--text-3); }

.send-btn {
  width: 40px; height: 40px;
  border-radius: 11px;
  border: none;
  background: rgba(255,255,255,0.05);
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.2s, color 0.2s, transform 0.15s;
}
.send-btn.ready {
  background: linear-gradient(135deg, var(--teal), #0ea5e9);
  color: #080c14;
}
.send-btn.ready:hover { transform: scale(1.08); }
.send-btn:disabled { cursor: not-allowed; }

.input-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 11px;
  color: var(--text-3);
}

.input-footer kbd {
  background: rgba(255,255,255,0.07);
  border: 1px solid var(--border-2);
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 10px;
  font-family: monospace;
}

.powered-by { color: var(--text-3); font-size: 11px; }

/* ── Transitions ── */
.msg-enter-active { transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
.msg-enter-from { opacity: 0; transform: translateY(14px) scale(0.97); }

.slide-up-enter-active, .slide-up-leave-active { transition: all 0.3s ease; }
.slide-up-enter-from, .slide-up-leave-to { transform: translateY(100%); opacity: 0; }

/* ── Responsive ── */
@media (max-width: 768px) {
  .sidebar { display: none; }
  .messages-area { padding: 16px; }
  .input-zone { padding: 12px 16px 16px; }
  .bubble-col { max-width: 85%; }
  .starter-grid { grid-template-columns: 1fr; }
}
</style>