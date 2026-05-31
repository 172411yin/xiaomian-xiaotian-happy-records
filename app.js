const PASSWORD = "0612";
const STORAGE_PREFIX = "xmxt_happy_records_";

const sections = {
  travel: {
    title: "旅游记录",
    eyebrow: "Travel Record",
    empty: "还没有旅游记录，下一次出发就从这里开始写。"
  },
  daily: {
    title: "日常记录",
    eyebrow: "Daily Record",
    empty: "还没有日常记录，今天的小幸福可以先放在这里。"
  }
};

const lockScreen = document.querySelector("#lockScreen");
const welcomeScreen = document.querySelector("#welcomeScreen");
const heartField = document.querySelector(".heart-field");
const homeScreen = document.querySelector("#homeScreen");
const detailScreen = document.querySelector("#detailScreen");
const unlockForm = document.querySelector("#unlockForm");
const secretInput = document.querySelector("#secretInput");
const lockHint = document.querySelector("#lockHint");
const lockAgain = document.querySelector("#lockAgain");
const backHome = document.querySelector("#backHome");
const detailTitle = document.querySelector("#detailTitle");
const detailEyebrow = document.querySelector("#detailEyebrow");
const recordForm = document.querySelector("#recordForm");
const recordText = document.querySelector("#recordText");
const photoInput = document.querySelector("#photoInput");
const photoStatus = document.querySelector("#photoStatus");
const previewStrip = document.querySelector("#previewStrip");
const recordList = document.querySelector("#recordList");
const totalCount = document.querySelector("#totalCount");
const photoCount = document.querySelector("#photoCount");

let currentSection = "travel";
let selectedPhotos = [];

function storageKey(section) {
  return `${STORAGE_PREFIX}${section}`;
}

function readRecords(section) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(section))) || [];
  } catch {
    return [];
  }
}

function writeRecords(section, records) {
  localStorage.setItem(storageKey(section), JSON.stringify(records));
}

function setUnlocked(value) {
  sessionStorage.setItem("xmxt_unlocked", value ? "1" : "0");
}

function isUnlocked() {
  return sessionStorage.getItem("xmxt_unlocked") === "1";
}

function showOnly(screen) {
  [lockScreen, homeScreen, detailScreen].forEach((item) => item.classList.add("is-hidden"));
  screen.classList.remove("is-hidden");
}

function createHearts() {
  heartField.innerHTML = "";
  const colors = ["#ff5f8f", "#ff7a6d", "#ffadc5", "#f43f76", "#ffc1d2"];

  for (let index = 0; index < 72; index += 1) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.setProperty("--size", `${12 + Math.random() * 24}px`);
    heart.style.setProperty("--duration", `${3.2 + Math.random() * 2.4}s`);
    heart.style.setProperty("--drift", `${-90 + Math.random() * 180}px`);
    heart.style.setProperty("--color", colors[index % colors.length]);
    heart.style.animationDelay = `${Math.random() * 0.8}s`;
    heartField.appendChild(heart);
  }
}

function playWelcomeThenHome() {
  createHearts();
  welcomeScreen.classList.add("is-active");
  welcomeScreen.setAttribute("aria-hidden", "false");
  showOnly(homeScreen);
  updateSummary();

  window.setTimeout(() => {
    welcomeScreen.classList.remove("is-active");
    welcomeScreen.setAttribute("aria-hidden", "true");
    heartField.innerHTML = "";
  }, 2800);
}

function updateSummary() {
  const allRecords = Object.keys(sections).flatMap((section) => readRecords(section));
  totalCount.textContent = allRecords.length;
  photoCount.textContent = allRecords.reduce((count, record) => count + record.photos.length, 0);
}

function route() {
  if (!isUnlocked()) {
    showOnly(lockScreen);
    secretInput.focus();
    return;
  }

  const hashSection = window.location.hash.replace("#", "");
  if (sections[hashSection]) {
    openSection(hashSection);
  } else {
    showOnly(homeScreen);
    updateSummary();
  }
}

function openSection(section) {
  currentSection = section;
  detailTitle.textContent = sections[section].title;
  detailEyebrow.textContent = sections[section].eyebrow;
  selectedPhotos = [];
  recordForm.reset();
  renderPreview();
  renderRecords();
  showOnly(detailScreen);
}

function renderPreview() {
  previewStrip.innerHTML = "";
  photoStatus.textContent = selectedPhotos.length ? `已选择 ${selectedPhotos.length} 张图片` : "未选择图片";

  selectedPhotos.forEach((photo) => {
    const image = document.createElement("img");
    image.src = photo;
    image.alt = "待保存图片预览";
    previewStrip.appendChild(image);
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function renderRecords() {
  const records = readRecords(currentSection);
  recordList.innerHTML = "";

  if (!records.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = sections[currentSection].empty;
    recordList.appendChild(empty);
    return;
  }

  records.forEach((record) => {
    const item = document.createElement("article");
    item.className = "record-item";

    const meta = document.createElement("div");
    meta.className = "record-meta";

    const time = document.createElement("span");
    time.textContent = formatDate(record.createdAt);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "删除";
    deleteButton.addEventListener("click", () => deleteRecord(record.id));

    meta.append(time, deleteButton);
    item.appendChild(meta);

    if (record.text) {
      const text = document.createElement("p");
      text.className = "record-text";
      text.textContent = record.text;
      item.appendChild(text);
    }

    if (record.photos.length) {
      const gallery = document.createElement("div");
      gallery.className = "flow-gallery";

      record.photos.forEach((photo, index) => {
        const image = document.createElement("img");
        image.src = photo;
        image.alt = `${sections[currentSection].title}图片 ${index + 1}`;
        gallery.appendChild(image);
      });

      item.appendChild(gallery);
    }

    recordList.appendChild(item);
  });
}

function deleteRecord(id) {
  const records = readRecords(currentSection).filter((record) => record.id !== id);
  writeRecords(currentSection, records);
  renderRecords();
  updateSummary();
}

unlockForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (secretInput.value === PASSWORD) {
    lockHint.textContent = "";
    secretInput.value = "";
    setUnlocked(true);
    playWelcomeThenHome();
    window.location.hash = "";
    return;
  }

  lockHint.textContent = "密匙不对，再试一次。";
  secretInput.select();
});

lockAgain.addEventListener("click", () => {
  setUnlocked(false);
  window.location.hash = "";
  showOnly(lockScreen);
  secretInput.focus();
});

backHome.addEventListener("click", () => {
  window.location.hash = "";
  showOnly(homeScreen);
  updateSummary();
});

photoInput.addEventListener("change", async () => {
  const files = Array.from(photoInput.files || []);
  selectedPhotos = await Promise.all(files.map(fileToDataUrl));
  renderPreview();
});

recordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = recordText.value.trim();

  if (!text && !selectedPhotos.length) {
    recordText.focus();
    return;
  }

  const records = readRecords(currentSection);
  records.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    text,
    photos: selectedPhotos,
    createdAt: new Date().toISOString()
  });

  writeRecords(currentSection, records);
  selectedPhotos = [];
  recordForm.reset();
  renderPreview();
  renderRecords();
  updateSummary();
});

window.addEventListener("hashchange", route);

if (isUnlocked()) {
  route();
} else {
  showOnly(lockScreen);
  secretInput.focus();
}
