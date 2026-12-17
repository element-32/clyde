// Scripted chat demo. No real AI here, just Clyde's greatest hits.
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

function setButtons(disabled) {
  prompts.querySelectorAll("button").forEach(b => (b.disabled = disabled));
}

function stirRoux(ms) {
  return new Promise(resolve => {
    roux.hidden = false;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / ms, 1);
      fill.style.width = (p * 100) + "%";
      fill.style.backgroundColor = ROUX_COLORS[Math.min(ROUX_COLORS.length - 1, Math.floor(p * ROUX_COLORS.length))];
      if (p < 1) requestAnimationFrame(tick);
      else { roux.hidden = true; fill.style.width = "0"; resolve(); }
    }
    requestAnimationFrame(tick);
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

async function ask(item) {
  setButtons(true);
  addMessage("you", "").textContent = item.q;
  await stirRoux(1200 + Math.random() * 900);
  await typeOut(addMessage("clyde", ""), item.a);
  setButtons(false);
}

SCRIPT.forEach(item => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = item.q;
  btn.addEventListener("click", () => ask(item));
  prompts.appendChild(btn);
});
