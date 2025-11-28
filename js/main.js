document.addEventListener('DOMContentLoaded', () => {
	let filter = 'all';
	let search = '';

	const searchInput = document.getElementById('search');
	let timer = null;
	searchInput.addEventListener('input', (e) => {
		const value = e.target.value.toLowerCase();
		if (timer) {
			clearTimeout(timer);
		}
		timer = setTimeout(() => {
			search = value;
			filterContent();
		}, 300);
	});
	const filterButtons = document.querySelectorAll('button.category');
	const filterContent = () => {
		const items = document.querySelectorAll('.card');
		items.forEach((item) => {
			const title = item.querySelector('.card__title');
			const categoryMatch = filter === 'all' || item.dataset.category === filter;
			const searchMatch = search === '' || title.textContent.toLowerCase().includes(search);
			item.style.display = categoryMatch && searchMatch ? 'block' : 'none';
		});
	};
	const switchFilter = (selectedButton) => {
		filterButtons.forEach((button) => {
			button.classList.remove('category--active');
		});
		selectedButton.classList.add('category--active');
		filter = selectedButton.dataset.filter;
		filterContent();
	};
	filterButtons.forEach((button) => {
		button.addEventListener('click', () => {
			switchFilter(button);
		});
	});
	const initialButton = document.querySelector('button.category[data-filter="all"]');
	if (initialButton) {
		initialButton.classList.add('category--active');
	}
});
