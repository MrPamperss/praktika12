import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBPRnDBP0bUB0cRCZdKzvoO_VBzFfVxxeg",
  authDomain: "comic-reader-2351e.firebaseapp.com",
  projectId: "comic-reader-2351e",
  storageBucket: "comic-reader-2351e.firebasestorage.app",
  messagingSenderId: "108830219636",
  appId: "1:108830219636:web:c298b66ab7991d5606e021"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const comicsDiv = document.getElementById("comics");
const loader = document.getElementById("loader");
const pageImage = document.getElementById("pageImage");

let pages = [];
let currentPage = 0;

let allChapters = [];
let currentComicId = null;


/* =========================
   ГЛАВНАЯ СТРАНИЦА
========================= */

if (comicsDiv) loadComics();

async function loadComics() {
  try {

    comicsDiv.innerHTML = "";

    // 🔥 СОРТИРОВКА ПО number
    const q = query(
      collection(db, "comics"),
      orderBy("number", "asc")
    );

    const snapshot = await getDocs(q);

    if (loader) loader.style.display = "none";

    const fragment = document.createDocumentFragment();

    snapshot.forEach(docItem => {

      const data = docItem.data();

      const card = document.createElement("div");
      card.className = "comic-card";

      card.innerHTML = `
        <img src="${data.cover}" loading="lazy">
        <div class="comic-info">
          <h3>${data.title}</h3>
          <button>Читать</button>
        </div>
      `;

      card.querySelector("button")
        .addEventListener("click", () => openComic(docItem.id));

      fragment.appendChild(card);
    });

    comicsDiv.appendChild(fragment);

  } catch (err) {
    console.error("Ошибка загрузки:", err);
    if (loader) loader.innerText = "Ошибка загрузки";
  }
}

function openComic(id) {
  window.location.href = "reader.html?id=" + id;
}

/* =========================
   ЧИТАЛКА
========================= */

if (pageImage) loadReader();

async function loadReader() {
  try {

    const params = new URLSearchParams(window.location.search);
    const comicId = params.get("id");
    if (!comicId) return;

    const comicDoc = await getDoc(doc(db, "comics", comicId));
    if (!comicDoc.exists()) return;

    const titleElement = document.getElementById("comicTitle");
    if (titleElement) {
      titleElement.innerText = comicDoc.data().title;
    }

    const q = query(
      collection(db, "comics", comicId, "pages"),
      orderBy("order", "asc")
    );

    const snapshot = await getDocs(q);

    pages = snapshot.docs.map(doc => doc.data().image);

    if (pages.length === 0) return;

    currentPage = 0;
    showPage();

  } catch (err) {
    console.error("Ошибка загрузки страниц:", err);
  }
}

function showPage() {
  pageImage.src = pages[currentPage];
  updateIndicator();
  preloadNext();
}

function preloadNext() {
  if (currentPage + 1 < pages.length) {
    const img = new Image();
    img.src = pages[currentPage + 1];
  }
}

function updateIndicator() {
  const indicator = document.getElementById("pageIndicator");
  if (indicator) {
    indicator.innerText =
      `Страница ${currentPage + 1} / ${pages.length}`;
  }
}

window.nextPage = function () {
  if (currentPage < pages.length - 1) {
    currentPage++;
    showPage();
  }
};

window.prevPage = function () {
  if (currentPage > 0) {
    currentPage--;
    showPage();
  }
};

window.goBack = function () {
  window.location.href = "index.html";
};
