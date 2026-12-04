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
