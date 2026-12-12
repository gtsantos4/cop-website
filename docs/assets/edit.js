// CoP inline-edit client.
// Pages opt in by including this script + setting <body data-edit-page="filename.html">.
// Every element with [data-field="…"] becomes editable when "Edit mode" is on.
//
// To deploy a different worker URL, change SAVE_URL below and rebuild.

(function () {
  const SAVE_URL = "https://cop-edit-worker.gracetsantos.workers.dev/save";

  const page = document.body.dataset.editPage;
  if (!page) return; // page didn't opt in

  const bar = document.getElementById("edit-bar");
  const toggleBtn = document.getElementById("edit-toggle");
  const statusEl = document.getElementById("edit-status");
  const revertBtn = document.getElementById("edit-revert");
  if (!bar || !toggleBtn || !statusEl) return;

  const originals = new Map();
  const pending = new Map();
  let savingCount = 0;
  let errorCount = 0;

  document.querySelectorAll("[data-field]").forEach(el => {
    originals.set(el.dataset.field, el.innerHTML);
  });

  function setStatus(state, text) {
    statusEl.className = "edit-status " + state;
    statusEl.textContent = text;
  }
  function refresh() {
    if (!document.body.classList.contains("edit-mode")) {
      setStatus("", "viewing");
      revertBtn.style.display = "none";
      return;
    }
    if (errorCount > 0) { setStatus("err", "save failed"); return; }
    if (savingCount > 0) { setStatus("saving", "saving…"); return; }
    if (pending.size > 0) { setStatus("dirty", "unsaved"); revertBtn.style.display = "inline-block"; return; }
    setStatus("saved", "saved");
    revertBtn.style.display = "none";
  }

  // The worker checks this password on every save. It's asked for once per
  // browser tab and kept in sessionStorage until the tab closes.
  const PW_KEY = "cop-edit-password";
  function getPassword() {
    let pw = sessionStorage.getItem(PW_KEY);
    if (!pw) {
      pw = window.prompt("Edit password:");
      if (pw) sessionStorage.setItem(PW_KEY, pw);
    }
    return pw || "";
  }

  function enable() {
    if (!getPassword()) return;
    document.body.classList.add("edit-mode");
    toggleBtn.textContent = "Exit edit";
    document.querySelectorAll("[data-field]").forEach(el => {
      el.setAttribute("contenteditable", "plaintext-only");
      el.setAttribute("spellcheck", "true");
    });
    refresh();
  }

  function disable() {
    document.body.classList.remove("edit-mode");
    toggleBtn.textContent = "Edit mode";
    document.querySelectorAll("[data-field]").forEach(el => {
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
    });
    refresh();
  }

  toggleBtn.addEventListener("click", () => {
    document.body.classList.contains("edit-mode") ? disable() : enable();
  });

  document.querySelectorAll("[data-field]").forEach(el => {
    el.addEventListener("input", () => {
      pending.set(el.dataset.field, el.innerText);
      errorCount = 0;
      refresh();
    });
    el.addEventListener("blur", () => {
      if (pending.has(el.dataset.field)) {
        const f = el.dataset.field;
        const t = pending.get(f);
        pending.delete(f);
        save(f, t, el);
      }
    });
    el.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); el.blur(); }
      if (e.key === "Escape") {
        el.innerText = originals.get(el.dataset.field).replace(/<[^>]+>/g, "");
        pending.delete(el.dataset.field);
        el.blur();
      }
    });
  });

  function save(field, text, el) {
    savingCount++;
    refresh();
    fetch(SAVE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ field, text, page, password: sessionStorage.getItem(PW_KEY) || "" }),
    })
      .then(r => {
        if (r.status === 401) {
          // Wrong password: forget it so the next "Edit mode" click asks again.
          sessionStorage.removeItem(PW_KEY);
          pending.set(field, text);
          disable();
          window.alert("That edit password didn't work, so this change wasn't saved. Click Edit mode to try again.");
          throw new Error("wrong password");
        }
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(() => {
        originals.set(field, el.innerHTML);
        el.classList.remove("just-saved");
        // Force reflow so re-adding the class restarts the animation.
        void el.offsetWidth;
        el.classList.add("just-saved");
      })
      .catch(err => {
        errorCount++;
        console.error("save failed", err);
      })
      .finally(() => {
        savingCount--;
        refresh();
      });
  }

  revertBtn.addEventListener("click", () => {
    pending.forEach((_, f) => {
      const el = document.querySelector(`[data-field="${CSS.escape(f)}"]`);
      if (el) el.innerHTML = originals.get(f);
    });
    pending.clear();
    errorCount = 0;
    refresh();
  });

  window.addEventListener("beforeunload", e => {
    if (pending.size > 0 || savingCount > 0) { e.preventDefault(); e.returnValue = ""; }
  });
})();
