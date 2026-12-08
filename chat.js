// Floating chat widget. Talks to /api/chat (see api/chat.js).
(() => {
  const GREETING =
    "Hi! Ask me about Nishita's projects, education, skills, or how to get in touch.";
  const FALLBACK =
    "I couldn't reach the assistant. You can email Nishita at nishik2811@gmail.com.";

  const history = [];
  let busy = false;

  const root = document.createElement("div");
  root.className = "chat";
  root.innerHTML = `
    <section class="chat-panel" id="chatPanel" role="dialog" aria-label="Chat about Nishita" tabindex="-1" hidden>
      <header class="chat-panel__head">
        <span>Ask about Nishita</span>
        <button type="button" class="chat-panel__close" aria-label="Close chat">&times;</button>
      </header>
      <div class="chat-log" role="log" aria-live="polite"></div>
      <form class="chat-form">
        <input type="text" enterkeyhint="send" maxlength="500" placeholder="Ask a question…" aria-label="Your message" autocomplete="off" />
        <button type="submit" aria-label="Send">&rarr;</button>
      </form>
    </section>
    <button type="button" class="chat-fab" aria-label="Open chat" aria-expanded="false" aria-controls="chatPanel">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>
      </svg>
    </button>`;
  document.body.appendChild(root);

  const panel = root.querySelector(".chat-panel");
  const fab = root.querySelector(".chat-fab");
  const log = root.querySelector(".chat-log");
  const form = root.querySelector(".chat-form");
  const input = form.querySelector("input");
  const sendBtn = form.querySelector("button");

  const esc = (s) =>
    s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Escape first, then turn links into anchors in ONE pass (so nothing is
  // linked twice): markdown links to http(s)/mailto/the resume, bare URLs,
  // bare email addresses, and phone numbers written with a country code
  // (+91 …, tap-to-call). Trailing punctuation stays outside the link.
  const LINKS =
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|resume\.pdf)\)|(https?:\/\/[^\s<]+?)(?=[.,;:!?)]*(?:\s|<|$|&quot;|&#39;))|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|(\+\d{1,3}(?:[ -]?\d){8,12})/g;
  const a = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const renderBot = (s) =>
    esc(s.trim().replace(/\n{3,}/g, "\n\n"))
      .replace(/^[ \t]*[-*] /gm, "• ")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(LINKS, (m, label, href, url, email, phone) =>
        href ? a(href, label)
        : url ? a(url, url)
        : email ? a(`mailto:${email}`, email)
        : `<a href="tel:${phone.replace(/[ -]/g, "")}">${phone}</a>`
      );

  function addMsg(role, text) {
    const el = document.createElement("div");
    el.className = `chat-msg chat-msg--${role}`;
    if (role === "bot") el.innerHTML = renderBot(text);
    else el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  const phoneLayout = window.matchMedia("(max-width: 600px), (pointer: coarse) and (max-height: 520px)");
  const viewport = window.visualViewport;

  function atEnd() {
    return log.scrollHeight - log.clientHeight - log.scrollTop < 12;
  }

  function fitKeyboard() {
    if (panel.hidden || !phoneLayout.matches || !viewport) return;
    const wasAtEnd = atEnd();
    root.style.setProperty("--chat-visible-height", `${viewport.height}px`);
    const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    root.style.setProperty("--chat-covered", `${covered}px`);
    if (wasAtEnd) log.scrollTop = log.scrollHeight;
  }

  viewport?.addEventListener("resize", fitKeyboard);
  viewport?.addEventListener("scroll", fitKeyboard);
  phoneLayout.addEventListener("change", fitKeyboard);

  function setOpen(open) {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    fab.setAttribute("aria-label", open ? "Close chat" : "Open chat");
    root.classList.toggle("is-open", open);
    if (open) fitKeyboard();
    const target = open ? (phoneLayout.matches ? panel : input) : fab;
    target.focus({ preventScroll: true });
  }

  fab.addEventListener("click", () => setOpen(panel.hidden));
  root.querySelector(".chat-panel__close").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) setOpen(false);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = "";
    busy = true;
    sendBtn.disabled = true;
    if (!phoneLayout.matches) input.focus({ preventScroll: true });

    addMsg("user", text);
    history.push({ role: "user", content: text });
    const typing = addMsg("bot", "…");
    typing.classList.add("chat-msg--typing");

    let reply = FALLBACK;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 65000);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-6) }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (data.reply) reply = data.reply;
      if (res.ok) history.push({ role: "assistant", content: reply });
      else history.pop();
    } catch {
      history.pop();
    } finally {
      clearTimeout(timer);
    }

    const wasAtEnd = atEnd();
    typing.classList.remove("chat-msg--typing");
    typing.innerHTML = renderBot(reply);
    if (wasAtEnd && !panel.hidden) {
      // For long answers, keep the first line in view.
      const offset = typing.getBoundingClientRect().top - log.getBoundingClientRect().top;
      log.scrollTop += Math.max(0, offset - 8);
    }
    busy = false;
    sendBtn.disabled = false;
  });

  addMsg("bot", GREETING);
})();
