// API Configuration - CHANGE THIS IF YOUR BACKEND IS ON A DIFFERENT PORT
const API_BASE_URL = 'http://127.0.0.1:8000';

const translations = {
  en: {
    title: "NLP Summarizer + NER",
    subtitle: "Summarize text & audio with Named Entity Recognition",
    uploadTitle: "Upload File / Audio",
    uploadHint: "Click or drag file here",
    tabText: "Text Input",
    tabFile: "File / Audio",
    textPlaceholder: "Type or paste your text here...",
    short: "Short Summary",
    medium: "Medium Summary",
    long: "Long Summary",
    generate: "Generate",
    clear: "Clear All",
    processing: "Processing...",
    history: "Recent History",
    restore: "Restore",
    copy: "Copy",
    copied: "Copied!",
    copyAll: "Copy All Data",
    resultTitle: "Summary Result",
    before: "Before",
    after: "After",
    entities: "Named Entities",
    download: "Download Summary",
    alertUpload: "Please upload a file first!",
    error: "Error processing request",
    noText: "Please enter some text!",
    apiError: "Failed to connect to API. Make sure the backend is running on port 8000."
  },
  id: {
    title: "NLP Summarizer + NER",
    subtitle: "Ringkas teks & audio dengan Named Entity Recognition",
    uploadTitle: "Upload File / Audio",
    uploadHint: "Klik atau drag file ke sini",
    tabText: "Input Teks",
    tabFile: "File / Audio",
    textPlaceholder: "Ketik atau tempel teks di sini...",
    short: "Ringkasan Pendek",
    medium: "Ringkasan Sedang",
    long: "Ringkasan Panjang",
    generate: "Generate",
    clear: "Hapus Semua",
    processing: "Sedang memproses...",
    history: "Riwayat Terakhir",
    restore: "Buka Lagi",
    copy: "Salin",
    copied: "Tersalin!",
    copyAll: "Salin Semua",
    resultTitle: "Hasil Ringkasan",
    before: "Sebelum",
    after: "Sesudah",
    entities: "Named Entities",
    download: "Download Ringkasan",
    alertUpload: "Upload file atau audio dulu!",
    error: "Terjadi kesalahan",
    noText: "Mohon isi teks terlebih dahulu!",
    apiError: "Gagal terhubung ke API. Pastikan backend berjalan di port 8000."
  },
  jp: {
    title: "NLP要約 + NER",
    subtitle: "テキストと音声を要約し、固有表現を抽出",
    uploadTitle: "ファイル / 音声をアップロード",
    uploadHint: "クリックまたはドラッグしてください",
    tabText: "テキスト入力",
    tabFile: "ファイル / 音声",
    textPlaceholder: "ここにテキストを入力...",
    short: "短い要約",
    medium: "中程度の要約",
    long: "長い要約",
    generate: "生成",
    clear: "すべてクリア",
    processing: "処理中...",
    history: "最近の履歴",
    restore: "復元",
    copy: "コピー",
    copied: "コピー完了!",
    copyAll: "すべてコピー",
    resultTitle: "要約結果",
    before: "元のテキスト",
    after: "要約後",
    entities: "固有表現",
    download: "要約をダウンロード",
    alertUpload: "先にファイルをアップロードしてください",
    error: "エラーが発生しました",
    noText: "テキストを入力してください!",
    apiError: "APIへの接続に失敗しました。"
  },
  cn: {
    title: "NLP 摘要 + NER",
    subtitle: "文本和音频摘要与命名实体识别",
    uploadTitle: "上传文件 / 音频",
    uploadHint: "点击或拖拽文件到这里",
    tabText: "输入文本",
    tabFile: "文件 / 音频",
    textPlaceholder: "在此输入或粘贴文本...",
    short: "简短摘要",
    medium: "中等摘要",
    long: "详细摘要",
    generate: "生成",
    clear: "全部清除",
    processing: "正在处理...",
    history: "最近历史",
    restore: "恢复",
    copy: "复制",
    copied: "已复制!",
    copyAll: "全部复制",
    resultTitle: "摘要结果",
    before: "原文",
    after: "摘要后",
    entities: "命名实体",
    download: "下载摘要",
    alertUpload: "请先上传文件!",
    error: "发生错误",
    noText: "请输入文本!",
    apiError: "无法连接到API。"
  }
};

// Language management
document.querySelectorAll(".lang-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const lang = btn.dataset.lang;
    localStorage.setItem("language", lang);
    applyLanguage(lang);
    document.querySelectorAll(".lang-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

function applyLanguage(lang) {
  const t = translations[lang];
  document.querySelector("header h1").innerText = t.title;
  document.querySelector("header p").innerText = t.subtitle;
  document.querySelector(".card h2").innerText = t.uploadTitle;
  
  const fileInput = document.getElementById("fileInput");
  if (!fileInput.files || fileInput.files.length === 0) {
    document.getElementById("uploadText").innerText = "📄🎧 " + t.uploadHint;
  }

  document.getElementById("tabTextBtn").innerText = "📝 " + t.tabText;
  document.getElementById("tabFileBtn").innerText = "📁 " + t.tabFile;
  document.getElementById("textInputArea").placeholder = t.textPlaceholder;

  const options = document.getElementById("summaryLevel").options;
  options[0].text = t.short;
  options[1].text = t.medium;
  options[2].text = t.long;

  document.getElementById("generateBtn").innerText = t.generate;
  document.getElementById("clearBtn").innerText = "🗑 " + t.clear;
  document.getElementById("loadingText").innerText = "⏳ " + t.processing;

  document.querySelector("#resultSection h2").innerText = t.resultTitle;
  document.querySelector("#historySection h2").innerText = t.history;
  document.querySelector("#entitySection h2").innerText = t.entities;
  document.querySelector("#downloadSection h2").innerText = t.download;

  if (document.getElementById("btnCopySummary")) {
    document.getElementById("btnCopySummary").innerHTML = "📋 " + t.copy;
    document.getElementById("btnCopyEntities").innerHTML = "📋 " + t.copy;
    document.getElementById("btnCopyAll").innerHTML = "📋 " + t.copyAll;
  }

  renderHistory();
}

let summaryText = "";
let originalText = "";
let currentEntities = [];
let currentTopic = "";

// Tab management
let activeMode = "text";

function switchTab(mode) {
  activeMode = mode;
  const tabText = document.getElementById("tabTextBtn");
  const tabFile = document.getElementById("tabFileBtn");
  const inputText = document.getElementById("inputTextMessage");
  const inputFile = document.getElementById("inputFileMessage");

  if (mode === "text") {
    tabText.classList.add("active");
    tabFile.classList.remove("active");
    inputText.classList.remove("hidden");
    inputFile.classList.add("hidden");
  } else {
    tabFile.classList.add("active");
    tabText.classList.remove("active");
    inputFile.classList.remove("hidden");
    inputText.classList.add("hidden");
  }
}

// Main generate function with API integration
async function generate() {
  const loading = document.getElementById("loadingText");
  const lang = localStorage.getItem("language") || "en";
  const t = translations[lang];
  const level = document.getElementById("summaryLevel").value;

  console.log("🚀 Starting generate function...");
  console.log("Mode:", activeMode);
  console.log("Level:", level);
  console.log("API URL:", API_BASE_URL);

  try {
    loading.classList.remove("hidden");

    let response;
    let endpoint;
    
    if (activeMode === "text") {
      // Text input mode
      const inputData = document.getElementById("textInputArea").value.trim();
      console.log("📝 Text mode - Input length:", inputData.length);
      
      if (!inputData) {
        alert(t.noText);
        loading.classList.add("hidden");
        return;
      }

      const formData = new FormData();
      formData.append('text', inputData);
      formData.append('level', level);
      
      endpoint = `${API_BASE_URL}/api/analyze`;
      console.log("📡 Calling endpoint:", endpoint);

      response = await fetch(endpoint, {
        method: 'POST',
        body: formData
      });

    } else {
      // File/Audio mode
      const file = document.getElementById("fileInput").files[0];
      console.log("📁 File mode - File:", file);
      
      if (!file) {
        alert(t.alertUpload);
        loading.classList.add("hidden");
        return;
      }

      const formData = new FormData();
      formData.append('level', level);

      // Determine if it's audio or document file
      const isAudio = file.type.startsWith("audio/");
      console.log("🎵 Is audio?", isAudio, "Type:", file.type);
      
      if (isAudio) {
        formData.append('audio', file);
        endpoint = `${API_BASE_URL}/api/speech-to-text`;
      } else {
        formData.append('file', file);
        endpoint = `${API_BASE_URL}/api/upload`;
      }
      
      console.log("📡 Calling endpoint:", endpoint);
      
      response = await fetch(endpoint, {
        method: 'POST',
        body: formData
      });
    }

    console.log("📥 Response status:", response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Error response:", errorText);
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log("✅ Response data:", data);
    console.log("🔍 Raw entities from backend:", data.entities);
    console.log("🔍 Entities type:", typeof data.entities);
    console.log("🔍 Entities keys:", data.entities ? Object.keys(data.entities) : 'null');
    
    if (data.status === 'success') {
      // Store results
      originalText = data.original_text || data.transcribed_text;
      summaryText = data.summary;
      
      // FIXED: Handle entities properly regardless of format
      if (data.entities) {
        if (typeof data.entities === 'object' && !Array.isArray(data.entities)) {
          // If it's already an object with entity types as keys
          currentEntities = data.entities;
        } else if (Array.isArray(data.entities)) {
          // If it's an array, convert to object format
          currentEntities = { "ENTITY": data.entities };
        } else {
          currentEntities = {};
        }
      } else {
        currentEntities = {};
      }
      
      currentTopic = data.topic || "general";

      console.log("📊 Results:");
      console.log("  - Original length:", originalText.length);
      console.log("  - Summary length:", summaryText.length);
      console.log("  - Topic:", currentTopic);
      console.log("  - Processed Entities:", currentEntities);
      console.log("  - Entity count:", Object.keys(currentEntities).length);

      // Display original text
      document.getElementById("beforeText").innerText = originalText;

      // Display summary with entity highlighting
      let highlightedSummary = summaryText;
      
      // Highlight entities in the summary
      if (currentEntities && typeof currentEntities === 'object') {
        Object.entries(currentEntities).forEach(([entityType, entityList]) => {
          console.log(`  - Processing entity type: ${entityType}`, entityList);
          if (Array.isArray(entityList) && entityList.length > 0) {
            entityList.forEach(entity => {
              const regex = new RegExp(`\\b${entity.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
              highlightedSummary = highlightedSummary.replace(regex, `<mark>${entity}</mark>`);
            });
          }
        });
      }
      
      document.getElementById("afterText").innerHTML = highlightedSummary;

      // Display entities
      displayEntities(currentEntities);

      // Show result sections
      document.getElementById("resultSection").classList.remove("hidden");
      document.getElementById("entitySection").classList.remove("hidden");
      document.getElementById("downloadSection").classList.remove("hidden");

      // Save to history
      saveHistory(activeMode, originalText, summaryText, currentEntities, currentTopic);

      console.log("✅ Display complete!");

    } else {
      throw new Error(data.detail || t.error);
    }

  } catch (error) {
    console.error('❌ API Error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack
    });
    
    alert(`${t.apiError}\n\nError: ${error.message}\n\nCheck the browser console (F12) for more details.`);
  } finally {
    loading.classList.add("hidden");
  }
}

// Display entities as pills
function displayEntities(entities) {
  const entityList = document.getElementById("entityList");
  entityList.innerHTML = "";

  console.log("🏷️ Displaying entities:", entities);
  console.log("🏷️ Entity type:", typeof entities);
  console.log("🏷️ Is object?", typeof entities === 'object');
  console.log("🏷️ Keys:", entities ? Object.keys(entities) : 'null');

  if (!entities || typeof entities !== 'object' || Object.keys(entities).length === 0) {
    entityList.innerHTML = '<li style="background: transparent; border: none; color: #94a3b8;">No entities found</li>';
    console.log("⚠️ No entities to display");
    return;
  }

  let entityCount = 0;
  Object.entries(entities).forEach(([type, items]) => {
    console.log(`  - Type: ${type}, Items:`, items, `IsArray: ${Array.isArray(items)}`);
    if (Array.isArray(items) && items.length > 0) {
      items.forEach(item => {
        const li = document.createElement("li");
        li.textContent = `${item} (${type.toUpperCase()})`;
        entityList.appendChild(li);
        entityCount++;
        console.log(`    ✓ Added entity: ${item} (${type})`);
      });
    }
  });
  
  console.log(`✅ Total entities displayed: ${entityCount}`);
}

// History functions
function saveHistory(mode, original, summary, entities, topic) {
  let history = JSON.parse(localStorage.getItem("summaryHistory")) || [];

  const newItem = {
    id: Date.now(),
    mode: mode,
    original: original,
    summary: summary,
    entities: entities,
    topic: topic,
    date: new Date().toLocaleString(),
    lang: localStorage.getItem("language") || "en"
  };

  history.unshift(newItem);
  if (history.length > 3) {
    history = history.slice(0, 3);
  }

  localStorage.setItem("summaryHistory", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem("summaryHistory")) || [];
  const list = document.getElementById("historyList");
  const lang = localStorage.getItem("language") || "en";
  const t = translations[lang];

  list.innerHTML = "";

  if (history.length === 0) {
    document.getElementById("historySection").classList.add("hidden");
    return;
  }

  document.getElementById("historySection").classList.remove("hidden");

  history.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="history-info">
        <span class="history-time">${item.date}</span>
        <span class="history-preview">${item.summary.substring(0, 40)}...</span>
      </div>
      <button class="restore-btn" onclick="restoreHistory(${index})">
        ↺ ${t.restore}
      </button>
    `;
    list.appendChild(li);
  });
}

function restoreHistory(index) {
  const history = JSON.parse(localStorage.getItem("summaryHistory")) || [];
  const item = history[index];

  if (!item) return;

  activeMode = item.mode;
  switchTab(activeMode);

  if (activeMode === "text") {
    document.getElementById("textInputArea").value = item.original;
  }

  originalText = item.original;
  summaryText = item.summary;
  currentEntities = item.entities || {};
  currentTopic = item.topic || "general";

  document.getElementById("beforeText").innerText = originalText;
  
  // Highlight entities in restored summary
  let highlightedSummary = summaryText;
  if (currentEntities && typeof currentEntities === 'object') {
    Object.entries(currentEntities).forEach(([entityType, entityList]) => {
      if (Array.isArray(entityList)) {
        entityList.forEach(entity => {
          const regex = new RegExp(`\\b${entity.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
          highlightedSummary = highlightedSummary.replace(regex, `<mark>${entity}</mark>`);
        });
      }
    });
  }
  
  document.getElementById("afterText").innerHTML = highlightedSummary;
  displayEntities(currentEntities);

  document.getElementById("resultSection").classList.remove("hidden");
  document.getElementById("entitySection").classList.remove("hidden");
  document.getElementById("downloadSection").classList.remove("hidden");
}

function clearAll() {
  document.getElementById("textInputArea").value = "";
  document.getElementById("fileInput").value = "";
  
  const lang = localStorage.getItem("language") || "en";
  document.getElementById("uploadText").innerText = "📄🎧 " + translations[lang].uploadHint;
  document.querySelector(".upload-box").classList.remove("active");

  document.getElementById("beforeText").innerText = "";
  document.getElementById("afterText").innerHTML = "";
  document.getElementById("entityList").innerHTML = "";

  document.getElementById("resultSection").classList.add("hidden");
  document.getElementById("entitySection").classList.add("hidden");
  document.getElementById("downloadSection").classList.add("hidden");
}

// Copy functions
function copyToClipboard(text, btnId) {
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById(btnId);
    const lang = localStorage.getItem("language") || "en";
    const originalText = btn.innerHTML;

    btn.innerHTML = "✅ " + translations[lang].copied;
    btn.classList.add("copied");

    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.classList.remove("copied");
    }, 2000);
  });
}

function copySummary() {
  copyToClipboard(summaryText, "btnCopySummary");
}

function copyEntities() {
  const items = [];
  if (currentEntities && typeof currentEntities === 'object') {
    Object.entries(currentEntities).forEach(([type, entityList]) => {
      if (Array.isArray(entityList)) {
        entityList.forEach(entity => items.push(`${entity} (${type})`));
      }
    });
  }
  copyToClipboard(items.join(", "), "btnCopyEntities");
}

function copyAll() {
  let content = `Topic: ${currentTopic}\n\nOriginal Text:\n${originalText}\n\nSummary:\n${summaryText}\n\nEntities:\n`;
  
  if (currentEntities && typeof currentEntities === 'object') {
    Object.entries(currentEntities).forEach(([type, entityList]) => {
      if (Array.isArray(entityList)) {
        content += `\n${type.toUpperCase()}:\n`;
        entityList.forEach(entity => content += `- ${entity}\n`);
      }
    });
  }

  copyToClipboard(content, "btnCopyAll");
}

// Download functions
function downloadTXT() {
  const content = `Topic: ${currentTopic}\n\nOriginal Text:\n${originalText}\n\nSummary:\n${summaryText}\n\nEntities:\n${JSON.stringify(currentEntities, null, 2)}`;
  downloadBlob(new Blob([content], { type: "text/plain" }), "summary.txt");
}

function downloadDOC() {
  const content = `Topic: ${currentTopic}\n\nOriginal Text:\n${originalText}\n\nSummary:\n${summaryText}\n\nEntities:\n${JSON.stringify(currentEntities, null, 2)}`;
  downloadBlob(new Blob([content], { type: "application/msword" }), "summary.doc");
}

function downloadPDF() {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF();
  
  let yPos = 20;
  const lineHeight = 7;
  const pageHeight = pdf.internal.pageSize.height;
  const margin = 20;
  
  // Add topic
  pdf.setFontSize(14);
  pdf.text(`Topic: ${currentTopic}`, margin, yPos);
  yPos += lineHeight * 2;
  
  // Add original text
  pdf.setFontSize(12);
  pdf.text("Original Text:", margin, yPos);
  yPos += lineHeight;
  pdf.setFontSize(10);
  const originalLines = pdf.splitTextToSize(originalText, 170);
  originalLines.forEach(line => {
    if (yPos > pageHeight - margin) {
      pdf.addPage();
      yPos = margin;
    }
    pdf.text(line, margin, yPos);
    yPos += lineHeight;
  });
  
  yPos += lineHeight;
  
  // Add summary
  pdf.setFontSize(12);
  pdf.text("Summary:", margin, yPos);
  yPos += lineHeight;
  pdf.setFontSize(10);
  const summaryLines = pdf.splitTextToSize(summaryText, 170);
  summaryLines.forEach(line => {
    if (yPos > pageHeight - margin) {
      pdf.addPage();
      yPos = margin;
    }
    pdf.text(line, margin, yPos);
    yPos += lineHeight;
  });
  
  pdf.save("summary.pdf");
}

function downloadBlob(blob, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

// Theme toggle
function toggleTheme() {
  const body = document.body;
  const btn = document.getElementById("themeToggle");

  body.classList.toggle("dark");

  if (body.classList.contains("dark")) {
    btn.innerText = "☀️";
    localStorage.setItem("theme", "dark");
  } else {
    btn.innerText = "🌙";
    localStorage.setItem("theme", "light");
  }
}

// Initialize on page load
window.onload = () => {
  console.log("🎉 App initialized!");
  console.log("API Base URL:", API_BASE_URL);
  
  const theme = localStorage.getItem("theme");
  if (theme === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeToggle").innerText = "☀️";
  }
  
  const savedLang = localStorage.getItem("language") || "en";
  const langBtn = document.querySelector(`.lang-btn[data-lang="${savedLang}"]`);
  if (langBtn) {
    langBtn.classList.add("active");
  }
  applyLanguage(savedLang);
  renderHistory();
  
  // Test API connection
  fetch(`${API_BASE_URL}/`)
    .then(response => response.json())
    .then(data => {
      console.log("✅ Backend is running:", data.message);
    })
    .catch(error => {
      console.error("❌ Cannot connect to backend:", error);
      console.error("Make sure your backend is running on", API_BASE_URL);
    });
};

// Voice recognition
function startDictation() {
  const micBtn = document.getElementById("micBtn");
  const lang = localStorage.getItem("language") || "en";

  if (window.hasOwnProperty("webkitSpeechRecognition") || window.hasOwnProperty("SpeechRecognition")) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;

    switch (lang) {
      case "id":
        recognition.lang = "id-ID";
        break;
      case "jp":
        recognition.lang = "ja-JP";
        break;
      case "cn":
        recognition.lang = "zh-CN";
        break;
      default:
        recognition.lang = "en-US";
    }

    recognition.start();

    recognition.onstart = function () {
      micBtn.classList.add("listening");
    };

    recognition.onend = function () {
      micBtn.classList.remove("listening");
    };

    recognition.onresult = function (e) {
      const transcript = e.results[0][0].transcript;
      const textArea = document.getElementById("textInputArea");
      textArea.value += (textArea.value ? " " : "") + transcript;
      micBtn.classList.remove("listening");
    };

    recognition.onerror = function (e) {
      console.error(e.error);
      micBtn.classList.remove("listening");
      alert("Error: " + e.error);
    };

  } else {
    alert("Browser does not support Speech Recognition. Use Chrome/Edge.");
  }
}

// File input listener
document.getElementById("fileInput").addEventListener("change", function (e) {
  const file = e.target.files[0];
  const uploadText = document.getElementById("uploadText");
  const uploadBox = document.querySelector(".upload-box");

  if (file) {
    const isAudio = file.type.startsWith("audio/");
    const icon = isAudio ? "🎧" : "📄";
    uploadText.innerText = `${icon} ${file.name}`;
    uploadBox.classList.add("active");
  } else {
    const lang = localStorage.getItem("language") || "en";
    uploadText.innerText = "📄🎧 " + translations[lang].uploadHint;
    uploadBox.classList.remove("active");
  }
});