function filterSkills(category, btn) {
  document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
  btn.classList.add('active');
  document.querySelectorAll('.skill-card').forEach(function (card) {
    var match = category === 'all' || card.getAttribute('data-category') === category;
    card.classList.toggle('hide', !match);
  });
}

document.querySelectorAll('.filter-btn').forEach(function (btn) {
  btn.addEventListener('click', function () { filterSkills(btn.dataset.filter, btn); });
});
