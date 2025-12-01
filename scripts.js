// Load nav.html and footer.html into placeholders
async function loadPagePart(file, containerId) {
  try {
    const response = await fetch(file);
    const html = await response.text();
    document.getElementById(containerId).innerHTML = html;
  } catch (err) {
    console.error('Error loading ' + file, err);
  }
}

// Load a page content into #content-container
async function loadPage(page) {
  try {
    const response = await fetch(page);
    const html = await response.text();
    const content = document.getElementById('content-container');
    content.innerHTML = html;

    // Update background based on section ID
    if (content.firstElementChild?.id) {
      updatePageBackground(content.firstElementChild.id);
    }

    if (page === 'watch.html') {
      initWatchPage();
    }
    if (page === 'contact.html') {
      initContactForm();
    }

  } catch (err) {
    console.error('Error loading page: ' + page, err);
  }
}

// Change background image by page ID
function updatePageBackground(id) {
  document.body.id = id;
}

// Initialize the watch page
function initWatchPage() {
  const categoriesContainer = document.getElementById('categoriesContainer');
  const searchInput = document.getElementById('global-search');

  let categories = [];

  function render(filter = "") {
    categoriesContainer.innerHTML = '';

    categories.forEach((cat, index) => {
      // Filter items INSIDE category
      const filteredItems = cat.items.filter(item =>
        item.title.toLowerCase().includes(filter.toLowerCase()) ||
        item.url.toLowerCase().includes(filter.toLowerCase()) ||
        item.notes.toLowerCase().includes(filter.toLowerCase()) ||
        ("" + item.rating).includes(filter)
      );

      // Hide entire category if no matching items and no title match
      if (
        filteredItems.length === 0 &&
        !cat.name.toLowerCase().includes(filter.toLowerCase())
      ) {
        return;
      }

      const box = document.createElement('div');
      box.className = 'category-box';

      box.innerHTML = `
        <h3>
          <i class="fas fa-list"></i> ${cat.name}
          <button class="category-delete" data-index="${index}">×</button>
        </h3>

        <hr style="border-color:red; margin:10px 0;">

        <input type="text" placeholder="Enter name title..." class="item-title">
        <input type="text" placeholder="Enter content URL..." class="item-url">

        <div class="inline-row">
          <input type="number" min="1" max="5" placeholder="Rating (1-5)" class="item-rating">
          <input type="text" placeholder="Notes..." class="item-notes">
        </div>

        <button class="add-item-btn">+ Add Item</button>

        <div class="items"></div>
      `;

      const itemsContainer = box.querySelector('.items');

      // Render only filtered items
      filteredItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'item-card';

        card.innerHTML = `
          <strong>${item.title}</strong>  
          <br> <a href="${item.url}" target="_blank">${item.url}</a>
          <br> ⭐ Rating: ${item.rating}
          <br> 📝 ${item.notes}
        `;
        itemsContainer.appendChild(card);
      });

      // ADD ITEM BUTTON
      box.querySelector('.add-item-btn').addEventListener('click', () => {
        const title = box.querySelector('.item-title').value.trim();
        const url = box.querySelector('.item-url').value.trim();
        const rating = box.querySelector('.item-rating').value;
        const notes = box.querySelector('.item-notes').value.trim();

        if (!title || !url) {
          alert('Please fill title and URL!');
          return;
        }

        cat.items.push({ title, url, rating, notes });
        render(searchInput.value);
      });

      // DELETE CATEGORY
      box.querySelector('.category-delete').addEventListener('click', () => {
        categories.splice(index, 1);
        render(searchInput.value);
      });

      categoriesContainer.appendChild(box);
    });
  }

  // Add category button
  const addBtn = document.getElementById('addCategoryBtn');
  addBtn.addEventListener('click', () => {
    const nameInput = document.getElementById('categoryName');
    const name = nameInput.value.trim();
    if (!name) return;

    categories.push({ name, items: [] });
    nameInput.value = '';
    render(searchInput.value);
  });

  // SEARCH FUNCTION — Re-render as user types
  searchInput.addEventListener('input', () => {
    render(searchInput.value);
  });

  render();
}


// Contact form logic
function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    alert('Thank you for getting in touch, ' + contactForm.name.value + '!');
    contactForm.reset();
  });
}

// Setup nav listeners
function setupNavigation() {
  document.getElementById('nav-container').addEventListener('click', e => {
    if (e.target.tagName === 'A' && e.target.dataset.target) {
      e.preventDefault();
      loadPage(e.target.dataset.target);
    }
  });
}

// Initial load
window.addEventListener('DOMContentLoaded', async () => {
  await loadPagePart('nav.html', 'nav-container');
  await loadPagePart('footer.html', 'footer-container');
  await loadPage('home.html');
  setupNavigation();
});
