// Random entries in the sidebar, and the search page. No tracking, no outside requests.
(function () {
  function go() {
    var box = document.getElementById('random');
    if (box && window.SEARCH) {
      var html = '';
      for (var i = 0; i < 3; i++) {
        var e = SEARCH[Math.floor(Math.random() * SEARCH.length)];
        html += '<a href="' + ROOT + 'entries/' + e.id + '.html">' + esc(e.t) + '</a><br />';
      }
      box.innerHTML = html;
    }
    var res = document.getElementById('results');
    if (res && window.SEARCH) {
      var q = (new URLSearchParams(location.search).get('q') || '').trim();
      document.getElementById('q').value = q;
      if (!q) return;
      var words = q.toLowerCase().split(/\s+/), out = [];
      SEARCH.forEach(function (e) {
        var hay = (e.t + ' ' + e.x).toLowerCase();
        if (words.every(function (w) { return hay.indexOf(w) >= 0; })) {
          var i = e.x.toLowerCase().indexOf(words[0]), s = Math.max(0, i - 80);
          var snip = esc(e.x.substr(s, 220));
          words.forEach(function (w) { snip = snip.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
          out.push('<div class="result"><a href="entries/' + e.id + '.html">' + esc(e.t) + '</a> <small>' + e.d + '</small><br />...' + snip + '...</div>');
        }
      });
      res.innerHTML = '<p>' + out.length + ' entries found for <b>' + esc(q) + '</b></p>' + out.join('');
    }
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  if (!window.SEARCH) {
    var s = document.createElement('script'); s.src = ROOT + 'search-index.js'; s.onload = go; document.body.appendChild(s);
  } else go();
})();
// Sortable tables: click a heading to sort (numbers high-to-low first), click again to reverse.
(function () {
  function val(td) {
    var t = (td ? td.textContent : '').trim();
    if (t === '' ) return null;
    var n = parseFloat(t.replace(/,/g, ''));
    return isNaN(n) || !/^[-.\d]/.test(t) ? t.toLowerCase() : n;
  }
  document.querySelectorAll('table.sortable').forEach(function (table) {
    var head = table.rows[0];
    Array.prototype.forEach.call(head.cells, function (th, col) {
      th.title = 'Click to sort';
      th.addEventListener('click', function () {
        var rows = Array.prototype.slice.call(table.rows, 1);
        var totals = rows.filter(function (r) { return r.classList.contains('total'); });
        rows = rows.filter(function (r) { return !r.classList.contains('total'); });
        var numeric = rows.some(function (r) { return typeof val(r.cells[col]) === 'number'; });
        var dir = th.dataset.dir === 'down' ? 'up' : (th.dataset.dir === 'up' ? 'down' : (numeric ? 'down' : 'up'));
        Array.prototype.forEach.call(head.cells, function (h) { delete h.dataset.dir; h.classList.remove('sorted-up', 'sorted-down'); });
        th.dataset.dir = dir; th.classList.add('sorted-' + dir);
        rows.sort(function (a, b) {
          var x = val(a.cells[col]), y = val(b.cells[col]);
          if (x === null && y === null) return 0;
          if (x === null) return 1;            // blanks always last
          if (y === null) return -1;
          if (typeof x !== typeof y) { x = String(x); y = String(y); }
          var c = x < y ? -1 : x > y ? 1 : 0;
          return dir === 'up' ? c : -c;
        });
        var body = rows[0] ? rows[0].parentNode : table.tBodies[0];
        rows.concat(totals).forEach(function (r) { body.appendChild(r); });
      });
    });
  });
})();
