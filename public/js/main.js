"use strict";

document.addEventListener('DOMContentLoaded', function () {
  var filter = 'all';
  var search = '';
  var searchInput = document.getElementById('search');
  var timer = null;
  searchInput.addEventListener('input', function (e) {
    var value = e.target.value.toLowerCase();
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(function () {
      search = value;
      filterContent();
    }, 300);
  });
  var filterButtons = document.querySelectorAll('button.category');
  var filterContent = function filterContent() {
    var items = document.querySelectorAll('.card');
    items.forEach(function (item) {
      var title = item.querySelector('.card__title');
      var categoryMatch = filter === 'all' || item.dataset.category === filter;
      var searchMatch = search === '' || title.textContent.toLowerCase().includes(search);
      item.style.display = categoryMatch && searchMatch ? 'block' : 'none';
    });
  };
  var switchFilter = function switchFilter(selectedButton) {
    filterButtons.forEach(function (button) {
      button.classList.remove('category--active');
    });
    selectedButton.classList.add('category--active');
    filter = selectedButton.dataset.filter;
    filterContent();
  };
  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      switchFilter(button);
    });
  });
  var initialButton = document.querySelector('button.category[data-filter="all"]');
  if (initialButton) {
    initialButton.classList.add('category--active');
  }
});
//# sourceMappingURL=main.js.map
