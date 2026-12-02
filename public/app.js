// ============================================
//  Santa's Helper - Frontend JS
// ============================================

const API_BASE = '/api/wishlists';

const wishForm      = document.getElementById('wishForm');
const nameInput     = document.getElementById('nameInput');
const itemInput     = document.getElementById('itemInput');
const prioritySelect = document.getElementById('prioritySelect');
const formError     = document.getElementById('formError');
const searchInput   = document.getElementById('searchInput');
const searchBtn     = document.getElementById('searchBtn');
const showAllBtn    = document.getElementById('showAllBtn');
const wishList      = document.getElementById('wishList');
const loadingMsg    = document.getElementById('loadingMsg');
const emptyMsg      = document.getElementById('emptyMsg');

// Prioritate -> eticheta
const PRIORITY_LABELS = {
  mica:   '⭐ Mic cadou',
  normal: '⭐⭐ Normal',
  mare:   '⭐⭐⭐ Mare dorință!',
};

// Icoane de cadou in rotatie
const GIFT_ICONS = ['🎁', '🎀', '🧸', '🛷', '⛄', '🎄', '🎊', '🍬', '🧦', '🌟'];
let iconIndex = 0;
function nextIcon() {
  const icon = GIFT_ICONS[iconIndex % GIFT_ICONS.length];
  iconIndex++;
  return icon;
}

// ---- AFISARE MESAJ EROARE FORMULAR ----
function showFormError(msg) {
  formError.textContent = msg;
  formError.style.display = 'block';
}

function clearFormError() {
  formError.textContent = '';
  formError.style.display = 'none';
}

// ---- AFISARE MESAJ SUCCES TEMPORAR ----
function showSuccessMsg(msg) {
  clearFormError();
  const div = document.createElement('div');
  div.className = 'success-msg';
  div.textContent = msg;
  wishForm.insertBefore(div, wishForm.querySelector('button'));
  setTimeout(() => div.remove(), 4000);
}

// ---- FORMATARE DATA ----
function formatDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.toLocaleString('ro-RO', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// ---- ESCAPING HTML pentru securitate ----
function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(String(str)));
  return div.innerHTML;
}

// ---- RENDER LISTA ----
function renderWishes(wishes) {
  loadingMsg.style.display = 'none';

  if (!wishes || wishes.length === 0) {
    wishList.innerHTML = '';
    emptyMsg.style.display = 'block';
    return;
  }

  emptyMsg.style.display = 'none';
  wishList.innerHTML = '';

  wishes.forEach(wish => {
    const item = document.createElement('div');
    item.className = 'wish-item';
    item.dataset.id = wish.id;

    const priorityClass = `priority-${wish.priority || 'normal'}`;
    const priorityLabel = PRIORITY_LABELS[wish.priority] || PRIORITY_LABELS.normal;

    item.innerHTML = `
      <div class="wish-icon">${nextIcon()}</div>
      <div class="wish-body">
        <div class="wish-name">${escapeHtml(wish.name)}</div>
        <div class="wish-item-text">${escapeHtml(wish.item)}</div>
        <div class="wish-meta">
          <span class="wish-priority ${priorityClass}">${priorityLabel}</span>
          <span class="wish-date">${formatDate(wish.created_at)}</span>
        </div>
      </div>
      <button class="btn-delete" title="Șterge dorința" data-id="${wish.id}">🗑️</button>
    `;

    item.querySelector('.btn-delete').addEventListener('click', () => {
      deleteWish(wish.id, item);
    });

    wishList.appendChild(item);
  });
}

// ---- FETCH: INCARCA TOATE DORINTELE ----
async function loadAllWishes() {
  loadingMsg.style.display = 'block';
  emptyMsg.style.display = 'none';
  wishList.innerHTML = '';
  iconIndex = 0;

  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('Eroare server');
    const data = await res.json();
    renderWishes(data);
  } catch (err) {
    loadingMsg.style.display = 'none';
    wishList.innerHTML = `<div class="error-msg">⚠️ Nu s-au putut încărca dorințele. Încearcă din nou.</div>`;
  }
}

// ---- FETCH: CAUTA DUPA NUME ----
async function searchByName(name) {
  loadingMsg.style.display = 'block';
  emptyMsg.style.display = 'none';
  wishList.innerHTML = '';
  iconIndex = 0;

  try {
    const encoded = encodeURIComponent(name.trim());
    const res = await fetch(`${API_BASE}/${encoded}`);
    if (!res.ok) throw new Error('Eroare server');
    const data = await res.json();
    renderWishes(data);
  } catch (err) {
    loadingMsg.style.display = 'none';
    wishList.innerHTML = `<div class="error-msg">⚠️ Căutarea a eșuat. Încearcă din nou.</div>`;
  }
}

// ---- FETCH: ADAUGA DORINTA ----
async function addWish(name, item, priority) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, item, priority }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Eroare la salvare.');
  }

  return res.json();
}

// ---- FETCH: STERGE DORINTA ----
async function deleteWish(id, element) {
  if (!confirm('Ești sigur că vrei să ștergi această dorință?')) return;

  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Eroare la ștergere');
    element.style.transition = 'opacity 0.3s, transform 0.3s';
    element.style.opacity = '0';
    element.style.transform = 'translateX(40px)';
    setTimeout(() => {
      element.remove();
      if (wishList.children.length === 0) {
        emptyMsg.style.display = 'block';
      }
    }, 300);
  } catch (err) {
    alert('Nu s-a putut șterge dorința. Încearcă din nou.');
  }
}

// ---- EVENT: SUBMIT FORMULAR ----
wishForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearFormError();

  const name     = nameInput.value.trim();
  const item     = itemInput.value.trim();
  const priority = prioritySelect.value;

  if (!name) { showFormError('Te rog introdu numele tău! 🧒'); nameInput.focus(); return; }
  if (!item) { showFormError('Te rog scrie ce îți dorești! 🎁'); itemInput.focus(); return; }

  const btn = wishForm.querySelector('.btn-submit');
  btn.disabled = true;
  btn.textContent = '⏳ Se trimite...';

  try {
    await addWish(name, item, priority);
    nameInput.value = '';
    itemInput.value = '';
    prioritySelect.value = 'normal';
    showSuccessMsg(`🎅 Moș Crăciun a primit dorința ta, ${name}!`);
    await loadAllWishes();
  } catch (err) {
    showFormError(err.message || 'A apărut o eroare. Încearcă din nou.');
  } finally {
    btn.disabled = false;
    btn.textContent = '🎄 Trimite lui Moș Crăciun!';
  }
});

// ---- EVENT: CAUTA DUPA NUME ----
searchBtn.addEventListener('click', () => {
  const name = searchInput.value.trim();
  if (!name) { alert('Introdu un nume pentru a căuta!'); return; }
  searchByName(name);
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchBtn.click();
});

// ---- EVENT: ARATA TOATE ----
showAllBtn.addEventListener('click', () => {
  searchInput.value = '';
  loadAllWishes();
});

// ---- INIT ----
loadAllWishes();
