const storageKey = "hangang-picnic-run-guestbook";

const form = document.getElementById("guestbook-form");
const list = document.getElementById("guestbook-list");
const emptyState = document.getElementById("guestbook-empty");
const count = document.getElementById("guestbook-count");
const clearButton = document.getElementById("clear-guestbook");

function readEntries() {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeEntries(entries) {
  localStorage.setItem(storageKey, JSON.stringify(entries));
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function renderEntries() {
  const entries = readEntries();

  list.querySelectorAll(".guestbook-entry").forEach((node) => node.remove());

  if (entries.length === 0) {
    emptyState.hidden = false;
    count.textContent = "아직 남겨진 메시지가 없습니다.";
    return;
  }

  emptyState.hidden = true;
  count.textContent = `${entries.length}명의 러너가 참가 의사를 남겼습니다.`;

  entries
    .slice()
    .reverse()
    .forEach((entry) => {
      const card = document.createElement("article");
      card.className = "guestbook-entry";
      card.innerHTML = `
        <div class="guestbook-meta">
          <strong>${escapeHtml(entry.name)}</strong>
          <span>${escapeHtml(entry.pace)}</span>
        </div>
        <p>${escapeHtml(entry.message)}</p>
        <time>${formatDate(entry.createdAt)}</time>
      `;
      list.appendChild(card);
    });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const entry = {
    name: String(formData.get("name") || "").trim(),
    pace: String(formData.get("pace") || "").trim(),
    message: String(formData.get("message") || "").trim(),
    createdAt: new Date().toISOString()
  };

  if (!entry.name || !entry.pace || !entry.message) {
    return;
  }

  const entries = readEntries();
  entries.push(entry);
  writeEntries(entries);
  form.reset();
  renderEntries();
});

clearButton.addEventListener("click", () => {
  localStorage.removeItem(storageKey);
  renderEntries();
});

renderEntries();
