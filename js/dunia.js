/* Adegan pembuka: jalan, halaman, lalu meja bar.
   Semua gambar dipasang sebagai bidang di ruang tiga dimensi (satuan meter), kamera digerakkan scroll. */
(function () {
  'use strict';

  var DIR = 'assets/adegan/';
  var FILES = {
    dinding: 'dinding-jalan', jalan: 'lantai-jalan', belakangS: 'belakang-siang', belakangM: 'belakang-malam',
    pintuS: 'pintu-siang', pintuM: 'pintu-malam', sayapS: 'sayap-siang', sayapM: 'sayap-malam', ujungS: 'ujung-siang', ujungM: 'ujung-malam',
    lantaiS: 'halaman-siang', lantaiM: 'halaman-malam', kananS: 'kanan-siang', kananM: 'kanan-malam', bar: 'bar', meja: 'meja-bar', beringin: 'pohon-jalan',
    pohon: 'pohon-halaman', pohon2: 'pohon-halaman-2', mobil1: 'mobil-putih', mobil2: 'mobil-hitam',
    kursiS: 'kursi-siang', kursiM: 'kursi-malam', mejaS: 'meja-siang', mejaM: 'meja-malam', pot: 'pot',
    atapLantai: 'atap-lantai', atapBelakang: 'atap-belakang', atapSamping: 'atap-samping', atapLangit: 'atap-langit'
  };

  var VS = '#version 300 es\nin vec2 a;uniform mat4 M;uniform vec3 O,U,V;uniform vec4 S;out vec2 q,t;out float d;' +
    'void main(){q=a;t=vec2(mix(S.x,S.z,a.x),mix(S.y,S.w,a.y));vec4 p=M*vec4(O+a.x*U+a.y*V,1.);d=p.w;gl_Position=p;}';
  var FS = '#version 300 es\nprecision highp float;in vec2 q,t;in float d;out vec4 o;uniform sampler2D A,B;uniform int K;uniform float n,m,al,T,W;uniform vec3 C;uniform vec2 F;' +
    'vec4 tx(sampler2D s,vec2 u){return texture(s,u);}' +
    'void main(){vec4 c;' +
    'if(K==0){vec2 u=t;if(W!=0.){float h=W>0.?q.y*q.y:(1.-q.y);u+=abs(W)*h*vec2(sin(T*1.7+q.y*7.)+.5*sin(T*2.9+q.x*11.),.6*sin(T*2.1+q.x*9.));}c=tx(A,u);if(m>0.)c=mix(c,tx(B,u),m);c.rgb*=C;}' +
    /* langit */
    'else if(K==1){vec3 s=mix(vec3(.955,.975,.96),vec3(.70,.835,.86),smoothstep(.42,1.,q.y));vec3 g=mix(vec3(.085,.165,.135),vec3(.022,.060,.052),smoothstep(.45,1.,q.y));c=vec4(mix(s,g,n),1.);}' +
    /* daun pintu kaca */
    'else if(K==2){vec2 p=q*F;vec2 e=min(p,F-p);float b=min(e.x,e.y);float fr=1.-smoothstep(.058,.062,b);fr=max(fr,1.-smoothstep(.010,.014,abs(p.y-1.02)));' +
    'float hx=m>.5?p.x-.13:F.x-p.x-.13;float hd=(1.-smoothstep(.014,.018,abs(hx)))*(1.-smoothstep(.29,.30,abs(p.y-1.12)));' +
    'float gl=smoothstep(.0,.05,sin((p.x*.75+p.y*.5)*3.1+1.1)-.55)*.10+.05;vec3 g=mix(vec3(.80,.90,.87),vec3(.62,.80,.74),n);float ga=mix(.42,.16,n)+gl;c=vec4(g*ga,ga);c=mix(c,vec4(.035,.042,.038,1.),fr);c=mix(c,vec4(.62,.66,.63,1.),hd);}' +
    /* lantai dalam */
    'else if(K==3){vec3 g=mix(vec3(.30,.25,.19),vec3(.52,.44,.33),smoothstep(0.,1.,q.y));c=vec4(g,1.);}' +
    'else c=vec4(C,1.);' +
    'c*=al*smoothstep(.12,.7,d);o=c;}';

  function mul(a, b) {
    var r = new Float32Array(16), i, j, k, s;
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; }
    return r;
  }
  function camera(c, aspect) {
    var f = 1 / Math.tan(c.fov * Math.PI / 360), n = 0.05, z = 90, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cx = Math.cos(c.pitch), sx = Math.sin(c.pitch);
    var P = [f / aspect, 0, 0, 0, 0, f, 0, 0, -(c.gx || 0), -(c.gy || 0), (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0];
    /* yaw positif = menoleh ke kiri, pitch positif = mendongak */
    var R = [cy, sx * sy, cx * sy, 0, 0, cx, -sx, 0, -sy, sx * cy, cx * cy, 0, 0, 0, 0, 1];
    var T = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -c.x, -c.y, -c.z, 1];
    return mul(P, mul(R, T));
  }

  /* Interpolasi halus tanpa melewati titik kunci */
  function track(ts, vs) {
    var n = ts.length, m = [], dl = [], i;
    for (i = 0; i < n - 1; i++) dl.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
    m.push(0);
    for (i = 1; i < n - 1; i++) m.push(dl[i - 1] * dl[i] <= 0 ? 0 : 2 * dl[i - 1] * dl[i] / (dl[i - 1] + dl[i]));
    m.push(0);
    return function (t) {
      if (t <= ts[0]) return vs[0];
      if (t >= ts[n - 1]) return vs[n - 1];
      for (i = 0; t > ts[i + 1]; i++);
      var h = ts[i + 1] - ts[i], s = (t - ts[i]) / h, s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * vs[i] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * vs[i + 1] + (s3 - s2) * h * m[i + 1];
    };
  }
  function step(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  /* Bangunannya berbentuk L dari kiri: sayap kiri (x = -2.4), dinding serong 45 derajat berisi pintu kaca,
     lalu dinding belakang (z = 0). Titik di sekitar pintu dan meja bar ditulis dalam koordinat pintu:
     a ke kanan sepanjang dinding serong, b menjauh dari dinding ke arah halaman. */
  var PX = -1, PZ = 1.4, MIRING = Math.PI / 4, R2 = Math.SQRT1_2;
  function pintu(a, y, b) { return [PX + (a + b) * R2, y, PZ + (b - a) * R2]; }

  /* p: gerbang di .28, menoleh ke area beratap di .35, halaman .47-.57, di depan pintu .66, pintu terbuka .69-.81, bar .92 */
  var KT = [0, .28, .35, .47, .57, .66, .74, .92];
  function path(portrait) {
    var k = portrait, d1 = pintu(0, 0, lerp(6.3, 6.9, k)), d2 = pintu(0, 0, lerp(5.7, 6.2, k)), d3 = pintu(.3 * k, 0, -.6);
    return {
      x: track(KT, [lerp(4.15, 3.5, k), lerp(4.35, 4.3, k), 4.3, lerp(4.25, 4.05, k), lerp(4.1, 3.9, k), d1[0], d2[0], d3[0]]),
      y: track(KT, [1.8, 1.6, 1.6, 1.6, 1.55, 1.55, 1.55, 1.55]),
      z: track(KT, [25, 13, 11.4, 10.2, 8.3, d1[2], d2[2], d3[2]]),
      /* menoleh ke kanan ke area beratap, lalu ke sayap kiri, baru ke pintu; di layar tegak putarannya lebih lebar karena pandangannya sempit */
      yaw: track(KT, [0, lerp(-.06, -.18, k), lerp(-.26, -.70, k), lerp(.34, .50, k), lerp(.52, .90, k), MIRING, MIRING, MIRING]),
      pitch: track(KT, [lerp(.075, .06, k), .02, .02, .02, .03, .03, .03, 0]),
      fov: track(KT, [lerp(43, 60, k), lerp(48, 62, k), lerp(51, 64, k), lerp(52, 64, k), lerp(51, 62, k), lerp(50, 60, k), lerp(50, 58, k), lerp(44.8, 56, k)]),
      /* geser lensa ke atas di layar tegak, supaya papan teks di bawah tidak menutupi adegan */
      gy: track(KT, [.32 * k, .1 * k, .12 * k, .14 * k, .16 * k, .16 * k, .12 * k, .46 * k])
    };
  }

  /* Letak meja (x, z) sesuai denah: halaman kerikil, lalu area beratap hitam di kanan jalan setapak */
  var MEJA_HALAMAN = [[-5, 8.9], [-3, 8.9], [-1, 8.9], [1, 8.9], [-5, 10.75], [-3, 10.75], [-1, 10.75], [1, 10.75], [-1.35, 6.7], [1.5, 6.7], [-1.5, 4.6]];
  var MEJA_ATAP = [[8.7, 6.1], [10.6, 6.1], [12.5, 6.1], [8.7, 8.2], [10.6, 8.2], [12.5, 8.2], [8.7, 10.3], [10.6, 10.3], [12.5, 10.3]];

  /* ---------- gambar yang memakai huruf ---------- */
  var MARK = 'M0 0H65V23H34L65 42.5V70L12 38C4 33 0 26 0 18ZM0 46H23.5V70H0Z';
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function wordmark(color, h) {
    var c = sheet(Math.round(h * 4.72), h), g = c.getContext('2d');
    g.font = '700 ' + h * 1.40 + 'px Poppins, "Segoe UI", sans-serif'; g.fillStyle = color; g.textBaseline = 'alphabetic';
    var w = g.measureText('SEJATI').width; g.setTransform(c.width / w * .985, 0, 0, 1, c.width * .006, 0); g.fillText('SEJATI', 0, h * .985);
    return c;
  }
  function board(text) {
    var c = sheet(384, 224), g = c.getContext('2d');
    g.fillStyle = '#015332'; g.fillRect(0, 0, 384, 224); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(15, 15, 354, 194);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 92px Poppins, "Segoe UI", sans-serif'; g.fillText(text, 192, 144);
    return c;
  }
  function lampbox() {
    var c = sheet(256, 256), g = c.getContext('2d');
    g.fillStyle = '#015332'; g.fillRect(0, 0, 256, 256); g.translate(66, 61); g.scale(1.9, 1.9); g.fillStyle = '#fff'; g.fill(new Path2D(MARK));
    return c;
  }

  function Dunia(canvas) {
    var gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    var tex = {}, U = {}, prog, self = {}, size = { w: 0, h: 0 }, portrait = 0, route = path(0), dead = false;

    function build() {
      prog = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (s) {
        var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
        gl.attachShader(prog, h);
      });
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      ['M', 'O', 'U', 'V', 'S', 'A', 'B', 'K', 'n', 'm', 'al', 'T', 'W', 'C', 'F'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    function upload(name, img) {
      var t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic');
      gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      tex[name] = t;
    }
    function picture(src) {
      return new Promise(function (ok, no) { var i = new Image(); i.decoding = 'async'; i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { ok(i); }, function () { ok(i); }); }; i.onerror = function () { no(new Error('gagal memuat ' + src.slice(0, 80))); }; i.src = src; });
    }

    self.load = function () {
      build();
      var local = window.TEKSTUR || {}, fonts = document.fonts ? document.fonts.load('700 80px Poppins', 'SEJATI').catch(function () {}) : Promise.resolve();
      var jobs = Object.keys(FILES).map(function (k) { return picture(local[FILES[k]] || DIR + FILES[k] + '.webp').then(function (i) { upload(k, i); }); });
      return Promise.all(jobs.concat([fonts])).then(function () {
        upload('nama', wordmark('#015332', 360)); upload('namaKecil', wordmark('#015332', 120));
        upload('tutup', board('Tutup')); upload('buka', board('Buka')); upload('kotak', lampbox());
      });
    };
    self.resize = function (w, h, dpr) {
      size.w = w; size.h = h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      portrait = Math.max(0, Math.min(1, (1.25 - w / h) / .6)); route = path(portrait);
    };

    function quad(o, u, v, opt) {
      opt = opt || {};
      gl.uniform3fv(U.O, o); gl.uniform3fv(U.U, u); gl.uniform3fv(U.V, v);
      gl.uniform4fv(U.S, opt.uv || [0, 0, 1, 1]); gl.uniform1i(U.K, opt.kind || 0); gl.uniform1f(U.al, opt.alpha === undefined ? 1 : opt.alpha);
      gl.uniform3fv(U.C, opt.tint || [1, 1, 1]); gl.uniform1f(U.W, opt.sway || 0); gl.uniform1f(U.m, opt.mix || 0); gl.uniform2fv(U.F, opt.size || [1, 1]);
      if (opt.a) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[opt.a]); }
      if (opt.b) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[opt.b]); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    /* bidang tegak menghadap jalan: pusat x, dasar y, lebar, tinggi */
    function stand(x, y, z, w, h, opt) { quad([x - w / 2, y, z], [w, 0, 0], [0, h, 0], opt); }
    /* bidang tegak yang selalu menghadap kamera */
    var hx = 1, hz = 0;
    function hadap(x, y, z, w, h, opt) { quad([x - w / 2 * hx, y, z - w / 2 * hz], [w * hx, 0, w * hz], [0, h, 0], opt); }
    /* bidang sejajar dinding pintu, memakai koordinat pintu */
    function serong(a, y, b, w, h, opt) { quad(pintu(a, y, b), [w * R2, 0, -w * R2], [0, h, 0], opt); }

    /* Meja dengan empat kursi. Gambarnya berisi sepuluh arah pandang (0 sampai 90 derajat); arah lain didapat dengan
       mencerminkannya, dan dua gambar yang berdekatan dilebur sebentar supaya meja tampak ikut berputar. */
    function meja(taruh, c, m, i, n, terang) {
      var a = Math.atan2(m[0] - c.x, c.z - m[1]) + ((i * 7) % 5 - 2) * .05, cermin = false;
      a = ((a % Math.PI) + Math.PI) % Math.PI;
      if (a > Math.PI / 2) { a = Math.PI - a; cermin = true; }
      var f = a / (Math.PI / 2) * 9, j = Math.min(8, Math.floor(f)), lebur = step(.38, .62, f - j), t = [terang, terang, terang];
      [[j, 1], [j + 1, lebur]].forEach(function (g, u) {
        if (u ? lebur <= 0 : lebur >= 1) return;
        var x0 = g[0] % 2 * .5 + .002, x1 = x0 + .496, y0 = Math.floor(g[0] / 2) * .2 + .002, y1 = y0 + .196;
        taruh([m[0], 0, m[1], -u * .001], -.45, 2.8, 1.505, { a: 'mejaS', b: 'mejaM', mix: n, tint: t, alpha: u ? lebur : 1, uv: cermin ? [x1, y0, x0, y1] : [x0, y0, x1, y1] });
      });
    }
    /* Area duduk beratap hitam di kanan jalan setapak: x 7.2 sampai 13.74, z 4.96 sampai 11.76, atap rata di 2.75 meter */
    function atap(c, n) {
      var g = lerp(1, .22, n), t = [g, lerp(1, .26, n), lerp(1, .25, n)], h = [lerp(.05, .012, n), lerp(.054, .018, n), lerp(.052, .016, n)];
      quad([7.2, 0, 11.76], [6.54, 0, 0], [0, 0, -6.8], { a: 'atapLantai', tint: t });
      quad([7.2, 0, 4.96], [6.54, 0, 0], [0, 2.75, 0], { a: 'atapBelakang', tint: t });
      quad([13.74, 0, 4.96], [0, 0, 6.8], [0, 2.75, 0], { a: 'atapSamping', tint: t });
      quad([6.95, 2.75, 11.9], [7.05, 0, 0], [0, 0, -7.2], { a: 'atapLangit', tint: t });
      quad([6.95, 2.72, 4.7], [0, 0, 7.2], [0, .26, 0], { kind: 4, tint: h });
      if (c.z > 11.9) quad([6.95, 2.72, 11.9], [7.05, 0, 0], [0, .26, 0], { kind: 4, tint: [h[0] * .8, h[1] * .8, h[2] * .8] });
    }

    /* p: posisi scroll 0..1, masuk: 1 saat halaman baru dibuka lalu turun ke 0, angin: 0..1, waktu dalam detik */
    self.draw = function (p, masuk, angin, waktu) {
      if (dead) return;
      var c = { x: route.x(p), y: route.y(p), z: route.z(p), yaw: route.yaw(p), pitch: route.pitch(p), fov: route.fov(p), gy: route.gy(p) * (size.w > 700 ? .6 : 1) };
      var asp = size.w / size.h, n = step(.36, .62, p), buka = step(.69, .81, p), k = portrait;
      if (asp > 2.05) c.fov = 2 * Math.atan(Math.tan(c.fov * Math.PI / 360) * 2.05 / asp) * 180 / Math.PI;
      c.z += masuk * 1.6; c.y += masuk * .25;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniformMatrix4fv(U.M, false, new Float32Array([2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, -1, -1, 0, 1]));
      gl.uniform1f(U.n, n); gl.uniform1f(U.T, waktu);
      quad([0, 0, 0], [1, 0, 0], [0, 1, 0], { kind: 1 });
      gl.uniformMatrix4fv(U.M, false, camera(c, asp));

      var hijau = [lerp(.94, .30, n), lerp(1, .50, n), lerp(.93, .34, n)], jauh = [lerp(1, .13, n), lerp(1.04, .25, n), lerp(1, .19, n)], w = angin;
      hx = Math.cos(c.yaw); hz = -Math.sin(c.yaw);
      /* jarak kamera ke dinding pintu, negatif bila sudah di dalam */
      var luar = (c.x - PX + c.z - PZ) * R2;
      /* nama besar dan pohon di belakang bangunan */
      if (p < .36) {
        var half = Math.tan(c.fov * Math.PI / 360) * 28 * asp, nw = Math.min(27, half * lerp(1.0, 1.16, k)), nh = nw / 4.72, nx = c.x + half * lerp(.14, .36, k);
        stand(nx, lerp(3.7, 3.95, k), -3, nw, nh, { a: 'nama', alpha: 1 - step(lerp(.17, .10, k), lerp(.28, .21, k), p) });
      }
      if (luar > 0) {
        hadap(-13.5, 1.2, .5, 8.6, 8.4, { a: 'pohon', tint: jauh, sway: w * .003 });
        hadap(-6.2, 1.2, -6.5, 8.2, 8.6, { a: 'pohon2', tint: jauh, sway: w * .003 });
        hadap(11.6, .6, -6, 8.6, 8.2, { a: 'pohon', tint: jauh, sway: w * .003 });
        hadap(2.6, 1.0, -7.5, 6.4, 6.6, { a: 'pohon2', tint: jauh, sway: w * .003 });
      }
      /* ruang dalam: dinding bar, lantai, meja bar */
      {
        /* dari dekat, tepi gambar diteruskan supaya sudut pandang lebar tetap tertutup */
        if (luar > 2) serong(-4.2, -.4, -5.3, 8.4, 4.2, { a: 'bar' });
        else serong(-9, -.4, -5.3, 18, 9.4, { a: 'bar', uv: [-.5714, 0, 1.5714, 2.238] });
        quad(pintu(-9, 0, -.2), [18 * R2, 0, -18 * R2], [-5.1 * R2, 0, -5.1 * R2], { kind: 3 });
        serong(-4.468, 0, -3.1, 8.936, 2.747, { a: 'meja', uv: [-.5, -.2296, 1.5, 1] });
        /* daun pintu bergeser ke balik dinding */
        if (luar > -.1) {
          var g = buka * .97;
          serong(-1 - g, 0, -.13, 1.02, 2.29, { kind: 2, size: [1.02, 2.29], mix: 0 });
          serong(-.02 + g, 0, -.10, 1.02, 2.29, { kind: 2, size: [1.02, 2.29], mix: 1 });
          /* papan kecil di kaca: berputar dari Tutup ke Buka */
          var r = step(.615, .675, p) * Math.PI, cw = Math.cos(r) * .5;
          serong(.5 + g - Math.abs(cw) / 2, 1.32, -.06, Math.abs(cw), .29, { a: cw > 0 ? 'tutup' : 'buka' });
        }
      }
      if (luar > 0) {
        /* halaman dan dinding-dindingnya */
        quad([-6.2, 0, 12], [13.4, 0, 0], [0, 0, -12], { a: 'lantaiS', b: 'lantaiM', mix: n });
        quad([7.2, 0, 0], [0, 0, 4.96], [0, 2.1, 0], { a: 'kananS', b: 'kananM', mix: n, uv: [0, .02, .94, 1] });
        atap(c, n);
        quad([.4, 0, 0], [6.8, 0, 0], [0, 3.6, 0], { a: 'belakangS', b: 'belakangM', mix: n, uv: [0, .02, 1, 1] });
        serong(-1.98, 0, 0, 3.96, 3.6, { a: 'pintuS', b: 'pintuM', mix: n, uv: [0, .02, 1, 1] });
        quad([-2.4, 0, 7.6], [0, 0, -4.8], [0, 3.6, 0], { a: 'sayapS', b: 'sayapM', mix: n, uv: [0, .02, 1, 1] });
        if (c.z > 7.6) quad([-6.2, 0, 7.6], [3.8, 0, 0], [0, 3.6, 0], { a: 'ujungS', b: 'ujungM', mix: n });
        /* papan lampu logo, menonjol dari dinding sayap di dekat pintu */
        if (c.z > 3.5) {
          quad([-1.82, 2.2, 3.36], [0, 0, -.14], [0, .58, 0], { kind: 4, tint: [.004, .2, .115] });
          stand(-2.11, 2.2, 3.36, .58, .58, { a: 'kotak' });
        }
        /* isi halaman, digambar dari yang terjauh */
        var pt = [lerp(1, .5, n), lerp(1, .46, n), lerp(1, .36, n)], isi = [], fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
        var taruh = function (o, y, lebar, tinggi, opt) { isi.push([(o[0] - c.x) * fx + (o[2] - c.z) * fz + (o[3] || 0), o, y, lebar, tinggi, opt]); };
        [[pintu(-1.44, 0, .5), .62], [pintu(1.44, 0, .5), .58], [[3.85, 0, .45], .66], [[6.55, 0, 1.4], .8]].forEach(function (s) { taruh(s[0], 0, s[1] * 1.5, s[1] * 1.875, { a: 'pot', tint: pt, sway: w * .004 }); });
        taruh([2.3, 0, .62], -.12, 2.4, 1.2, { a: 'kursiS', b: 'kursiM', mix: n });
        MEJA_HALAMAN.forEach(function (m, i) { meja(taruh, c, m, i, n, 1); });
        MEJA_ATAP.forEach(function (m, i) { meja(taruh, c, m, i + 3, 0, lerp(.62, .16, n)); });
        [5, 8.2, 11.5].forEach(function (z) { taruh([7.08, 0, z], 0, .1, 2.75, { kind: 4, tint: [lerp(.085, .02, n), lerp(.09, .026, n), lerp(.088, .024, n)] }); });
        /* pohon di dekat kamera memudar begitu batangnya keluar dari layar, supaya tidak tersisa daun yang menggantung sendiri */
        [[2.64, 2.28, 4.0, 3.92, 'pohon'], [.06, 5.57, 3.7, 3.62, 'pohon2']].forEach(function (t) {
          var dx = t[0] - c.x, dz = t[1] - c.z, d = dx * fx + dz * fz, tepi = Math.abs(dx * hx + dz * hz) / (Math.max(d, .1) * Math.tan(c.fov * Math.PI / 360) * asp);
          var pudar = 1 - step(.96, 1.08, tepi) * (1 - step(5, 7, d));
          if (pudar > 0) taruh([t[0], 0, t[1]], 0, t[2], t[3], { a: t[4], tint: hijau, sway: w * .005, alpha: pudar });
        });
        isi.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (s) { if (s[0] > 0) hadap(s[1][0], s[2], s[1][2], s[3], s[4], s[5]); });
      }
      if (c.z > 11.5) {
        /* jalan */
        quad([-10, 0, 24], [32, 0, 0], [0, 0, -12], { a: 'jalan' });
        quad([-40, 0, 34], [90, 0, 0], [0, 0, -10], { a: 'jalan', uv: [.02, .04, .98, .2] });
        quad([-26, 0, 24], [16, 0, 0], [0, 0, -12], { a: 'jalan', uv: [.5, 0, 0, 1] });
        quad([22, 0, 24], [16, 0, 0], [0, 0, -12], { a: 'jalan', uv: [1, 0, .5, 1] });
        quad([-26, 0, 12], [16, 0, 0], [0, 5.5, 0], { a: 'dinding', uv: [.115, .02, 0, 1] });
        quad([-10, 0, 12], [32, 0, 0], [0, 5.5, 0], { a: 'dinding', uv: [0, .02, 1, 1] });
        stand(lerp(-3.75, 1.42, k), lerp(2.0, 1.35, k), 12.05, lerp(1.7, .95, k), lerp(1.7, .95, k) / 4.72, { a: 'namaKecil' });
        stand(-2.7, -.8, 14.4, 4.8, 2.7, { a: 'mobil1' });
        stand(9.9, -.8, 14.4, 4.8, 2.7, { a: 'mobil2' });
        stand(lerp(.75, .85, k), 0, 15.2, 4.9, 8.17, { a: 'beringin', sway: w * .0035 });
      }
      self.kamera = c; self.malam = n; self.terbuka = buka;
    };

    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; if (self.onlost) self.onlost(); });
    return self;
  }
  window.Dunia = Dunia;
})();
