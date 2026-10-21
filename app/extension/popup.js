const API = "http://localhost:3100";

// Tab switching
document.querySelectorAll(".tab").forEach((t) => {
  t.addEventListener("click", () => {
    document.querySelectorAll(".tab,.panel").forEach((e) => e.classList.remove("active"));
    t.classList.add("active");
    document.getElementById(t.dataset.tab).classList.add("active");
  });
});

// AI Chat
document.getElementById("aiBtn").addEventListener("click", async () => {
  const input = document.getElementById("aiInput").value.trim();
  if (!input) return;
  const status = document.getElementById("aiStatus");
  const result = document.getElementById("aiResult");

  status.textContent = "思考中...";
  result.style.display = "none";

  try {
    const res = await fetch(`${API}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input }),
    });
    const data = await res.json();
    result.textContent = data.answer || "无响应";
    result.style.display = "block";
    status.textContent = "✅ 完成";
  } catch (e) {
    status.textContent = "❌ 连接失败 — 请确保 opc-app 在 localhost:3100 运行";
  }
});

// Clip current page
document.getElementById("clipBtn").addEventListener("click", async () => {
  const status = document.getElementById("clipStatus");
  const result = document.getElementById("clipResult");

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result: pageContent }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({
        title: document.title,
        url: window.location.href,
        text: document.body.innerText.slice(0, 5000),
      }),
    });

    status.textContent = `已剪辑: ${pageContent.title}`;
    result.textContent =
      `📄 ${pageContent.title}\n🔗 ${pageContent.url}\n\n${pageContent.text.slice(0, 500)}...`;
    result.style.display = "block";

    // Save to storage
    const clips = (await chrome.storage.local.get("clips")).clips || [];
    clips.unshift({ ...pageContent, time: new Date().toISOString() });
    await chrome.storage.local.set({ clips: clips.slice(0, 50) });
  } catch (e) {
    status.textContent = "❌ 请在普通网页上使用（非 chrome:// 页面）";
  }
});

// Quick notes
function renderNotes() {
  chrome.storage.local.get("notes", ({ notes = [] }) => {
    const list = document.getElementById("notesList");
    list.innerHTML = notes
      .slice(0, 10)
      .map(
        (n) =>
          `<div class="note-item">${n.text}<span>${new Date(n.time).toLocaleDateString()}</span></div>`
      )
      .join("");
  });
}

document.getElementById("noteBtn").addEventListener("click", async () => {
  const input = document.getElementById("noteInput").value.trim();
  if (!input) return;
  const notes = (await chrome.storage.local.get("notes")).notes || [];
  notes.unshift({ text: input, time: new Date().toISOString() });
  await chrome.storage.local.set({ notes: notes.slice(0, 100) });
  document.getElementById("noteInput").value = "";
  renderNotes();
});

renderNotes();
