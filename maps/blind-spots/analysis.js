/* Line-of-sight coverage on a terrain grid. Shared by the page and the offline check.
   Cell (c, r) is the square [c, c+1) x [r, r+1) in pixel space; row 0 is north. */
(function (G) {
  'use strict';
  var R_EFF = 6371000 * 4 / 3; // effective Earth radius, standard refraction (k = 4/3)
  var OPBIT = { C: 1, V: 2, N: 4 };

  function makeGrid(meta, elev) {
    var w = meta.w, h = meta.h, world = meta.world, x0 = meta.x0, y0 = meta.y0;
    var z = new Float32Array(w * h), land = new Uint8Array(w * h);
    for (var i = 0; i < w * h; i++) { z[i] = elev[i] > 0 ? elev[i] : 0; land[i] = elev[i] > 0 ? 1 : 0; }
    return {
      w: w, h: h, cell: meta.cell, elev: elev, z: z, land: land,
      px: function (lon) { return (lon + 180) / 360 * world - x0; },
      py: function (lat) { var r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * world - y0; },
      lon: function (px) { return (px + x0) / world * 360 - 180; },
      lat: function (py) { var n = Math.PI * (1 - 2 * (py + y0) / world); return Math.atan(Math.sinh(n)) * 180 / Math.PI; }
    };
  }

  // Radial sweep from cell (ix, iy). Observer hObs metres above ground, target hTgt metres above ground.
  // Sets `bit` in out[] for every cell within rangeM that the observer can see. Returns cells marked.
  function viewshed(g, ix, iy, hObs, hTgt, rangeM, out, bit) {
    var w = g.w, h = g.h, cell = g.cell, z = g.z;
    if (ix < 0 || iy < 0 || ix >= w || iy >= h) return 0;
    var z0 = z[iy * w + ix] + hObs;
    var Rc = Math.ceil(rangeM / cell), r2max = (rangeM / cell) * (rangeM / cell), n = 0;
    if (!(out[iy * w + ix] & bit)) { out[iy * w + ix] |= bit; n++; }
    for (var side = 0; side < 4; side++) {
      for (var k = -Rc; k < Rc; k++) {
        var tx, ty;
        if (side === 0) { tx = ix + k; ty = iy - Rc; } else if (side === 1) { tx = ix + Rc; ty = iy + k; }
        else if (side === 2) { tx = ix - k; ty = iy + Rc; } else { tx = ix - Rc; ty = iy - k; }
        var dx = tx - ix, dy = ty - iy, steps = Math.max(Math.abs(dx), Math.abs(dy));
        var sx = dx / steps, sy = dy / steps, stepD = Math.sqrt(sx * sx + sy * sy) * cell, maxS = -Infinity;
        for (var s = 1; s <= steps; s++) {
          var cx = Math.round(ix + sx * s), cy = Math.round(iy + sy * s);
          if (cx < 0 || cy < 0 || cx >= w || cy >= h) break;
          var ex = cx - ix, ey = cy - iy;
          if (ex * ex + ey * ey > r2max) break;
          var d = s * stepD, zi = z[cy * w + cx] - d * d / (2 * R_EFF), idx = cy * w + cx;
          if ((zi + hTgt - z0) / d >= maxS && !(out[idx] & bit)) { out[idx] |= bit; n++; }
          var sg = (zi - z0) / d;
          if (sg > maxS) maxS = sg;
        }
      }
    }
    return n;
  }

  function siteCell(g, s) { return [Math.floor(g.px(s.lon)), Math.floor(g.py(s.lat))]; }

  // Coverage bits per cell: 1 Cosmote, 2 Vodafone, 4 Nova. p = {rangeM, hA, hD, hTgt}
  // seen: optional object shared across calls; a site in the same cell, for the same operator and height, is computed once.
  function coverage(g, sites, p, out, seen) {
    out = out || new Uint8Array(g.w * g.h); seen = seen || {};
    for (var i = 0; i < sites.length; i++) {
      var s = sites[i], c = siteCell(g, s), h = s.cat === 'A' ? p.hA : p.hD, k = s.op + c[0] + ',' + c[1] + ',' + h;
      if (seen[k]) continue;
      seen[k] = 1;
      viewshed(g, c[0], c[1], h, p.hTgt, p.rangeM, out, OPBIT[s.op]);
    }
    return out;
  }

  // Cells whose centre lies inside the polygon (even-odd rule over all rings), land only.
  function polyCells(g, rings) {
    var pr = rings.map(function (r) { return r.map(function (q) { return [g.px(q[0]), g.py(q[1])]; }); });
    var y0 = Infinity, y1 = -Infinity;
    pr.forEach(function (r) { r.forEach(function (q) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); });
    var cells = [];
    for (var r = Math.max(0, Math.floor(y0)); r <= Math.min(g.h - 1, Math.ceil(y1)); r++) {
      var yc = r + 0.5, xs = [];
      pr.forEach(function (ring) {
        for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          var a = ring[i], b = ring[j];
          if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      });
      xs.sort(function (a, b) { return a - b; });
      for (var k = 0; k + 1 < xs.length; k += 2) {
        for (var c = Math.max(0, Math.ceil(xs[k] - 0.5)); c <= Math.min(g.w - 1, Math.floor(xs[k + 1] - 0.5)); c++) {
          if (g.land[r * g.w + c]) cells.push(r * g.w + c);
        }
      }
    }
    return Int32Array.from(cells);
  }

  // Share of cells not covered. mask: operator bits that count as coverage (7 = any operator).
  function blindShare(cov, cells, mask) {
    var b = 0;
    for (var i = 0; i < cells.length; i++) if (!(cov[cells[i]] & mask)) b++;
    return cells.length ? b / cells.length : 0;
  }

  G.BS = { makeGrid: makeGrid, viewshed: viewshed, coverage: coverage, polyCells: polyCells, blindShare: blindShare, siteCell: siteCell, OPBIT: OPBIT };
})(typeof window !== 'undefined' ? window : globalThis);
