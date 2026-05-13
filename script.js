/* ═══════════════════════════════════════════════════════════════════
   BookZone — script.js
   Весь JavaScript проекту: класи ООП + логіка + обробники подій
   ═══════════════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────────────────────
   1. МОДЕЛІ (ООП-класи)
───────────────────────────────────────────────────────────────── */

class Book {
  constructor(id, title, genreId, author, description = '') {
    this.id          = id;
    this.title       = title;
    this.genreId     = genreId;
    this.author      = author;
    this.description = description;
  }
  static fromObject(o) { return new Book(o.id, o.title, o.genreId, o.author, o.description); }
  toObject() { return { id: this.id, title: this.title, genreId: this.genreId, author: this.author, description: this.description }; }
  matchesSearch(q) {
    const s = q.toLowerCase();
    return this.title.toLowerCase().includes(s) || this.author.toLowerCase().includes(s);
  }
}

class Genre {
  constructor(id, name) { this.id = id; this.name = name; }
  static fromObject(o) { return new Genre(o.id, o.name); }
  toObject() { return { id: this.id, name: this.name }; }
}

class User {
  constructor(id, name, email, password, role = 'user') {
    this.id = id; this.name = name; this.email = email;
    this.password = password; this.role = role;
  }
  isAdmin() { return this.role === 'admin'; }
  static fromObject(o) { return new User(o.id, o.name, o.email, o.password, o.role); }
  toObject() { return { id: this.id, name: this.name, email: this.email, password: this.password, role: this.role }; }
  static nextId(users) {
    const max = users.map(u => parseInt(u.id.replace('u',''))||0).reduce((a,b)=>Math.max(a,b),0);
    return 'u'+(max+1);
  }
}

/* ─────────────────────────────────────────────────────────────────
   2. ПОЧАТКОВІ ДАНІ (замість JSON-файлу)
───────────────────────────────────────────────────────────────── */

const SEED_DATA = {
  genres: [
    { id:'g1', name:'Фантастика' }, { id:'g2', name:'Детектив' },
    { id:'g3', name:'Роман' },      { id:'g4', name:'Пригоди' },
    { id:'g5', name:'Наукова фантастика' }, { id:'g6', name:'Жахи' },
    { id:'g7', name:'Біографія' },  { id:'g8', name:'Психологія' }
  ],
  books: [
    { id:'b1',  title:'Майстер і Маргарита',      author:'Михайло Булгаков',    genreId:'g3', description:'Класичний роман, де диявол відвідує радянську Москву. Переплітаються дві сюжетні лінії: московська та давньоєрусалимська — про Понтія Пілата і Єшуа. Сатира, філософія та любовна лірика в одному шедеврі.' },
    { id:'b2',  title:'1984',                      author:'Джордж Орвелл',       genreId:'g5', description:'Антиутопічний роман про тоталітарну державу Океанія, де Великий Брат стежить за кожним. Вінстон Сміт намагається зберегти людяність у суспільстві тотального контролю.' },
    { id:'b3',  title:'Гаррі Поттер і філософський камінь', author:'Джоан Ролінґ', genreId:'g1', description:'Одинадцятирічний хлопчик дізнається, що він чарівник, і вступає до школи Гоґвортс. Перша книга знаменитої серії про пригоди Гаррі Поттера та боротьбу зі злом.' },
    { id:'b4',  title:'Злочин і кара',             author:'Федір Достоєвський',  genreId:'g8', description:'Психологічний роман про студента Раскольникова, який вчиняє вбивство і намагається виправдати його теорією про надлюдину. Глибоке дослідження провини та спокути.' },
    { id:'b5',  title:'Дюна',                       author:'Френк Герберт',       genreId:'g5', description:'Епічна наукова фантастика на планеті Арракіс — єдиному джерелі спайсу. Юний Пол Атрейдес опиняється в центрі міжгалактичної боротьби за владу.' },
    { id:'b6',  title:'Убити пересмішника',         author:'Гарпер Лі',           genreId:'g3', description:'Класика американської літератури про расову несправедливість 1930-х. Адвокат Аттікус Фінч захищає безвинного чорношкірого чоловіка — очима маленької дочки.' },
    { id:'b7',  title:'Собака Баскервілів',          author:'Артур Конан Дойл',    genreId:'g2', description:'Шерлок Холмс та доктор Ватсон розслідують загадкову смерть сера Баскервіля. Зловісне болото і таємничий собака-привид — класика детективного жанру.' },
    { id:'b8',  title:'Граф Монте-Крісто',           author:'Александр Дюма',      genreId:'g4', description:'Несправедливо ув\'язнений Едмон Дантес знаходить скарб і стає графом Монте-Крісто, щоб помститися кривдникам. Одна з найвидатніших пригодницьких саг.' },
    { id:'b9',  title:'Воно',                        author:'Стівен Кінг',         genreId:'g6', description:'У місті Дері щось жахливе прокидається кожні 27 років і полює на дітей. Семеро друзів протистоять злу, що ховається під виглядом клоуна Пеннівайза.' },
    { id:'b10', title:'Стів Джобс',                  author:'Волтер Айзексон',     genreId:'g7', description:'Єдина авторизована біографія засновника Apple. На основі понад 40 інтерв\'ю автор відтворює портрет генія зі складним характером.' },
    { id:'b11', title:'Маленький принц',             author:'Антуан де Сент-Екзюпері', genreId:'g1', description:'Філософська казка про маленького принца, що мандрує Всесвітом. Про любов, дружбу та те, що найголовніше — невидиме для очей.' },
    { id:'b12', title:'Три мушкетери',               author:'Александр Дюма',      genreId:'g4', description:'Молодий д\'Артаньян приїздить до Парижа і потрапляє до трьох мушкетерів. Разом вони рятують честь королеви та протистоять кардиналу Рішельє.' },
    { id:'b13', title:'Над прірвою у житі',           author:'Джером Селінджер',    genreId:'g3', description:'Культовий роман від імені підлітка Холдена Колфілда. За кілька днів у Нью-Йорку він розмірковує про фальш дорослого світу та пошук справжності.' },
    { id:'b14', title:'Думай повільно, вирішуй швидко', author:'Деніел Канеман',   genreId:'g8', description:'Нобелівський лауреат розповідає про дві системи мислення. Книга пояснює когнітивні упередження та помилки, що впливають на наші рішення.' },
    { id:'b15', title:'Мартін Іден',                 author:'Джек Лондон',         genreId:'g3', description:'Автобіографічний роман про молодого моряка, що самотужки виборює місце серед письменників. Боротьба таланту з жорстокою реальністю суспільства.' }
  ],
  users: [
    { id:'u1', name:'Адміністратор', email:'admin@bookzone.ua', password:'admin123', role:'admin' },
    { id:'u2', name:'Тестовий Користувач', email:'user@bookzone.ua', password:'user123', role:'user' }
  ]
};

/* ─────────────────────────────────────────────────────────────────
   3. AppManager — серце додатку
───────────────────────────────────────────────────────────────── */

class AppManager {
  static LS = {
    BOOKS:   'bz_books',
    GENRES:  'bz_genres',
    USERS:   'bz_users',
    CU:      'bz_current_user',
    CONTACTS:'bz_contacts',
    INIT:    'bz_initialized'
  };

  constructor() {
    this._books   = [];
    this._genres  = [];
    this._users   = [];
    this._cu      = null; // currentUser
  }

  /* ── Ініціалізація ── */
  init() {
    if (!localStorage.getItem(AppManager.LS.INIT)) {
      localStorage.setItem(AppManager.LS.BOOKS,  JSON.stringify(SEED_DATA.books));
      localStorage.setItem(AppManager.LS.GENRES, JSON.stringify(SEED_DATA.genres));
      localStorage.setItem(AppManager.LS.USERS,  JSON.stringify(SEED_DATA.users));
      localStorage.setItem(AppManager.LS.INIT, '1');
    }
    this._books  = this._read(AppManager.LS.BOOKS,  Book.fromObject.bind(Book));
    this._genres = this._read(AppManager.LS.GENRES, Genre.fromObject.bind(Genre));
    this._users  = this._read(AppManager.LS.USERS,  User.fromObject.bind(User));
    const cu     = localStorage.getItem(AppManager.LS.CU);
    this._cu     = cu ? User.fromObject(JSON.parse(cu)) : null;
  }

  _read(key, factory) {
    try { return JSON.parse(localStorage.getItem(key)||'[]').map(factory); }
    catch { return []; }
  }

  /* ── Книги ── */
  getAllBooks()    { return [...this._books]; }
  getBookById(id) { return this._books.find(b => b.id === id); }

  getBooks({ search='', genreId='all', page=1, perPage=8 } = {}) {
    let list = [...this._books];
    if (search.trim()) list = list.filter(b => b.matchesSearch(search.trim()));
    if (genreId && genreId !== 'all') list = list.filter(b => b.genreId === genreId);
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const p = Math.min(Math.max(1, page), totalPages);
    return { books: list.slice((p-1)*perPage, p*perPage), total, totalPages, page: p };
  }

  addBook(data) {
    const max = this._books.map(b=>parseInt(b.id.replace('b',''))||0).reduce((a,c)=>Math.max(a,c),0);
    const book = new Book('b'+(max+1), data.title, data.genreId, data.author, data.description||'');
    this._books.push(book);
    this._saveBooks();
    return book;
  }

  updateBook(id, data) {
    const b = this._books.find(b => b.id === id);
    if (!b) return null;
    Object.assign(b, data);
    this._saveBooks();
    return b;
  }

  deleteBook(id) {
    const before = this._books.length;
    this._books = this._books.filter(b => b.id !== id);
    if (this._books.length < before) { this._saveBooks(); return true; }
    return false;
  }

  _saveBooks() { localStorage.setItem(AppManager.LS.BOOKS, JSON.stringify(this._books.map(b=>b.toObject()))); }

  /* ── Жанри ── */
  getAllGenres()     { return [...this._genres]; }
  getGenreById(id)  { return this._genres.find(g => g.id === id); }
  getGenreName(id)  { return this._genres.find(g => g.id === id)?.name ?? 'Без жанру'; }

  addGenre(name) {
    const max = this._genres.map(g=>parseInt(g.id.replace('g',''))||0).reduce((a,c)=>Math.max(a,c),0);
    const genre = new Genre('g'+(max+1), name);
    this._genres.push(genre);
    this._saveGenres();
    return genre;
  }

  updateGenre(id, name) {
    const g = this._genres.find(g => g.id === id);
    if (!g) return null;
    g.name = name;
    this._saveGenres();
    return g;
  }

  deleteGenre(id) {
    const before = this._genres.length;
    this._genres = this._genres.filter(g => g.id !== id);
    if (this._genres.length < before) { this._saveGenres(); return true; }
    return false;
  }

  _saveGenres() { localStorage.setItem(AppManager.LS.GENRES, JSON.stringify(this._genres.map(g=>g.toObject()))); }

  /* ── Авторизація ── */
  login(email, password) {
    const u = this._users.find(u => u.email.toLowerCase()===email.toLowerCase() && u.password===password);
    if (!u) return { ok:false, error:'Невірний email або пароль' };
    this._cu = u;
    localStorage.setItem(AppManager.LS.CU, JSON.stringify(u.toObject()));
    return { ok:true, user:u };
  }

  logout() {
    this._cu = null;
    localStorage.removeItem(AppManager.LS.CU);
  }

  register({ name, email, password }) {
    if (this._users.some(u => u.email.toLowerCase()===email.toLowerCase()))
      return { ok:false, error:'Користувач з таким email вже існує' };
    const id = User.nextId(this._users);
    const u  = new User(id, name, email, password, 'user');
    this._users.push(u);
    localStorage.setItem(AppManager.LS.USERS, JSON.stringify(this._users.map(u=>u.toObject())));
    this._cu = u;
    localStorage.setItem(AppManager.LS.CU, JSON.stringify(u.toObject()));
    return { ok:true, user:u };
  }

  getCurrentUser() { return this._cu; }
  isLoggedIn()     { return !!this._cu; }
  isAdmin()        { return this._cu?.isAdmin() ?? false; }
  getAllUsers()     { return [...this._users]; }

  /* ── Контакти ── */
  addContact({ name, email, message }) {
    const list = this.getContacts();
    const c = { id:'c'+Date.now(), name, email, message, createdAt: new Date().toISOString() };
    list.push(c);
    localStorage.setItem(AppManager.LS.CONTACTS, JSON.stringify(list));
    return c;
  }
  getContacts() {
    try { return JSON.parse(localStorage.getItem(AppManager.LS.CONTACTS)||'[]'); }
    catch { return []; }
  }
}

/* ─────────────────────────────────────────────────────────────────
   4. УТИЛІТИ
───────────────────────────────────────────────────────────────── */

function toast(msg, type='info', duration=3000) {
  const c = document.getElementById('toast-container');
  const icons = { success:'✅', error:'❌', info:'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast t-${type==='info'?'info':type}`;
  el.innerHTML = `<span>${icons[type]||'ℹ️'}</span> ${msg}`;
  c.appendChild(el);
  setTimeout(() => {
    el.classList.add('hide');
    el.addEventListener('animationend', ()=>el.remove(), {once:true});
  }, duration);
}

function el(id) { return document.getElementById(id); }
function show(id) { const e=el(id); if(e) e.style.display=''; }
function hide(id) { const e=el(id); if(e) e.style.display='none'; }

/* ─────────────────────────────────────────────────────────────────
   5. МОДАЛЬНІ ВІКНА — централізована система
───────────────────────────────────────────────────────────────── */

function openModal(id) {
  const m = el(id);
  if (!m) return;
  m.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  const m = el(id);
  if (!m) return;
  m.classList.remove('open');
  // Перевіряємо, чи є ще відкриті модалки
  if (!document.querySelector('.modal-overlay.open')) {
    document.body.style.overflow = '';
  }
}

// Закрити по кліку на overlay
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    closeModal(e.target.id);
  }
});

// Закрити по Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => closeModal(m.id));
  }
});

// data-open-modal="id" — відкрити модалку
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-open-modal]');
  if (!btn) return;
  const id = btn.dataset.openModal;
  openModal(id);
});

// data-close-modal="id" — закрити модалку
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-close-modal]');
  if (!btn) return;
  closeModal(btn.dataset.closeModal);
});

// data-switch-modal="close" data-open-modal="open" — переключення між модалками
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-switch-modal]');
  if (!btn) return;
  closeModal(btn.dataset.switchModal);
  // openModal вже викликається через [data-open-modal] вище
});

/* ─────────────────────────────────────────────────────────────────
   6. НАВІГАЦІЯ (SPA)
───────────────────────────────────────────────────────────────── */

function navigateTo(pageId) {
  // Сховати всі сторінки
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Показати потрібну
  const target = el('page-'+pageId);
  if (!target) return;
  target.classList.add('active');

  // Оновити активне посилання в навігації
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === pageId);
  });

  // Прокрутити вгору
  window.scrollTo({ top:0, behavior:'smooth' });

  // Оновити вміст вкладки
  if (pageId === 'admin') renderAdminTab(currentAdminTab);
}

// Обробник кліків по посиланнях навігації
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-nav]');
  if (!link) return;
  e.preventDefault();
  const target = link.dataset.nav;

  // Адмін — перевірка доступу
  if (target === 'admin') {
    if (!app.isAdmin()) { toast('Доступ тільки для адміністратора', 'error'); return; }
  }

  navigateTo(target);
});

/* ─────────────────────────────────────────────────────────────────
   7. ХЕДЕР — стан авторизації
───────────────────────────────────────────────────────────────── */

function renderHeader() {
  const user = app.getCurrentUser();
  if (user) {
    hide('guest-actions');
    show('user-actions');
    el('user-badge-name').textContent = `${user.name} (${user.role})`;
    const adminLink = el('nav-admin-link');
    if (adminLink) adminLink.style.display = user.isAdmin() ? '' : 'none';
  } else {
    show('guest-actions');
    hide('user-actions');
    const adminLink = el('nav-admin-link');
    if (adminLink) adminLink.style.display = 'none';
  }
}

// Вийти
el('logout-btn').addEventListener('click', () => {
  app.logout();
  renderHeader();
  toast('Ви вийшли з системи', 'info');
  navigateTo('home');
});

// Hamburger
el('hamburger').addEventListener('click', () => {
  el('main-nav').classList.toggle('open');
});

/* ─────────────────────────────────────────────────────────────────
   8. АВТОРИЗАЦІЯ — вхід
───────────────────────────────────────────────────────────────── */

el('login-submit-btn').addEventListener('click', handleLogin);
el('login-password').addEventListener('keydown', e => { if(e.key==='Enter') handleLogin(); });

function handleLogin() {
  const email    = el('login-email').value.trim();
  const password = el('login-password').value;
  const errEl    = el('login-error');
  errEl.style.display = 'none';

  if (!email || !password) {
    errEl.textContent = 'Заповніть всі поля'; errEl.style.display = ''; return;
  }

  const result = app.login(email, password);
  if (result.ok) {
    closeModal('login-modal');
    renderHeader();
    el('login-email').value = el('login-password').value = '';
    toast(`Вітаємо, ${result.user.name}! 👋`, 'success');
  } else {
    errEl.textContent = result.error; errEl.style.display = '';
  }
}

/* ─────────────────────────────────────────────────────────────────
   9. АВТОРИЗАЦІЯ — реєстрація
───────────────────────────────────────────────────────────────── */

el('register-submit-btn').addEventListener('click', handleRegister);
el('reg-password2').addEventListener('keydown', e => { if(e.key==='Enter') handleRegister(); });

function handleRegister() {
  const name  = el('reg-name').value.trim();
  const email = el('reg-email').value.trim();
  const pass  = el('reg-password').value;
  const pass2 = el('reg-password2').value;
  const errEl = el('register-error');
  errEl.style.display = 'none';

  if (!name || !email || !pass || !pass2) {
    errEl.textContent = 'Заповніть всі поля'; errEl.style.display = ''; return;
  }
  if (pass.length < 6) {
    errEl.textContent = 'Пароль — мінімум 6 символів'; errEl.style.display = ''; return;
  }
  if (pass !== pass2) {
    errEl.textContent = 'Паролі не співпадають'; errEl.style.display = ''; return;
  }

  const result = app.register({ name, email, password: pass });
  if (result.ok) {
    closeModal('register-modal');
    renderHeader();
    ['reg-name','reg-email','reg-password','reg-password2'].forEach(id => el(id).value='');
    toast(`Акаунт створено! Вітаємо, ${result.user.name}! 🎉`, 'success');
  } else {
    errEl.textContent = result.error; errEl.style.display = '';
  }
}

/* ─────────────────────────────────────────────────────────────────
   10. КАТАЛОГ — стан
───────────────────────────────────────────────────────────────── */

const catalog = { search:'', genreId:'all', page:1, perPage:8 };

/* ── Жанрові чіпи ── */
function renderGenreChips() {
  const container = el('genre-chips');
  const genres = app.getAllGenres();
  let html = `<button class="chip ${catalog.genreId==='all'?'active':''}" data-genre="all">Всі жанри</button>`;
  genres.forEach(g => {
    html += `<button class="chip ${catalog.genreId===g.id?'active':''}" data-genre="${g.id}">${g.name}</button>`;
  });
  container.innerHTML = html;
}

/* ── Сітка книг ── */
function renderCatalog() {
  const { books, total, totalPages, page } = app.getBooks(catalog);
  const grid   = el('books-grid');
  const empty  = el('empty-state');
  const pagEl  = el('pagination');
  const cnt    = el('results-count');

  const from = total===0 ? 0 : (page-1)*catalog.perPage+1;
  const to   = Math.min(page*catalog.perPage, total);
  cnt.innerHTML = `Показано <strong>${from}–${to}</strong> з <strong>${total}</strong> книг`;

  if (!books.length) {
    grid.innerHTML = '';
    empty.style.display = '';
    pagEl.innerHTML = '';
    return;
  }
  empty.style.display = 'none';

  const COVERS = [
    ['#c9a96e','#7a5c2e'], ['#6e9ecf','#2e4a7a'], ['#c96e9e','#7a2e5c'],
    ['#6ecc9e','#2e7a5a'], ['#cc9e6e','#7a4a2e'], ['#9e6ecc','#4a2e7a'],
  ];

  grid.innerHTML = books.map(b => {
    const gName = app.getGenreName(b.genreId);
    const idx   = parseInt(b.id.replace('b',''),10) % COVERS.length;
    const [c1,c2] = COVERS[idx];
    const init  = b.author.split(' ').slice(0,2).map(w=>w[0]).join('');
    const desc  = b.description.length>115 ? b.description.slice(0,115)+'…' : b.description;
    return `
      <article class="book-card" data-id="${b.id}">
        <div class="book-cover" style="background:linear-gradient(135deg,${c1} 0%,${c2} 100%)">
          <span class="book-initials">${init}</span>
          <div class="book-spine"></div>
        </div>
        <div class="book-body">
          <span class="genre-tag">${gName}</span>
          <h3 class="book-title">${b.title}</h3>
          <p class="book-author">— ${b.author}</p>
          <p class="book-desc">${desc}</p>
        </div>
        <div class="book-foot">
          <button class="btn btn-outline btn-sm btn-detail" data-id="${b.id}">Детальніше</button>
        </div>
      </article>`;
  }).join('');

  // Анімація
  requestAnimationFrame(() => {
    grid.querySelectorAll('.book-card').forEach((c,i) => {
      c.style.animationDelay = i*55+'ms';
      c.classList.add('show');
    });
  });

  // Пагінація
  pagEl.innerHTML = renderPagination(page, totalPages);
}

function renderPagination(cur, total) {
  if (total <= 1) return '';
  let h = '<nav class="pag-nav">';
  h += `<button class="pag-btn" data-page="${cur-1}" ${cur===1?'disabled':''}>←</button>`;
  for (let i=1; i<=total; i++) {
    if (i===1||i===total||Math.abs(i-cur)<=2) {
      h += `<button class="pag-btn ${i===cur?'active':''}" data-page="${i}">${i}</button>`;
    } else if (i===cur-3||i===cur+3) {
      h += `<span class="pag-dots">…</span>`;
    }
  }
  h += `<button class="pag-btn" data-page="${cur+1}" ${cur===total?'disabled':''}>→</button>`;
  return h + '</nav>';
}

/* ── Деталі книги у модальному вікні ── */
function openBookDetail(id) {
  const b = app.getBookById(id);
  if (!b) return;
  el('book-detail-content').innerHTML = `
    <div class="detail-genre"><span class="genre-tag">${app.getGenreName(b.genreId)}</span></div>
    <h2 class="detail-title">${b.title}</h2>
    <p class="detail-author">Автор: <strong>${b.author}</strong></p>
    <p class="detail-desc">${b.description || 'Опис відсутній.'}</p>
    <div class="detail-foot"><span class="detail-id">ID: ${b.id}</span></div>
  `;
  openModal('book-detail-modal');
}

/* ── Обробники каталогу ── */

// Пошук (debounce)
let searchTimer;
el('search-input').addEventListener('input', e => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    catalog.search = e.target.value;
    catalog.page = 1;
    renderCatalog();
  }, 280);
});
el('search-btn').addEventListener('click', () => {
  catalog.search = el('search-input').value;
  catalog.page = 1;
  renderCatalog();
});
el('search-input').addEventListener('keydown', e => {
  if(e.key==='Enter') {
    clearTimeout(searchTimer);
    catalog.search = e.target.value;
    catalog.page = 1;
    renderCatalog();
  }
});

// Жанрові чіпи
el('genre-chips').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  catalog.genreId = chip.dataset.genre;
  catalog.page = 1;
  renderGenreChips();
  renderCatalog();
});

// Пагінація
el('pagination').addEventListener('click', e => {
  const btn = e.target.closest('.pag-btn');
  if (!btn || btn.disabled) return;
  catalog.page = parseInt(btn.dataset.page, 10);
  renderCatalog();
  el('books-grid').scrollIntoView({ behavior:'smooth', block:'start' });
});

// Кліки по картках і кнопці "Детальніше"
el('books-grid').addEventListener('click', e => {
  const btn  = e.target.closest('.btn-detail');
  const card = e.target.closest('.book-card');
  const id   = btn?.dataset.id || card?.dataset.id;
  if (id) openBookDetail(id);
});

/* ─────────────────────────────────────────────────────────────────
   11. ФОРМА КОНТАКТІВ
───────────────────────────────────────────────────────────────── */

el('contact-submit-btn').addEventListener('click', () => {
  const name    = el('c-name').value.trim();
  const email   = el('c-email').value.trim();
  const message = el('c-message').value.trim();
  let valid = true;

  ['c-name-err','c-email-err','c-msg-err'].forEach(id => el(id).textContent='');

  if (!name)   { el('c-name-err').textContent="Введіть ім'я"; valid=false; }
  if (!email || !email.includes('@')) { el('c-email-err').textContent='Введіть коректний email'; valid=false; }
  if (message.length<10) { el('c-msg-err').textContent='Мінімум 10 символів'; valid=false; }
  if (!valid) return;

  app.addContact({ name, email, message });
  el('c-name').value=el('c-email').value=el('c-message').value='';
  el('contact-success').style.display='';
  toast('Повідомлення надіслано!', 'success');
  setTimeout(() => hide('contact-success'), 5000);
});

/* ─────────────────────────────────────────────────────────────────
   12. АДМІН-ПАНЕЛЬ
───────────────────────────────────────────────────────────────── */

let currentAdminTab = 'books';

// Перемикання вкладок
document.querySelectorAll('[data-admin-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    currentAdminTab = btn.dataset.adminTab;

    document.querySelectorAll('.sidebar-item').forEach(s => s.classList.remove('active'));
    btn.classList.add('active');

    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    el('tab-'+currentAdminTab).classList.add('active');

    renderAdminTab(currentAdminTab);
  });
});

function renderAdminTab(tab) {
  if (tab==='books')    renderAdminBooks();
  if (tab==='genres')   renderAdminGenres();
  if (tab==='users')    renderAdminUsers();
  if (tab==='messages') renderAdminMessages();
}

/* ── Таблиця книг ── */
function renderAdminBooks() {
  const tbody = el('admin-books-tbody');
  const books = app.getAllBooks();
  if (!books.length) { tbody.innerHTML=`<tr><td colspan="4" style="text-align:center;color:var(--txt-3)">Книг поки немає</td></tr>`; return; }
  tbody.innerHTML = books.map(b => `
    <tr>
      <td class="t-title">${b.title}</td>
      <td>${b.author}</td>
      <td><span class="genre-tag">${app.getGenreName(b.genreId)}</span></td>
      <td><div class="t-actions">
        <button class="btn btn-ghost btn-sm" onclick="adminEditBook('${b.id}')">✏️ Ред.</button>
        <button class="btn btn-danger btn-sm" onclick="adminDeleteBook('${b.id}','${b.title}')">🗑</button>
      </div></td>
    </tr>`).join('');
}

/* ── Таблиця жанрів ── */
function renderAdminGenres() {
  const tbody  = el('admin-genres-tbody');
  const genres = app.getAllGenres();
  const books  = app.getAllBooks();
  if (!genres.length) { tbody.innerHTML=`<tr><td colspan="4" style="text-align:center;color:var(--txt-3)">Жанрів немає</td></tr>`; return; }
  tbody.innerHTML = genres.map(g => {
    const count = books.filter(b=>b.genreId===g.id).length;
    return `
      <tr>
        <td style="font-family:var(--ff-mono);font-size:.78rem;color:var(--txt-3)">${g.id}</td>
        <td class="t-title">${g.name}</td>
        <td>${count}</td>
        <td><div class="t-actions">
          <button class="btn btn-ghost btn-sm" onclick="adminEditGenre('${g.id}')">✏️ Ред.</button>
          <button class="btn btn-danger btn-sm" onclick="adminDeleteGenre('${g.id}','${g.name}',${count})">🗑</button>
        </div></td>
      </tr>`;
  }).join('');
}

/* ── Таблиця користувачів ── */
function renderAdminUsers() {
  const tbody = el('admin-users-tbody');
  const users = app.getAllUsers();
  tbody.innerHTML = users.map(u => `
    <tr>
      <td class="t-title">${u.name}</td>
      <td>${u.email}</td>
      <td><span class="role-badge ${u.role}">${u.role==='admin'?'👑 Адмін':'👤 Юзер'}</span></td>
    </tr>`).join('');
}

/* ── Таблиця повідомлень ── */
function renderAdminMessages() {
  const tbody    = el('admin-messages-tbody');
  const contacts = app.getContacts();
  if (!contacts.length) { tbody.innerHTML=`<tr><td colspan="4" style="text-align:center;color:var(--txt-3)">Повідомлень немає</td></tr>`; return; }
  tbody.innerHTML = [...contacts].reverse().map(c => `
    <tr>
      <td class="t-title">${c.name}</td>
      <td>${c.email}</td>
      <td style="max-width:320px">${c.message}</td>
      <td style="white-space:nowrap;font-size:.82rem;color:var(--txt-3)">${new Date(c.createdAt).toLocaleDateString('uk-UA')}</td>
    </tr>`).join('');
}

/* ── Додати/редагувати книгу ── */
function adminEditBook(id) {
  const b = app.getBookById(id);
  if (!b) return;

  el('book-form-title').textContent = 'Редагувати книгу';
  el('book-form-id').value   = b.id;
  el('bf-title').value       = b.title;
  el('bf-author').value      = b.author;
  el('bf-desc').value        = b.description;

  // Заповнити select жанрів
  fillGenreSelect('bf-genre', b.genreId);
  openModal('book-modal');
}

// Кнопка "+ Додати книгу"
document.querySelector('[data-open-modal="book-modal"]').addEventListener('click', () => {
  el('book-form-title').textContent = 'Додати книгу';
  el('book-form-id').value = '';
  el('bf-title').value = el('bf-author').value = el('bf-desc').value = '';
  fillGenreSelect('bf-genre', '');
  hide('book-form-error');
});

function fillGenreSelect(selectId, selectedGenreId) {
  const genres = app.getAllGenres();
  el(selectId).innerHTML = genres.map(g =>
    `<option value="${g.id}" ${g.id===selectedGenreId?'selected':''}>${g.name}</option>`
  ).join('');
}

el('book-form-submit').addEventListener('click', () => {
  const title  = el('bf-title').value.trim();
  const author = el('bf-author').value.trim();
  const genre  = el('bf-genre').value;
  const desc   = el('bf-desc').value.trim();
  const errEl  = el('book-form-error');
  errEl.style.display = 'none';

  if (!title || !author || !genre) {
    errEl.textContent = 'Заповніть обов\'язкові поля (*)'; errEl.style.display=''; return;
  }

  const id = el('book-form-id').value;
  if (id) {
    app.updateBook(id, { title, author, genreId:genre, description:desc });
    toast('Книгу оновлено ✅', 'success');
  } else {
    app.addBook({ title, author, genreId:genre, description:desc });
    toast('Книгу додано ✅', 'success');
  }

  closeModal('book-modal');
  renderAdminBooks();
  renderCatalog();
  renderGenreChips();
});

/* ── Видалення книги ── */
function adminDeleteBook(id, title) {
  el('confirm-title').textContent = `Видалити «${title}»?`;
  el('confirm-text').textContent  = 'Цю дію не можна скасувати.';
  openModal('confirm-modal');

  el('confirm-ok-btn').onclick = () => {
    app.deleteBook(id);
    closeModal('confirm-modal');
    renderAdminBooks();
    renderCatalog();
    toast('Книгу видалено', 'info');
  };
}

/* ── Додати/редагувати жанр ── */
function adminEditGenre(id) {
  const g = app.getGenreById(id);
  if (!g) return;
  el('genre-form-title').textContent = 'Редагувати жанр';
  el('genre-form-id').value = g.id;
  el('gf-name').value = g.name;
  hide('genre-form-error');
  openModal('genre-modal');
}

document.querySelector('[data-open-modal="genre-modal"]').addEventListener('click', () => {
  el('genre-form-title').textContent = 'Додати жанр';
  el('genre-form-id').value = '';
  el('gf-name').value = '';
  hide('genre-form-error');
});

el('genre-form-submit').addEventListener('click', () => {
  const name  = el('gf-name').value.trim();
  const errEl = el('genre-form-error');
  errEl.style.display = 'none';

  if (!name) { errEl.textContent='Введіть назву жанру'; errEl.style.display=''; return; }

  const id = el('genre-form-id').value;
  if (id) {
    app.updateGenre(id, name);
    toast('Жанр оновлено ✅', 'success');
  } else {
    app.addGenre(name);
    toast('Жанр додано ✅', 'success');
  }

  closeModal('genre-modal');
  renderAdminGenres();
  renderGenreChips();
});

/* ── Видалення жанру ── */
function adminDeleteGenre(id, name, bookCount) {
  el('confirm-title').textContent = `Видалити жанр «${name}»?`;
  el('confirm-text').textContent  = bookCount>0
    ? `Увага: ${bookCount} книг(а/и) мають цей жанр. Їх жанр стане "невідомий".`
    : 'Цю дію не можна скасувати.';
  openModal('confirm-modal');

  el('confirm-ok-btn').onclick = () => {
    app.deleteGenre(id);
    closeModal('confirm-modal');
    renderAdminGenres();
    renderGenreChips();
    renderCatalog();
    toast('Жанр видалено', 'info');
  };
}

// Робимо функції адмінки глобальними (викликаються з inline onclick)
window.adminEditBook     = adminEditBook;
window.adminDeleteBook   = adminDeleteBook;
window.adminEditGenre    = adminEditGenre;
window.adminDeleteGenre  = adminDeleteGenre;

/* ─────────────────────────────────────────────────────────────────
   13. СТАРТ ДОДАТКУ
───────────────────────────────────────────────────────────────── */

const app = new AppManager();

document.addEventListener('DOMContentLoaded', () => {
  app.init();
  renderHeader();
  renderGenreChips();
  renderCatalog();
});

// Робимо app доступним для відлагодження
window.bookZoneApp = app;
