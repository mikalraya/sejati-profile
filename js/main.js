(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches, akar = document.documentElement;
  var MENU = window.SEJATI.menu, status = $('[data-status]');
  function jepit(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function halus(a, b, x) { x = jepit((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function buat(tag, kelas, teks) { var e = document.createElement(tag); if (kelas) e.className = kelas; if (teks !== undefined) e.textContent = teks; return e; }
  function bintang() { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'rek'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#rek'); s.appendChild(u); return s; }
  function rupiah(n) { return 'Rp ' + n.toLocaleString('id-ID'); }

  /* ---------- catatan pesanan ---------- */
  var KUNCI = 'sejati-pesanan', pesanan = {}, adaMenu = {};
  MENU.forEach(function (k) { k.isi.forEach(function (i) { adaMenu[i.n] = i; }); });
  try { var lama = JSON.parse(localStorage.getItem(KUNCI) || '{}'); Object.keys(lama).forEach(function (n) { if (adaMenu[n] && lama[n] > 0) pesanan[n] = Math.min(99, Math.floor(lama[n])); }); } catch (e) { pesanan = {}; }
  var dialog = $('#catatan'), isi = $('[data-isi]'), pembuka = null;

  function ubah(nama, beda) {
    var q = jepit((pesanan[nama] || 0) + beda, 0, 99);
    if (q) pesanan[nama] = q; else delete pesanan[nama];
    try { localStorage.setItem(KUNCI, JSON.stringify(pesanan)); } catch (e) { /* mode privat: catatan tetap jalan selama halaman terbuka */ }
    status.textContent = q ? nama + ' dicatat, jumlah ' + q : nama + ' dihapus dari catatan';
    segarkan();
  }
  function segarkan() {
    var total = 0; Object.keys(pesanan).forEach(function (n) { total += pesanan[n]; });
    $$('[data-hitung]').forEach(function (e) { e.textContent = total; });
    $$('[data-menu]').forEach(function (b) {
      var q = pesanan[b.dataset.menu] || 0, h = $('.hitung', b), t = $('.tambah', b), s = $('.sajian__tambah', b); if (s) s.hidden = !!q;
      if (h) { h.hidden = !q; h.textContent = q; }
      if (t) t.textContent = q ? 'Dicatat: ' + q : 'Catat';
      b.setAttribute('aria-label', 'Catat ' + b.dataset.menu + (b.dataset.rek ? ', rekomendasi' : '') + (q ? ', sudah ' + q : ''));
    });
    if (dialog.open) gambarCatatan();
  }
  function gambarCatatan() {
    var nama = Object.keys(pesanan), fokus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fokus : '';
    isi.textContent = '';
    if (!nama.length) {
      var k = buat('div', 'catatan__kosong'); k.appendChild(buat('p', '', 'Belum ada yang dicatat. Ketuk nama menu, lalu pesanannya muncul di sini.'));
      var a = buat('a', 'tombol tombol--hijau', 'Pilih dari menu'); a.href = '#menu'; a.addEventListener('click', function () { dialog.close(); }); k.appendChild(a); isi.appendChild(k);
    } else {
      var ul = buat('ul');
      nama.forEach(function (n) {
        var li = buat('li'), j = buat('div', 'jumlah'), m = buat('button', '', '−'), p = buat('button', '', '+');
        li.appendChild(buat('span', '', n)); m.type = p.type = 'button';
        m.setAttribute('aria-label', 'Kurangi ' + n); p.setAttribute('aria-label', 'Tambah ' + n); m.dataset.fokus = 'm' + n; p.dataset.fokus = 'p' + n;
        m.addEventListener('click', function () { ubah(n, -1); }); p.addEventListener('click', function () { ubah(n, 1); });
        j.appendChild(m); j.appendChild(buat('b', '', pesanan[n])); j.appendChild(p); li.appendChild(j); ul.appendChild(li);
      });
      isi.appendChild(ul);
    }
    $('[data-salin-catatan]').disabled = $('[data-kosongkan]').disabled = !nama.length;
    if (fokus) { var f = $$('[data-fokus]', isi).filter(function (b) { return b.dataset.fokus === fokus; })[0]; (f || $('[data-tutup-catatan]')).focus(); }
  }
  $$('[data-buka-catatan]').forEach(function (b) { b.addEventListener('click', function () { pembuka = b; tutupNav(); dialog.showModal(); gambarCatatan(); }); });
  $('[data-tutup-catatan]').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', function () { if (pembuka && pembuka.offsetParent) pembuka.focus({ preventScroll: true }); });
  $('[data-kosongkan]').addEventListener('click', function () { pesanan = {}; try { localStorage.removeItem(KUNCI); } catch (e) { /* tidak ada yang perlu dihapus */ } segarkan(); $('[data-tutup-catatan]').focus(); });

  function salin(teks, tombol) {
    var asal = tombol.dataset.asal || (tombol.dataset.asal = tombol.textContent);
    function kabar(t) { tombol.textContent = t; status.textContent = t; clearTimeout(tombol._t); tombol._t = setTimeout(function () { tombol.textContent = asal; }, 2200); }
    function cadangan() {
      var a = buat('textarea'), ok = false; a.value = teks; a.className = 'simpan'; (dialog.open ? dialog : document.body).appendChild(a); a.select();
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; } a.remove(); tombol.focus(); kabar(ok ? 'Tersalin' : 'Gagal menyalin');
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(function () { kabar('Tersalin'); }, cadangan); else cadangan();
  }
  $('[data-salin-catatan]').addEventListener('click', function () { salin('Pesanan di Sejati:\n' + Object.keys(pesanan).map(function (n) { return pesanan[n] + 'x ' + n; }).join('\n'), this); });
  $('[data-salin]').addEventListener('click', function () { salin($('[data-alamat]').textContent, this); });

  /* ---------- daftar menu ---------- */
  function tombolMenu(item, rek) {
    var b = buat('button', 'sajian'); b.type = 'button'; b.dataset.menu = item.n; if (rek) b.dataset.rek = '1';
    b.appendChild(buat('span', 'sajian__nama', item.n)); if (item.rek) b.appendChild(bintang());
    if (item.harga) b.appendChild(buat('span', 'sajian__harga', rupiah(item.harga)));
    b.appendChild(buat('span', 'sajian__tambah', '+')); b.appendChild(buat('span', 'hitung', '0'));
    b.addEventListener('click', function () { ubah(item.n, 1); }); return b;
  }
  MENU.forEach(function (k) {
    var s = buat('div', 'kategori' + (k.isi.length > 9 ? ' kategori--panjang' : '')), h = buat('h4', '', k.nama), ul = buat('ul'); s.id = 'k-' + k.id;
    if (k.rek) { h.appendChild(bintang()); h.appendChild(buat('span', 'simpan', 'semua rekomendasi')); }
    k.isi.forEach(function (i) { var li = buat('li'); li.dataset.cari = (' ' + i.n + ' ' + k.nama + ' ' + (k.kata || '')).toLowerCase(); if (k.rek || i.rek) li.dataset.rek = '1'; li.appendChild(tombolMenu(i, k.rek || i.rek)); ul.appendChild(li); });
    s.appendChild(h); s.appendChild(ul); $('[data-papan="' + k.sisi + '"]').appendChild(s);
  });
  var cari = $('#cari'), tombolRek = $('[data-rek].saring'), papan = $('.menu__papan'), kosong = $('[data-kosong]');
  function tampilkan(sisi) { papan.dataset.tampil = sisi; $$('[data-sisi]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.sisi === sisi)); }); }
  function saring() {
    var q = cari.value.trim().toLowerCase(), r = tombolRek.getAttribute('aria-pressed') === 'true', n = { minum: 0, makan: 0 };
    ['minum', 'makan'].forEach(function (s) {
      $$('[data-papan="' + s + '"] .kategori').forEach(function (k) { var a = 0; $$('li', k).forEach(function (li) { var ok = (!q || li.dataset.cari.indexOf(' ' + q) > -1) && (!r || li.dataset.rek); li.hidden = !ok; if (ok) a++; }); k.hidden = !a; n[s] += a; });
      $('.menu__sisi--' + s).hidden = !n.minum && !n.makan;
    });
    kosong.hidden = !!(n.minum + n.makan);
    if (!kosong.hidden) $('p', kosong).textContent = 'Tidak ada menu yang cocok dengan "' + cari.value.trim() + '"' + (r ? ' di daftar rekomendasi.' : '.');
    if ((q || r) && !n[papan.dataset.tampil] && n.minum + n.makan) tampilkan(n.minum ? 'minum' : 'makan');
    if (q || r) status.textContent = n.minum + ' minuman dan ' + n.makan + ' makanan ditemukan';
  }
  cari.addEventListener('input', saring);
  tombolRek.addEventListener('click', function () { tombolRek.setAttribute('aria-pressed', String(tombolRek.getAttribute('aria-pressed') !== 'true')); saring(); });
  $$('[data-sisi]').forEach(function (b) { b.addEventListener('click', function () { tampilkan(b.dataset.sisi); }); });
  $('[data-hapus-cari]').addEventListener('click', function () { cari.value = ''; tombolRek.setAttribute('aria-pressed', 'false'); saring(); cari.focus(); });

  /* pilihan cepat di meja bar dan menu bernama jalan */
  function barisCepat(ul, nama, ket) {
    nama.forEach(function (n, i) {
      var li = buat('li'), b;
      if (ket) { var t = buat('div'); t.appendChild(buat('b', '', n)); t.appendChild(buat('span', '', ket[i])); li.appendChild(t); b = buat('button', 'tombol tombol--garis-hijau'); }
      else { b = buat('button'); b.appendChild(buat('span', '', n)); }
      b.type = 'button'; b.dataset.menu = n; b.appendChild(buat('span', 'tambah', 'Catat')); b.addEventListener('click', function () { ubah(n, 1); }); li.appendChild(b); ul.appendChild(li);
    });
  }
  barisCepat($('[data-cepat]'), ['Coffee Sejati', 'Klepon', 'Mie Ukong', 'Sate Taichan']);
  barisCepat($('[data-nama]'), ['Ice Black Sutaatmaja', 'Mie Ukong', 'Mie Sutaatmaja'], ['Signature Coffee', 'Signature Main Course', 'Signature Main Course']);

  /* ---------- signature coffee ---------- */
  var GELAS = ['kopi-sejati', 'kopi-sejati', 'kopi-sejati', 'ice-black', 'tiramisu', 'matchaberry', 'fluffy-rose'], daftar = $('[data-andalan]'), tumpuk = $('[data-gelas]'), aktif = -1, gambar = {}, lapis = 1;
  var andalan = $('#andalan'), namaAndalan = MENU[0].isi.map(function (i) { return i.n; });
  GELAS.forEach(function (g, i) {
    if (GELAS.indexOf(g) !== i) return;
    var m = new Image(); m.width = 640; m.height = 800; m.alt = ''; m.loading = 'lazy'; m.src = 'assets/img/gelas/' + g + '.webp'; tumpuk.appendChild(m); gambar[g] = m;
  });
  namaAndalan.forEach(function (n, i) {
    var li = buat('li'), b = buat('button', '', n); b.type = 'button';
    b.addEventListener('click', function () { if (tenang) return pilih(i); var r = andalan.getBoundingClientRect(); geserKe(window.scrollY + r.top + (r.height - window.innerHeight) * (i + .5) / namaAndalan.length, 700); });
    li.appendChild(b); daftar.appendChild(li);
  });
  var catatAndalan = buat('button', 'tombol tombol--putih andalan__catat'); catatAndalan.type = 'button'; $('.andalan__teks').appendChild(catatAndalan);
  catatAndalan.addEventListener('click', function () { ubah(namaAndalan[aktif], 1); catatAndalan.textContent = namaAndalan[aktif] + ' dicatat (' + pesanan[namaAndalan[aktif]] + ')'; });
  function pilih(i) {
    if (i === aktif) return;
    var dulu = aktif; aktif = i;
    $$('button', daftar).forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    catatAndalan.textContent = 'Catat ' + namaAndalan[i];
    if (dulu > -1 && GELAS[dulu] === GELAS[i]) return;
    var m = gambar[GELAS[i]]; m.style.zIndex = ++lapis;
    if (dulu > -1 && !tenang && m.animate) m.animate([{ clipPath: i > dulu ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 650, easing: 'cubic-bezier(.65,0,.2,1)' });
  }
  pilih(0); segarkan();

  /* ---------- navigasi HP ---------- */
  var tombolNav = $('.atas__tombol'), nav = $('#navigasi');
  function tutupNav() { nav.classList.remove('buka'); tombolNav.setAttribute('aria-expanded', 'false'); }
  tombolNav.addEventListener('click', function () { var b = nav.classList.toggle('buka'); tombolNav.setAttribute('aria-expanded', String(b)); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) tutupNav(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('buka')) { tutupNav(); tombolNav.focus(); } });
  document.addEventListener('click', function (e) { if (!e.target.closest('.atas')) tutupNav(); });

  /* ---------- perjalanan ---------- */
  var jalan = $('#perjalanan'), layar = $('.jalan__layar'), kanvas = $('.jalan__kanvas'), dunia = null, siap = false;
  var adegan = {}, denah = $$('.denah button'), posisi = 0, dituju = 0, masuk = 0, mulaiMasuk = 0, angin = 0, waktu = 0, mutu = 1, lambat = 0, bingkai = 0, dahulu = 0, jalanKini = false;
  $$('[data-adegan]').forEach(function (e) { adegan[e.dataset.adegan] = e; });
  var TITIK = { 1: 0, 2: .56, 4: .97 };

  function bacaPosisi() { var r = jalan.getBoundingClientRect(); return jepit(-r.top / Math.max(1, r.height - layar.offsetHeight), 0, 1); }
  var batal = null;
  function geserKe(y, lama) {
    if (batal) batal();
    var a = window.scrollY, t0 = 0, hidup = true, b = Math.abs(y - a);
    function stop() { hidup = false; ['wheel', 'touchstart', 'keydown'].forEach(function (n) { window.removeEventListener(n, stop); }); batal = null; }
    batal = stop; ['wheel', 'touchstart', 'keydown'].forEach(function (n) { window.addEventListener(n, stop, { passive: true }); });
    lama = lama || jepit(b / window.innerHeight * 850, 500, 3600);
    requestAnimationFrame(function maju(t) { if (!hidup) return; t0 = t0 || t; var k = jepit((t - t0) / lama, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; window.scrollTo(0, a + (y - a) * e); if (k < 1) requestAnimationFrame(maju); else stop(); });
  }
  $$('[data-ke]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.dataset.ke;
      if (akar.classList.contains('diam')) { adegan[n].scrollIntoView(); return; }
      geserKe(window.scrollY + jalan.getBoundingClientRect().top + TITIK[n] * (jalan.offsetHeight - layar.offsetHeight));
    });
  });
  function tampak(n, v) { var e = adegan[n]; e.style.setProperty('--tampak', v.toFixed(3)); e.style.visibility = v > .02 ? 'visible' : 'hidden'; }
  function keterangan(p) {
    tampak(1, 1 - halus(.07, .15, p)); tampak(2, halus(.38, .45, p) * (1 - halus(.59, .64, p))); tampak(3, halus(.655, .69, p) * (1 - halus(.78, .82, p))); tampak(4, halus(.88, .945, p));
    var kini = p < .32 ? '1' : p < .86 ? '2' : '4';
    denah.forEach(function (b) { if (b.dataset.ke === kini) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }

  var lajuY = $$('[data-laju]'), dalam = $$('[data-dalam]'), geser = $$('[data-geser]');
  function hias() {
    var H = window.innerHeight, W = window.innerWidth;
    lajuY.forEach(function (e) { var r = e.parentElement.getBoundingClientRect(); if (r.bottom < -400 || r.top > H + 400) return; e.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - H / 2) * +e.dataset.laju).toFixed(1) + 'px,0)' + (e.classList.contains('hias--tempat-1') ? ' scaleX(-1)' : ''); });
    dalam.forEach(function (e) { var r = e.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return; e.style.transform = 'scale(1.16) translate3d(0,' + (jepit((r.top + r.height / 2 - H / 2) / (H + r.height) * 2, -1, 1) * -6.5).toFixed(2) + '%,0)'; });
    geser.forEach(function (e) { var r = e.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return; e.style.transform = 'translate3d(' + (+e.dataset.geser * (r.top + r.height / 2 - H / 2) / H * W * -.05).toFixed(1) + 'px,0,0)'; });
    var a = andalan.getBoundingClientRect(); if (a.top < H && a.bottom > 0) pilih(jepit(Math.floor(-a.top / Math.max(1, a.height - H) * namaAndalan.length), 0, namaAndalan.length - 1));
  }

  function ukur() {
    if (!dunia) return;
    var w = layar.clientWidth, h = layar.clientHeight; dunia.resize(w, h, Math.min(window.devicePixelRatio || 1, w < 760 ? 2 : 1.5) * mutu);
  }
  /* Perangkat lambat: turunkan resolusi kanvas. Kalau tidak menolong (misalnya mode hemat daya 30 fps), kembalikan. */
  var kunci = false, acuan = 0;
  function aturMutu() {
    bingkai = 0;
    if (acuan && lambat > acuan * .88) { mutu = 1; kunci = true; }
    else if (lambat > .0235 && mutu > .55) { acuan = lambat; mutu *= .75; }
    else return;
    ukur(); dunia.draw(posisi, masuk, angin, waktu);
  }
  function putar(t) {
    var dt = Math.min(.05, (t - dahulu) / 1000 || .016), terlihat, bergerak; dahulu = t;
    dituju = bacaPosisi(); var beda = dituju - posisi, sebelum = posisi;
    posisi += beda * (1 - Math.exp(-dt * 9)); if (Math.abs(beda) < .00008) posisi = dituju;
    if (mulaiMasuk) { var k = jepit((t - mulaiMasuk) / 2300, 0, 1); masuk = Math.pow(1 - k, 3); if (k === 1) mulaiMasuk = 0; }
    angin = jepit(angin + Math.abs(posisi - sebelum) * 26, 0, 1) * Math.exp(-dt * .85); if (angin < .012) angin = 0; waktu += dt;
    terlihat = window.scrollY < jalan.offsetTop + jalan.offsetHeight; bergerak = posisi !== dituju || mulaiMasuk || angin > 0;
    keterangan(posisi);
    if (siap && terlihat) {
      dunia.draw(posisi, masuk, angin, waktu);
      if (bergerak && dt < .05) { lambat = lambat * .94 + dt * .06; if (!kunci && ++bingkai > 50) aturMutu(); }
    }
    hias();
    if (bergerak && terlihat) requestAnimationFrame(putar); else jalanKini = false;
  }
  function bangun() { if (!jalanKini) { jalanKini = true; dahulu = performance.now(); requestAnimationFrame(putar); } }

  function diamkan() {
    if (akar.classList.contains('diam')) return;
    akar.classList.add('diam');
    $('.jalan__poster source').srcset = 'assets/adegan/poster-jalan-tegak.webp'; $('.jalan__poster img').src = 'assets/adegan/poster-jalan.webp';
    [['2', 'poster-halaman', 'Halaman Sejati setelah gelap, menghadap pintu kaca.'], ['4', 'poster-bar', 'Meja bar Sejati dengan panel hijau menyala.']].forEach(function (d) {
      var m = new Image(); m.className = 'diam__gambar'; m.width = 1600; m.height = 900; m.alt = d[2]; m.src = 'assets/adegan/' + d[1] + '.webp'; adegan[d[0]].before(m);
    });
    $$('[data-adegan]').forEach(function (e) { e.style.removeProperty('--tampak'); e.style.visibility = ''; });
  }
  if (tenang) diamkan();
  else {
    dunia = window.Dunia ? window.Dunia(kanvas) : null;
    if (!dunia) diamkan();
    else {
      posisi = dituju = bacaPosisi(); ukur(); keterangan(posisi);
      var sedia = location.protocol === 'file:' ? new Promise(function (ok) { var s = buat('script'); s.src = 'js/tekstur.js'; s.onload = s.onerror = ok; document.head.appendChild(s); }) : Promise.resolve();
      sedia.then(function () { return dunia.load(); }).then(function () {
        siap = true; [.3, .6, .75, .95].forEach(function (p) { dunia.draw(p, 0, 0, 0); }); if (bacaPosisi() < .05) { masuk = 1; mulaiMasuk = performance.now() + 60; angin = 1; }
        dunia.draw(posisi, masuk, angin, waktu); kanvas.classList.add('siap'); bangun();
      }).catch(function (e) { console.warn('Adegan tiga dimensi tidak dapat dimuat, memakai gambar diam.', e); diamkan(); });
      dunia.onlost = diamkan;
      var lebar = window.innerWidth, tinggi = layar.clientHeight;
      window.addEventListener('resize', function () { if (window.innerWidth !== lebar || Math.abs(layar.clientHeight - tinggi) > 8) { lebar = window.innerWidth; tinggi = layar.clientHeight; ukur(); } bangun(); });
      if (window.matchMedia('(hover: hover)').matches) layar.addEventListener('pointermove', function (e) { angin = jepit(angin + Math.hypot(e.movementX, e.movementY) * .0009, 0, .7); if (siap) bangun(); });
    }
  }
  if (!tenang) { window.addEventListener('scroll', akar.classList.contains('diam') ? hias : bangun, { passive: true }); hias(); }
  window.__sejati = { atur: function (p, m) { posisi = dituju = p; dunia.draw(p, m || 0, 0, 0); }, info: function () { return { siap: siap, posisi: posisi, mutu: mutu, lambat: lambat, kamera: dunia && dunia.kamera }; } };
})();
