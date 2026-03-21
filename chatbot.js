/* ============================================
   FIXMAN CHATBOT — Bottom-right assistant
   Theme-matched: Deep Blue + Orange accents
   ============================================ */
(function () {
  'use strict';

  /* ---------- Configuration ---------- */
  var BOT_NAME = 'FixMan';
  var PHONE = '(805) 719-8291';
  var PHONE_LINK = 'tel:+18057198291';
  var GREETING = "Hey there! 👋 I'm the FixMan assistant. How can I help you today?";
  var AUTO_OPEN_DELAY = 4000;   // ms before chat peeks open
  var AUTO_CLOSE_DELAY = 6000;  // ms after peek before closing

  /* ---------- Quick replies (top-level) ---------- */
  var QUICK_REPLIES = [
    { label: '🔧 Schedule a Repair', key: 'schedule' },
    { label: '💰 Get a Price Estimate', key: 'pricing' },
    { label: '🏠 Service Area?', key: 'area' },
    { label: '❄️ AC Not Cooling', key: 'ac' },
    { label: '⏰ Hours & Availability', key: 'hours' }
  ];

  /* ---------- Response tree ---------- */
  var RESPONSES = {
    schedule: {
      text: "We offer same-day and next-day service! The fastest way to book is to give Vlad a call directly. He'll get you on the schedule right away.",
      followUp: [
        { label: '📞 Call Now', key: '_call' },
        { label: '🔧 What do you repair?', key: 'services' },
        { label: '🏠 Do you serve my area?', key: 'area' }
      ]
    },
    pricing: {
      text: "Our service call fee covers the diagnosis. Repair costs depend on the appliance and parts needed, but we always give you an upfront quote before any work — no surprises. Most repairs run between $150–$350.",
      followUp: [
        { label: '📞 Get an Exact Quote', key: '_call' },
        { label: '🔧 What do you repair?', key: 'services' },
        { label: '📅 Schedule a Repair', key: 'schedule' }
      ]
    },
    area: {
      text: "We serve the entire Conejo Valley and surrounding areas:\n\n• Thousand Oaks\n• Simi Valley\n• Moorpark\n• Newbury Park\n• Westlake Village\n• Calabasas\n• Agoura Hills\n• Oak Park\n• Camarillo\n\nIf you're nearby, we've got you covered!",
      followUp: [
        { label: '📅 Schedule a Repair', key: 'schedule' },
        { label: '📞 Call Us', key: '_call' }
      ]
    },
    ac: {
      text: "AC not cooling? Here are a few things to check:\n\n1. Make sure the thermostat is set to COOL\n2. Check if the air filter is dirty — a clogged filter blocks airflow\n3. Look at the outdoor unit — is it running?\n4. Check your circuit breaker\n\nIf none of that fixes it, you likely need a professional. We repair all AC brands and can usually come out same-day!",
      followUp: [
        { label: '📞 Call for AC Repair', key: '_call' },
        { label: '💰 How much does AC repair cost?', key: 'ac_cost' },
        { label: '🔧 Other appliance issues', key: 'services' }
      ]
    },
    ac_cost: {
      text: "AC repairs typically range from $150–$400 depending on the issue. Common fixes include refrigerant recharge, capacitor replacement, or fan motor repair. We always diagnose first and give you the price before starting work.",
      followUp: [
        { label: '📞 Schedule AC Repair', key: '_call' },
        { label: '📅 Book a Service Call', key: 'schedule' }
      ]
    },
    hours: {
      text: "We're available Monday through Saturday, 8:00 AM to 8:00 PM. We offer same-day service when possible — give us a call and we'll do our best to fit you in!",
      followUp: [
        { label: '📞 Call Now', key: '_call' },
        { label: '📅 Schedule a Repair', key: 'schedule' }
      ]
    },
    services: {
      text: "We repair all major home appliances:\n\n• Refrigerators & Freezers\n• Washers & Dryers\n• Ovens, Stoves & Ranges\n• Dishwashers\n• HVAC & Air Conditioning\n• Wine Coolers\n• Ice Makers\n\nAll brands, all models. If it's broken, we fix it!",
      followUp: [
        { label: '📞 Call to Book', key: '_call' },
        { label: '💰 Pricing Info', key: 'pricing' },
        { label: '🏠 Service Areas', key: 'area' }
      ]
    },
    _default: {
      text: "I appreciate the question! For anything specific, Vlad is the best person to talk to — he'll give you a straight answer.",
      followUp: [
        { label: '📞 Call Vlad', key: '_call' },
        { label: '🔧 What do you repair?', key: 'services' },
        { label: '💰 Pricing Info', key: 'pricing' }
      ]
    }
  };

  /* ---------- Inject CSS ---------- */
  var css = document.createElement('style');
  css.textContent = `
    /* Chatbot Container */
    .fm-chat-wrap {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      font-family: 'DM Sans', 'Plus Jakarta Sans', 'Helvetica Neue', sans-serif;
    }

    /* Toggle Button */
    .fm-chat-toggle {
      width: 62px;
      height: 62px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1e3a5f 0%, #15293f 100%);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 6px 24px rgba(30, 58, 95, 0.35), 0 0 0 0 rgba(232, 122, 46, 0);
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease;
      position: relative;
    }
    .fm-chat-toggle:hover {
      transform: scale(1.08);
      box-shadow: 0 8px 30px rgba(30, 58, 95, 0.4);
    }
    .fm-chat-toggle svg {
      width: 28px;
      height: 28px;
      fill: white;
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s;
    }
    .fm-chat-toggle .fm-icon-close {
      position: absolute;
      opacity: 0;
      transform: rotate(-90deg) scale(0.5);
    }
    .fm-chat-wrap.open .fm-chat-toggle .fm-icon-chat { opacity: 0; transform: rotate(90deg) scale(0.5); }
    .fm-chat-wrap.open .fm-chat-toggle .fm-icon-close { opacity: 1; transform: rotate(0) scale(1); }

    /* Glow pulse animation */
    @keyframes fm-glow {
      0%, 100% { box-shadow: 0 6px 24px rgba(30,58,95,0.35), 0 0 0 0 rgba(232,122,46,0.5); }
      50%       { box-shadow: 0 6px 24px rgba(30,58,95,0.35), 0 0 0 14px rgba(232,122,46,0); }
    }
    .fm-chat-toggle.glow {
      animation: fm-glow 2s ease-in-out infinite;
    }

    /* Notification badge */
    .fm-chat-badge {
      position: absolute;
      top: -2px;
      right: -2px;
      width: 20px;
      height: 20px;
      background: #e87a2e;
      border-radius: 50%;
      border: 2.5px solid white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      color: white;
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .fm-chat-wrap.open .fm-chat-badge { transform: scale(0); }

    /* Chat Window */
    .fm-chat-window {
      position: absolute;
      bottom: 76px;
      right: 0;
      width: 370px;
      max-height: 520px;
      background: #ffffff;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(30, 58, 95, 0.2), 0 0 0 1px rgba(30, 58, 95, 0.06);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transform: scale(0.6) translateY(20px);
      transform-origin: bottom right;
      opacity: 0;
      pointer-events: none;
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
    }
    .fm-chat-wrap.open .fm-chat-window {
      transform: scale(1) translateY(0);
      opacity: 1;
      pointer-events: auto;
    }

    /* Header */
    .fm-chat-header {
      background: linear-gradient(135deg, #1e3a5f 0%, #15293f 100%);
      padding: 20px 22px;
      display: flex;
      align-items: center;
      gap: 14px;
      flex-shrink: 0;
    }
    .fm-chat-avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(255,255,255,0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .fm-chat-avatar svg { width: 24px; height: 24px; fill: #e87a2e; }
    .fm-chat-header-text h4 {
      color: white;
      font-size: 1.05em;
      font-weight: 700;
      margin: 0;
      line-height: 1.2;
    }
    .fm-chat-header-text p {
      color: rgba(255,255,255,0.65);
      font-size: 0.8em;
      margin: 2px 0 0;
    }
    .fm-chat-header-dot {
      width: 8px;
      height: 8px;
      background: #2d9a3e;
      border-radius: 50%;
      display: inline-block;
      margin-right: 5px;
      vertical-align: middle;
    }

    /* Messages area */
    .fm-chat-body {
      flex: 1;
      overflow-y: auto;
      padding: 18px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: #f5f7fa;
      scroll-behavior: smooth;
    }
    .fm-chat-body::-webkit-scrollbar { width: 5px; }
    .fm-chat-body::-webkit-scrollbar-track { background: transparent; }
    .fm-chat-body::-webkit-scrollbar-thumb { background: #c5cdd8; border-radius: 10px; }

    /* Message bubbles */
    .fm-msg {
      max-width: 85%;
      padding: 12px 16px;
      border-radius: 18px;
      font-size: 0.92em;
      line-height: 1.55;
      white-space: pre-line;
      animation: fm-msg-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    @keyframes fm-msg-in {
      from { opacity: 0; transform: translateY(10px) scale(0.95); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    .fm-msg.bot {
      background: #ffffff;
      color: #1a2332;
      border-bottom-left-radius: 6px;
      box-shadow: 0 1px 4px rgba(30,58,95,0.08);
      align-self: flex-start;
    }
    .fm-msg.user {
      background: linear-gradient(135deg, #1e3a5f, #15293f);
      color: white;
      border-bottom-right-radius: 6px;
      align-self: flex-end;
    }

    /* Typing indicator */
    .fm-typing {
      display: flex;
      gap: 5px;
      padding: 14px 18px;
      align-self: flex-start;
    }
    .fm-typing span {
      width: 8px;
      height: 8px;
      background: #c5cdd8;
      border-radius: 50%;
      animation: fm-bounce 1.4s ease-in-out infinite;
    }
    .fm-typing span:nth-child(2) { animation-delay: 0.15s; }
    .fm-typing span:nth-child(3) { animation-delay: 0.3s; }
    @keyframes fm-bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30%           { transform: translateY(-6px); }
    }

    /* Quick replies */
    .fm-quick-replies {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 4px 0 2px;
      animation: fm-msg-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .fm-qr-btn {
      background: #ffffff;
      border: 1.5px solid #d4dbe5;
      border-radius: 20px;
      padding: 8px 16px;
      font-size: 0.84em;
      font-family: inherit;
      color: #1e3a5f;
      cursor: pointer;
      transition: all 0.2s ease;
      font-weight: 600;
      white-space: nowrap;
    }
    .fm-qr-btn:hover {
      background: #1e3a5f;
      color: white;
      border-color: #1e3a5f;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(30,58,95,0.2);
    }

    /* Input area */
    .fm-chat-input-area {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 14px 16px;
      border-top: 1px solid #e8ecf1;
      background: #ffffff;
      flex-shrink: 0;
    }
    .fm-chat-input {
      flex: 1;
      border: 1.5px solid #d4dbe5;
      border-radius: 24px;
      padding: 10px 18px;
      font-size: 0.9em;
      font-family: inherit;
      outline: none;
      color: #1a2332;
      background: #f5f7fa;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .fm-chat-input::placeholder { color: #8d9aaa; }
    .fm-chat-input:focus {
      border-color: #1e3a5f;
      box-shadow: 0 0 0 3px rgba(30, 58, 95, 0.1);
      background: #ffffff;
    }
    .fm-chat-send {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #e87a2e;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.2s, transform 0.15s;
    }
    .fm-chat-send:hover { background: #d0681f; transform: scale(1.05); }
    .fm-chat-send svg { width: 18px; height: 18px; fill: white; }

    /* Peek message (tooltip) */
    .fm-peek {
      position: absolute;
      bottom: 76px;
      right: 10px;
      background: white;
      border-radius: 14px;
      padding: 14px 20px;
      box-shadow: 0 8px 30px rgba(30,58,95,0.18), 0 0 0 1px rgba(30,58,95,0.05);
      font-size: 0.9em;
      color: #1a2332;
      max-width: 260px;
      opacity: 0;
      transform: translateY(10px) scale(0.9);
      transform-origin: bottom right;
      pointer-events: none;
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      line-height: 1.5;
    }
    .fm-peek.visible {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
      cursor: pointer;
    }
    .fm-peek::after {
      content: '';
      position: absolute;
      bottom: -6px;
      right: 22px;
      width: 12px;
      height: 12px;
      background: white;
      transform: rotate(45deg);
      box-shadow: 2px 2px 4px rgba(30,58,95,0.06);
    }
    .fm-peek-close {
      position: absolute;
      top: 6px;
      right: 10px;
      background: none;
      border: none;
      font-size: 16px;
      color: #8d9aaa;
      cursor: pointer;
      padding: 2px;
      line-height: 1;
    }

    /* Mobile responsive */
    @media (max-width: 480px) {
      .fm-chat-window {
        width: calc(100vw - 24px);
        right: -12px;
        bottom: 72px;
        max-height: 70vh;
        border-radius: 16px;
      }
      .fm-chat-wrap {
        bottom: 16px;
        right: 16px;
      }
      .fm-peek { right: 4px; max-width: 220px; }
    }

    /* Dark theme support */
    [data-theme="dark"] .fm-chat-window { background: #162231; }
    [data-theme="dark"] .fm-chat-body { background: #0f1923; }
    [data-theme="dark"] .fm-msg.bot { background: #1c2c3e; color: #d8e2ec; box-shadow: none; }
    [data-theme="dark"] .fm-chat-input-area { background: #162231; border-top-color: #243347; }
    [data-theme="dark"] .fm-chat-input { background: #1c2c3e; border-color: #2d3f56; color: #d8e2ec; }
    [data-theme="dark"] .fm-chat-input:focus { border-color: #5d9ad6; box-shadow: 0 0 0 3px rgba(93,154,214,0.15); background: #162231; }
    [data-theme="dark"] .fm-qr-btn { background: #1c2c3e; border-color: #2d3f56; color: #d8e2ec; }
    [data-theme="dark"] .fm-qr-btn:hover { background: #5d9ad6; color: white; border-color: #5d9ad6; }
    [data-theme="dark"] .fm-peek { background: #1c2c3e; color: #d8e2ec; box-shadow: 0 8px 30px rgba(0,0,0,0.35); }
    [data-theme="dark"] .fm-peek::after { background: #1c2c3e; }
    [data-theme="dark"] .fm-chat-body::-webkit-scrollbar-thumb { background: #2d3f56; }
  `;
  document.head.appendChild(css);

  /* ---------- Build HTML ---------- */
  var wrap = document.createElement('div');
  wrap.className = 'fm-chat-wrap';
  wrap.innerHTML = `
    <!-- Peek tooltip -->
    <div class="fm-peek" id="fmPeek">
      Need an appliance fixed? 🔧<br>Ask me anything!
      <button class="fm-peek-close" id="fmPeekClose" aria-label="Close">&times;</button>
    </div>

    <!-- Chat window -->
    <div class="fm-chat-window" id="fmWindow">
      <div class="fm-chat-header">
        <div class="fm-chat-avatar">
          <svg viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>
        </div>
        <div class="fm-chat-header-text">
          <h4>FixMan Assistant</h4>
          <p><span class="fm-chat-header-dot"></span>Online now</p>
        </div>
      </div>
      <div class="fm-chat-body" id="fmBody"></div>
      <div class="fm-chat-input-area">
        <input class="fm-chat-input" id="fmInput" type="text" placeholder="Type your question..." autocomplete="off">
        <button class="fm-chat-send" id="fmSend" aria-label="Send">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>
    </div>

    <!-- Toggle button -->
    <button class="fm-chat-toggle glow" id="fmToggle" aria-label="Open chat">
      <span class="fm-chat-badge">1</span>
      <svg class="fm-icon-chat" viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
      <svg class="fm-icon-close" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="white" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>
    </button>
  `;
  document.body.appendChild(wrap);

  /* ---------- DOM refs ---------- */
  var toggle   = document.getElementById('fmToggle');
  var body     = document.getElementById('fmBody');
  var input    = document.getElementById('fmInput');
  var sendBtn  = document.getElementById('fmSend');
  var peek     = document.getElementById('fmPeek');
  var peekClose= document.getElementById('fmPeekClose');
  var isOpen   = false;
  var hasOpened = false;

  /* ---------- Helpers ---------- */
  function scrollDown() {
    setTimeout(function () { body.scrollTop = body.scrollHeight; }, 60);
  }

  function addMessage(text, sender) {
    var div = document.createElement('div');
    div.className = 'fm-msg ' + sender;
    div.textContent = text;
    body.appendChild(div);
    scrollDown();
  }

  function addBotMessage(text, delay) {
    delay = delay || 600;
    // Show typing
    var typing = document.createElement('div');
    typing.className = 'fm-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(typing);
    scrollDown();

    setTimeout(function () {
      typing.remove();
      addMessage(text, 'bot');
    }, delay);

    return delay;
  }

  function addQuickReplies(options, extraDelay) {
    extraDelay = extraDelay || 0;
    setTimeout(function () {
      var container = document.createElement('div');
      container.className = 'fm-quick-replies';
      options.forEach(function (opt) {
        var btn = document.createElement('button');
        btn.className = 'fm-qr-btn';
        btn.textContent = opt.label;
        btn.addEventListener('click', function () { handleQuickReply(opt); });
        container.appendChild(btn);
      });
      body.appendChild(container);
      scrollDown();
    }, extraDelay + 200);
  }

  function clearQuickReplies() {
    var qrs = body.querySelectorAll('.fm-quick-replies');
    qrs.forEach(function (el) { el.remove(); });
  }

  /* ---------- Handle responses ---------- */
  function handleQuickReply(opt) {
    clearQuickReplies();
    addMessage(opt.label, 'user');

    if (opt.key === '_call') {
      var d = addBotMessage("Connecting you with Vlad now — he'll take great care of you! 📞\n\nCalling " + PHONE + "...", 800);
      setTimeout(function () { window.location.href = PHONE_LINK; }, d + 600);
      return;
    }

    var resp = RESPONSES[opt.key] || RESPONSES._default;
    var d = addBotMessage(resp.text, 800);
    if (resp.followUp) {
      addQuickReplies(resp.followUp, d + 300);
    }
  }

  function handleFreeText(text) {
    clearQuickReplies();
    addMessage(text, 'user');

    // Simple keyword matching
    var lower = text.toLowerCase();
    var matched = null;

    if (/schedul|book|appoint|come out|service call/i.test(lower)) matched = 'schedule';
    else if (/pric|cost|how much|fee|charge|estimat|quote/i.test(lower)) matched = 'pricing';
    else if (/area|serve|cover|location|city|thousand|simi|camar|calabas|westlake|moor|newbury|agoura|oak park/i.test(lower)) matched = 'area';
    else if (/ac |a\.c|air condition|cool|hvac|heat|not cool|ac not/i.test(lower)) matched = 'ac';
    else if (/hour|open|close|avail|when|time|weekend|saturday|sunday/i.test(lower)) matched = 'hours';
    else if (/what.*repair|what.*fix|service|appliance|fridge|refriger|wash|dry|oven|stove|dishwash|ice|wine/i.test(lower)) matched = 'services';
    else if (/phone|call|number|contact|reach/i.test(lower)) matched = '_call_info';

    if (matched === '_call_info') {
      var d = addBotMessage("You can reach Vlad directly at " + PHONE + " — he's available Mon–Sat, 8AM to 8PM. Give him a ring!", 800);
      addQuickReplies([
        { label: '📞 Call Now', key: '_call' },
        { label: '📅 Schedule a Repair', key: 'schedule' }
      ], d + 300);
      return;
    }

    var resp = RESPONSES[matched] || RESPONSES._default;
    var d = addBotMessage(resp.text, 800);
    if (resp.followUp) {
      addQuickReplies(resp.followUp, d + 300);
    }
  }

  /* ---------- Open / close ---------- */
  function openChat() {
    isOpen = true;
    wrap.classList.add('open');
    toggle.classList.remove('glow');
    peek.classList.remove('visible');

    if (!hasOpened) {
      hasOpened = true;
      var d = addBotMessage(GREETING, 400);
      addQuickReplies(QUICK_REPLIES, d + 200);
    }
    setTimeout(function () { input.focus(); }, 400);
  }

  function closeChat() {
    isOpen = false;
    wrap.classList.remove('open');
  }

  /* ---------- Event listeners ---------- */
  toggle.addEventListener('click', function () {
    if (isOpen) closeChat(); else openChat();
  });

  peek.addEventListener('click', function () {
    peek.classList.remove('visible');
    openChat();
  });

  peekClose.addEventListener('click', function (e) {
    e.stopPropagation();
    peek.classList.remove('visible');
  });

  sendBtn.addEventListener('click', function () {
    var val = input.value.trim();
    if (!val) return;
    input.value = '';
    handleFreeText(val);
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var val = input.value.trim();
      if (!val) return;
      input.value = '';
      handleFreeText(val);
    }
  });

  /* ---------- Auto-open sequence ---------- */
  setTimeout(function () {
    if (!isOpen) {
      peek.classList.add('visible');
    }
  }, AUTO_OPEN_DELAY);

  setTimeout(function () {
    if (!isOpen) {
      peek.classList.remove('visible');
    }
  }, AUTO_OPEN_DELAY + AUTO_CLOSE_DELAY);

  // Keep glow going until user interacts
  setTimeout(function () {
    if (!hasOpened) {
      toggle.classList.add('glow');
    }
  }, AUTO_OPEN_DELAY + AUTO_CLOSE_DELAY + 1000);

})();
