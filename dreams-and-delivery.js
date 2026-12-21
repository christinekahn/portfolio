function showCreativeTab(tab) {
  document.querySelectorAll('.tab-panel').forEach(function (panel) {
    panel.classList.toggle('active', panel.id === 'panel-' + tab);
  });
  document.querySelectorAll('.subtab-btn').forEach(function (btn) {
    var selected = btn.dataset.tab === tab;
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-selected', selected ? 'true' : 'false');
  });
  if (history.replaceState) { history.replaceState(null, '', '#' + tab); }
}
/* Season tabs — filters the episode carousel, swaps the intro line, and shows
   that season's transcripts. Every .season-tabs bar stays in sync. */
function showSeason(season) {
  window.currentSeason = season;
  document.querySelectorAll('.season-tab').forEach(function (btn) {
    var selected = btn.dataset.season === season;
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-selected', selected ? 'true' : 'false');
  });
  document.querySelectorAll('[data-season-panel]').forEach(function (el) {
    el.hidden = el.getAttribute('data-season-panel') !== season;
  });
  var track = document.getElementById('episode-grid');
  if (track) {
    Array.prototype.forEach.call(track.children, function (card) {
      card.hidden = card.getAttribute('data-season') !== season;
    });
    track.scrollLeft = 0;
    track.dispatchEvent(new Event('scroll'));
  }
}
document.addEventListener('DOMContentLoaded', function () {
  showSeason('2');
  var hash = location.hash.replace('#', '');
  showCreativeTab(hash === 'music' ? 'music' : 'podcast');
});

/* Vocal sample pack demo players — one shared Audio element, chip buttons toggle. */
(function () {
  var audio = null;
  var current = null;

  function stop() {
    if (audio) { audio.pause(); audio.currentTime = 0; }
    if (current) {
      current.classList.remove('playing');
      current.querySelector('.ico').textContent = '▶';
      current = null;
    }
  }

  document.querySelectorAll('.demo-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      if (current === chip) { stop(); return; }
      stop();
      if (!audio) {
        audio = new Audio();
        audio.addEventListener('ended', stop);
      }
      audio.src = chip.dataset.src;
      audio.play();
      current = chip;
      chip.classList.add('playing');
      chip.querySelector('.ico').textContent = '⏸';
    });
  });
})();

/* Episode carousel — scroll by one card width per click, disable at the ends. */
function scrollEpisodes(dir) {
  var track = document.getElementById('episode-grid');
  if (!track) return;
  var card = track.querySelector('.card');
  var amount = card ? card.getBoundingClientRect().width + 24 : 300;
  track.scrollBy({ left: dir * amount, behavior: 'smooth' });
}

(function () {
  var track = document.getElementById('episode-grid');
  var wrap = track ? track.closest('.carousel-wrap') : null;
  if (!track || !wrap) return;
  var prevBtn = wrap.querySelector('.carousel-nav.prev');
  var nextBtn = wrap.querySelector('.carousel-nav.next');

  function updateNav() {
    var max = track.scrollWidth - track.clientWidth;
    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = track.scrollLeft >= max - 4;
  }

  track.addEventListener('scroll', updateNav);
  window.addEventListener('resize', updateNav);
  // Re-check once the RSS fetch below (re)populates the track.
  new MutationObserver(updateNav).observe(track, { childList: true });
  updateNav();
})();

/* Episode cards — pulled live from the Buzzsprout RSS feed.
   If the fetch fails, the static cards in the HTML stay as-is. */
(function () {
  var grid = document.getElementById('episode-grid');
  if (!grid || !window.fetch || !window.DOMParser) return;

  var SHOW_ART = 'https://storage.buzzsprout.com/8xqlkt62te07zx3o1h5692u7698h?.jpg';
  var TAG_CLASSES = ['tag', 'tag teal', 'tag yellow'];

  function itunesEl(item, name) {
    var els = item.getElementsByTagNameNS('*', name);
    return els.length ? els[0] : null;
  }

  function textOf(item, tag) {
    var el = item.getElementsByTagName(tag)[0];
    return el ? el.textContent.trim() : '';
  }

  function formatDate(str) {
    var d = new Date(str);
    if (isNaN(d.getTime())) return '';
    // Buzzsprout publishes at midnight ET; format in UTC so the calendar date
    // matches the feed regardless of the visitor's timezone.
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  }

  function formatDuration(raw) {
    if (!raw) return '';
    if (raw.indexOf(':') !== -1) return raw.replace(/^0(\d:)/, '$1');
    var s = parseInt(raw, 10);
    if (isNaN(s)) return '';
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = String(s % 60);
    if (sec.length < 2) sec = '0' + sec;
    if (!h) return m + ':' + sec;
    var mm = String(m);
    if (mm.length < 2) mm = '0' + mm;
    return h + ':' + mm + ':' + sec;
  }

  function summarize(html) {
    var box = document.createElement('div');
    // Pad block-element boundaries so textContent doesn't glue paragraphs together
    box.innerHTML = html
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/(p|div|li|h[1-6])>/gi, '</$1> ');
    // Drop Buzzsprout's injected "Send us Fan Mail" paragraph
    var fanLinks = box.querySelectorAll('a[href*="fan_mail"]');
    for (var i = 0; i < fanLinks.length; i++) {
      var node = fanLinks[i];
      while (node.parentNode && node.parentNode !== box && node.parentNode.tagName !== 'DIV') {
        node = node.parentNode;
      }
      if (node.parentNode) node.parentNode.removeChild(node);
    }
    var text = (box.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length > 150) {
      text = text.slice(0, 150).replace(/\s+\S*$/, '') + '…';
    }
    return text;
  }

  function episodeLink(item) {
    var enclosure = item.getElementsByTagName('enclosure')[0];
    if (!enclosure || !enclosure.getAttribute('url')) {
      return 'https://dreamsanddelivery.buzzsprout.com';
    }
    return enclosure.getAttribute('url')
      .replace(/\.mp3(\?.*)?$/, '')
      .replace('://www.buzzsprout.com/', '://dreamsanddelivery.buzzsprout.com/');
  }

  fetch('https://rss.buzzsprout.com/2622779.rss')
    .then(function (res) {
      if (!res.ok) throw new Error('feed ' + res.status);
      return res.text();
    })
    .then(function (xml) {
      var doc = new DOMParser().parseFromString(xml, 'text/xml');
      var items = Array.prototype.slice.call(doc.getElementsByTagName('item'));
      if (!items.length) return;

      var cards = items.map(function (item, i) {
        var epEl = itunesEl(item, 'episode');
        var epNum = epEl ? epEl.textContent.trim() : '';
        var seasonEl = itunesEl(item, 'season');
        var season = seasonEl ? seasonEl.textContent.trim() : '';
        var epLabel = epNum ? (season ? 'S' + season + ' · ' : '') + 'Episode ' + epNum : 'Episode';
        var imgEl = itunesEl(item, 'image');
        var durEl = itunesEl(item, 'duration');

        var card = document.createElement('a');
        card.className = 'card has-cover';
        card.setAttribute('data-season', season || '1');
        card.href = episodeLink(item);
        card.target = '_blank';
        card.rel = 'noopener';

        var img = document.createElement('img');
        img.className = 'card-cover';
        img.src = (imgEl && imgEl.getAttribute('href')) || SHOW_ART;
        img.alt = epLabel + ' cover art';
        img.loading = 'lazy';
        card.appendChild(img);

        var body = document.createElement('div');
        body.className = 'card-body';

        var tag = document.createElement('span');
        tag.className = TAG_CLASSES[i % TAG_CLASSES.length];
        tag.textContent = epLabel;
        body.appendChild(tag);

        var h3 = document.createElement('h3');
        h3.textContent = textOf(item, 'title');
        body.appendChild(h3);

        var p = document.createElement('p');
        p.textContent = summarize(textOf(item, 'description'));
        body.appendChild(p);

        var meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = [
          formatDate(textOf(item, 'pubDate')),
          formatDuration(durEl ? durEl.textContent.trim() : '')
        ].filter(Boolean).join(' · ');
        body.appendChild(meta);

        card.appendChild(body);
        return card;
      });

      grid.innerHTML = '';
      cards.forEach(function (c) { grid.appendChild(c); });
      showSeason(window.currentSeason || '2');
    })
    .catch(function () { /* static fallback cards remain */ });
})();

/* Click handlers live here (not inline) so the page's Content Security Policy can block inline scripts. */
document.querySelectorAll('.subtab-btn').forEach(function (btn) {
  btn.addEventListener('click', function () { showCreativeTab(btn.dataset.tab); });
});
document.querySelectorAll('.season-tab').forEach(function (btn) {
  btn.addEventListener('click', function () { showSeason(btn.dataset.season); });
});
document.querySelectorAll('.carousel-nav').forEach(function (btn) {
  btn.addEventListener('click', function () { scrollEpisodes(btn.classList.contains('prev') ? -1 : 1); });
});
