/* Sanad — minimal QR encoder (byte mode, versions 1-15) */
(function (g) {
const TB={1:{L:[7,1,19,0,0],M:[10,1,16,0,0],Q:[13,1,13,0,0],H:[17,1,9,0,0],},2:{L:[10,1,34,0,0],M:[16,1,28,0,0],Q:[22,1,22,0,0],H:[28,1,16,0,0],},3:{L:[15,1,55,0,0],M:[26,1,44,0,0],Q:[18,2,17,0,0],H:[22,2,13,0,0],},4:{L:[20,1,80,0,0],M:[18,2,32,0,0],Q:[26,2,24,0,0],H:[16,4,9,0,0],},5:{L:[26,1,108,0,0],M:[24,2,43,0,0],Q:[18,2,15,2,16],H:[22,2,11,2,12],},6:{L:[18,2,68,0,0],M:[16,4,27,0,0],Q:[24,4,19,0,0],H:[28,4,15,0,0],},7:{L:[20,2,78,0,0],M:[18,4,31,0,0],Q:[18,2,14,4,15],H:[26,4,13,1,14],},8:{L:[24,2,97,0,0],M:[22,2,38,2,39],Q:[22,4,18,2,19],H:[26,4,14,2,15],},9:{L:[30,2,116,0,0],M:[22,3,36,2,37],Q:[20,4,16,4,17],H:[24,4,12,4,13],},10:{L:[18,2,68,2,69],M:[26,4,43,1,44],Q:[24,6,19,2,20],H:[28,6,15,2,16],},11:{L:[20,4,81,0,0],M:[30,1,50,4,51],Q:[28,4,22,4,23],H:[24,3,12,8,13],},12:{L:[24,2,92,2,93],M:[22,6,36,2,37],Q:[26,4,20,6,21],H:[28,7,14,4,15],},13:{L:[26,4,107,0,0],M:[22,8,37,1,38],Q:[24,8,20,4,21],H:[22,12,11,4,12],},14:{L:[30,3,115,1,116],M:[24,4,40,5,41],Q:[20,11,16,5,17],H:[24,11,12,5,13],},15:{L:[22,5,87,1,88],M:[24,5,41,5,42],Q:[30,5,24,7,25],H:[24,11,12,7,13],},};var EXP = new Uint8Array(512), LOG = new Uint8Array(256);
(function () { var x = 1; for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = (x << 1) ^ ((x & 0x80) ? 0x11d : 0); } for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255]; })();
function mul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
function genPoly(n) { var p = [1]; for (var i = 0; i < n; i++) { var q = new Array(p.length + 1).fill(0); for (var j = 0; j < p.length; j++) { q[j] ^= p[j]; q[j + 1] ^= mul(p[j], EXP[i]); } p = q; } return p; }
function rsEcc(data, n) { var gp = genPoly(n), r = data.concat(new Array(n).fill(0)); for (var i = 0; i < data.length; i++) { var f = r[i]; if (!f) continue; for (var j = 0; j < gp.length; j++) r[i + j] ^= mul(gp[j], f); } return r.slice(data.length); }
var ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50], 11: [6, 30, 54], 12: [6, 32, 58], 13: [6, 34, 62], 14: [6, 26, 46, 66], 15: [6, 26, 48, 70] };
var ECB = { L: 1, M: 0, Q: 3, H: 2 };
function utf8(s) {
  if (g.TextEncoder) return new TextEncoder().encode(s);
  var out = [], i, c;
  for (i = 0; i < s.length; i++) {
    c = s.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) { out.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
    else { out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
  }
  return new Uint8Array(out);
}
function cap(v, lv) { var t = TB[v][lv]; return t[1] * t[2] + t[3] * t[4]; }
function encode(text, level, forceV, forceMask) {
  level = level || 'M';
  var bytes = utf8(text), v, i;
  for (v = 1; v <= 15; v++) {
    var cc = v < 10 ? 8 : 16;
    if (4 + cc + 8 * bytes.length <= 8 * cap(v, level)) break;
  }
  if (forceV) v = forceV;
  if (v > 15) throw new Error('qr: too long');
  var ccBits = v < 10 ? 8 : 16, total = cap(v, level), bits = [];
  function push(val, n) { for (var k = n - 1; k >= 0; k--) bits.push((val >>> k) & 1); }
  push(4, 4); push(bytes.length, ccBits);
  for (i = 0; i < bytes.length; i++) push(bytes[i], 8);
  var maxBits = total * 8;
  for (i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  var data = [];
  for (i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }
  for (var pad = 0xEC; data.length < total; pad ^= 0xEC ^ 0x11) data.push(pad);
  var t = TB[v][level], eccLen = t[0], n1 = t[1], d1 = t[2], n2 = t[3], d2 = t[4];
  var blocks = [], pos = 0, bI;
  for (bI = 0; bI < n1; bI++) { blocks.push(data.slice(pos, pos + d1)); pos += d1; }
  for (bI = 0; bI < n2; bI++) { blocks.push(data.slice(pos, pos + d2)); pos += d2; }
  var eccs = blocks.map(function (bl) { return rsEcc(bl, eccLen); });
  var out = [], maxD = Math.max(d1, d2);
  for (i = 0; i < maxD; i++) for (bI = 0; bI < blocks.length; bI++) if (i < blocks[bI].length) out.push(blocks[bI][i]);
  for (i = 0; i < eccLen; i++) for (bI = 0; bI < eccs.length; bI++) out.push(eccs[bI][i]);
  return { v: v, level: level, codewords: out, mask: forceMask };
}
function build(text, level, forceV, forceMask) {
  var e = encode(text, level, forceV, forceMask), v = e.v, size = 17 + 4 * v;
  var m = [], fn = [], r, c;
  for (r = 0; r < size; r++) { m.push(new Array(size).fill(0)); fn.push(new Array(size).fill(false)); }
  function set(x, y, dark) { m[y][x] = dark ? 1 : 0; fn[y][x] = true; }
  // timing
  for (var i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  // finders + separators
  function finder(cx, cy) {
    for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
      var x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= size || y >= size) continue;
      var d = Math.max(Math.abs(dx), Math.abs(dy));
      set(x, y, d !== 2 && d !== 4);
    }
  }
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  // alignment
  var ap = ALIGN[v], last = ap.length - 1;
  for (var a = 0; a < ap.length; a++) for (var b = 0; b < ap.length; b++) {
    if ((a === 0 && b === 0) || (a === 0 && b === last) || (a === last && b === 0)) continue;
    var cx = ap[a], cy = ap[b];
    for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) set(cx + dx2, cy + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
  }
  function fmt(mask) {
    var data = (ECB[level] << 3) | mask, rem = data << 10, i2;
    for (i2 = 14; i2 >= 10; i2--) if ((rem >>> i2) & 1) rem ^= 0x537 << (i2 - 10);
    var bits = ((data << 10) | rem) ^ 0x5412;
    function bit(n) { return (bits >>> n) & 1; }
    for (i2 = 0; i2 <= 5; i2++) set(8, i2, bit(i2));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (i2 = 9; i2 < 15; i2++) set(14 - i2, 8, bit(i2));
    for (i2 = 0; i2 < 8; i2++) set(size - 1 - i2, 8, bit(i2));
    for (i2 = 8; i2 < 15; i2++) set(8, size - 15 + i2, bit(i2));
    set(8, size - 8, true);
  }
  fmt(0);
  if (v >= 7) {
    var rem2 = v << 12, j;
    for (j = 17; j >= 12; j--) if ((rem2 >>> j) & 1) rem2 ^= 0x1f25 << (j - 12);
    var vb = (v << 12) | rem2;
    for (j = 0; j < 18; j++) {
      var bitv = (vb >>> j) & 1, aa = size - 11 + (j % 3), bb = Math.floor(j / 3);
      set(aa, bb, bitv); set(bb, aa, bitv);
    }
  }
  // data
  var idx = 0, totalBits = e.codewords.length * 8;
  for (var right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (var vert = 0; vert < size; vert++) {
      for (var jj = 0; jj < 2; jj++) {
        var x = right - jj, upward = ((right + 1) & 2) === 0, y = upward ? size - 1 - vert : vert;
        if (!fn[y][x] && idx < totalBits) {
          m[y][x] = (e.codewords[idx >>> 3] >>> (7 - (idx & 7))) & 1;
          idx++;
        }
      }
    }
  }
  var mask = (forceMask === undefined || forceMask === null) ? bestMask(m, fn, size, level) : forceMask;
  for (r = 0; r < size; r++) for (c = 0; c < size; c++) if (!fn[r][c] && masked(mask, c, r)) m[r][c] ^= 1;
  fmt(mask);
  return { size: size, version: v, mask: mask, modules: m };
}
function masked(mask, x, y) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return (x * y) % 2 + (x * y) % 3 === 0;
    case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
    default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
  }
}
function penalty(m, size) {
  var p = 0, r, c, run, i;
  for (r = 0; r < size; r++) { run = 1; for (c = 1; c < size; c++) { if (m[r][c] === m[r][c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
  for (c = 0; c < size; c++) { run = 1; for (r = 1; r < size; r++) { if (m[r][c] === m[r - 1][c]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
  for (r = 0; r < size - 1; r++) for (c = 0; c < size - 1; c++) { var v = m[r][c]; if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) p += 3; }
  for (r = 0; r < size; r++) for (c = 0; c < size - 6; c++) {
    var s = ''; for (i = 0; i < 7; i++) s += m[r][c + i];
    if (s === '1011101') p += 40;
  }
  for (c = 0; c < size; c++) for (r = 0; r < size - 6; r++) {
    var s2 = ''; for (i = 0; i < 7; i++) s2 += m[r + i][c];
    if (s2 === '1011101') p += 40;
  }
  var dark = 0; for (r = 0; r < size; r++) for (c = 0; c < size; c++) dark += m[r][c];
  p += Math.floor(Math.abs(dark * 100 / (size * size) - 50) / 5) * 10;
  return p;
}
function bestMask(m, fn, size, level) {
  var best = 0, bestP = Infinity;
  for (var k = 0; k < 8; k++) {
    var tmp = m.map(function (row) { return row.slice(); });
    for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) if (!fn[r][c] && masked(k, c, r)) tmp[r][c] ^= 1;
    var p = penalty(tmp, size);
    if (p < bestP) { bestP = p; best = k; }
  }
  return best;
}
function svg(text, opts) {
  opts = opts || {};
  var q = build(text, opts.level || 'M', opts.version || null, opts.mask === undefined ? null : opts.mask);
  var quiet = opts.quiet === undefined ? 2 : opts.quiet, dim = q.size + quiet * 2;
  var path = '';
  for (var r = 0; r < q.size; r++) for (var c = 0; c < q.size; c++) if (q.modules[r][c]) path += 'M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z';
  var px = opts.size || 240;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + ' ' + dim + '" width="' + px + '" height="' + px + '" shape-rendering="crispEdges"><rect width="' + dim + '" height="' + dim + '" fill="#fff"/><path d="' + path + '" fill="#000"/></svg>';
}
g.SanadQR = { build: build, svg: svg, matrix: function (t, l, v, mk) { return build(t, l, v, mk).modules; } };
})(typeof window !== 'undefined' ? window : globalThis);
