const API_URL = "https://69fa371dc509a40d3aa41344.mockapi.io/bestiary";

async function loadBestiary() {
    try {
        const response = await fetch(API_URL);
        const monsters = await response.json();
        renderCards(monsters);
        populateCategoryFilter(monsters);
    } catch (error) {
        console.error(error);
        document.getElementById('bestiaryGrid').innerHTML = 
            `<p style="color:red; text-align:center; grid-column:1/-1;">Не вдалося завантажити бестіарій</p>`;
    }
}

function renderCards(monsters) {
    const grid = document.getElementById('bestiaryGrid');
    grid.innerHTML = '';

    monsters.forEach(monster => {
        const card = document.createElement('div');
        card.className = 'monster-card';
        card.innerHTML = `
            <div class="card-image">
                <img src="${monster.photo || 'https://via.placeholder.com/300x200?text=No+Image'}" 
                     alt="${monster.name}" 
                     onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
            </div>
            <div class="card-body">
                <h3>${monster.name}</h3>
                <p><strong>${monster.category}</strong></p>
                <p>${monster.description.substring(0, 110)}...</p>
                <span class="danger-level ${monster.danger_level}">${monster.danger_level}</span>
            </div>
        `;
        card.addEventListener('click', () => showModal(monster));
        grid.appendChild(card);
    });
}

function populateCategoryFilter(monsters) {
    const categories = [...new Set(monsters.map(m => m.category))];
    const select = document.getElementById('categoryFilter');
    
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
    });
}

function showModal(monster) {
    document.getElementById('modalName').textContent = monster.name;
    document.getElementById('modalCategory').textContent = monster.category;
    document.getElementById('modalOrigin').textContent = monster.origin || 'Невідомо';
    document.getElementById('modalDescription').textContent = monster.description;
    document.getElementById('modalDanger').textContent = monster.danger_level;
    document.getElementById('modalDanger').className = `danger-level ${monster.danger_level}`;

    // Фото в модальному вікні
    const modalImage = document.getElementById('modalImage');
    if (modalImage) {
        modalImage.src = monster.photo || 'https://via.placeholder.com/600x400?text=No+Image';
        modalImage.alt = monster.name;
    }

    document.getElementById('modalPowers').innerHTML = monster.powers.map(p => `<li>${p}</li>`).join('');
    document.getElementById('modalWeaknesses').innerHTML = monster.weaknesses.map(w => `<li>${w}</li>`).join('');

    document.getElementById('modal').style.display = 'flex';
}

// Фільтрація
document.getElementById('search').addEventListener('input', filterMonsters);
document.getElementById('categoryFilter').addEventListener('change', filterMonsters);

async function filterMonsters() {
    const search = document.getElementById('search').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;

    const res = await fetch(API_URL);
    let data = await res.json();

    data = data.filter(m => {
        const matchSearch = m.name.toLowerCase().includes(search) || 
                          m.description.toLowerCase().includes(search);
        const matchCategory = !category || m.category === category;
        return matchSearch && matchCategory;
    });

    renderCards(data);
}

// Закриття модального вікна
document.querySelector('.close').addEventListener('click', () => {
    document.getElementById('modal').style.display = 'none';
});

// Запуск при завантаженні сторінки
window.addEventListener('load', loadBestiary);