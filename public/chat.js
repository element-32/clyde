// Live chat with Clyde. The Worker at /api/chat runs a small model in character.
// SCRIPT doubles as suggested prompts and as fallback answers if the kitchen is closed.
const SCRIPT = [
  {
    q: "Can you summarize this 40-page PDF?",
    a: "Sure, cher. Short version: it's long. Long version, pull up a chair and I'll put some coffee on."
  },
  {
    q: "Write me a Python function.",
    a: "I'll write it, but I'm adding a little cayenne. You'll thank me later.\n\ndef gumbo(roux, trinity, love):\n    return roux + trinity + love * 3"
  },
  {
    q: "What's the weather?",
    a: "Hot. Wet. Next question."
  },
  {
    q: "Are you better than other AIs?",
    a: "Mais, I don't like to brag. But have the other ones ever asked if you've eaten? I didn't think so."
  },
  {
    q: "How big was the fish?",
    a: "Now see, that's the one question where my honesty settings get a little loose. It was THIS big. No, bigger."
  },
  {
    q: "Can you keep a secret?",
    a: "Cher, what happens at the camp stays at the camp. Except Tante Rose will find out anyway. She always does."
  },
  {
    q: "Help me plan a party.",
    a: "Step 1: boil. Step 2: call everybody. Step 3: call everybody they know. Step 4: we're gonna need a bigger pot."
  }
];

const log = document.getElementById("chat-log");
const prompts = document.getElementById("chat-prompts");
const roux = document.getElementById("roux");
const fill = document.getElementById("roux-fill");
const form = document.getElementById("chat-form");
const input = document.getElementById("chat-input");
const sendBtn = document.getElementById("chat-send");

const history = []; // { role: "user" | "assistant", content }
const FALLBACK = "Mais, my pot's boiling over right now, cher. I'm coming down your street, try me again in a minute.";

// Roux goes from blonde to chocolate while Clyde "thinks".
const ROUX_COLORS = ["#e8c98a", "#d4a55c", "#b77a35", "#8a4f1f", "#5b3113"];

function addMessage(who, text) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  const name = document.createElement("b");
  name.textContent = who === "you" ? "You:" : "Clyde:";
  div.appendChild(name);
  div.appendChild(document.createTextNode(" "));
  const body = document.createElement("span");
  body.style.whiteSpace = "pre-wrap";
  div.appendChild(body);
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
  return body;
}

function setBusy(busy) {
  prompts.querySelectorAll("button").forEach(b => (b.disabled = busy));
  input.disabled = busy;
  sendBtn.disabled = busy;
}

// Stir until the work is done (at least minMs), creeping toward dark chocolate.
function stirRoux(work, minMs) {
  roux.hidden = false;
  const start = performance.now();
  let done = false;
  const finished = Promise.all([work, new Promise(r => setTimeout(r, minMs))]).finally(() => (done = true));
  function tick(now) {
    const t = (now - start) / 1000;
    const p = done ? 1 : 1 - Math.exp(-t / 2.5) * 0.98;
    fill.style.width = (p * 100) + "%";
    fill.style.backgroundColor = ROUX_COLORS[Math.min(ROUX_COLORS.length - 1, Math.floor(p * ROUX_COLORS.length))];
    if (!done) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return finished.then(([value]) => {
    roux.hidden = true;
    fill.style.width = "0";
    return value;
  });
}

function typeOut(el, text) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { el.textContent = text; return Promise.resolve(); }
  return new Promise(resolve => {
    let i = 0;
    const timer = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      log.scrollTop = log.scrollHeight;
      if (i >= text.length) { clearInterval(timer); resolve(); }
    }, 22);
  });
}

async function askClyde(question, cannedAnswer) {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: history })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.reply) return data.reply;
    if (res.status === 429 && data.error) return data.error;
  } catch (e) {
    // Network trouble or the site is opened as a plain file: fall through.
  }
  return cannedAnswer || FALLBACK;
}

async function ask(question, cannedAnswer) {
  question = question.trim().slice(0, 400);
  if (!question) return;
  setBusy(true);
  addMessage("you", "").textContent = question;
  history.push({ role: "user", content: question });
  const reply = await stirRoux(askClyde(question, cannedAnswer), 900);
  history.push({ role: "assistant", content: reply });
  if (history.length > 12) history.splice(0, history.length - 12);
  await typeOut(addMessage("clyde", ""), reply);
  setBusy(false);
  input.focus();
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const q = input.value;
  input.value = "";
  ask(q);
});

SCRIPT.forEach(item => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = item.q;
  btn.addEventListener("click", () => ask(item.q, item.a));
  prompts.appendChild(btn);
});
