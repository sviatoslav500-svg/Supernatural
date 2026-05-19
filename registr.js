document.addEventListener('DOMContentLoaded', () => {
    // ==================== ЕЛЕМЕНТИ ====================
    const form = document.getElementById('phenomenonForm');
    const typeSelect = document.getElementById('type');
    const signsGroup = document.getElementById('signsGroup');
    const dynamicSigns = document.getElementById('dynamicSigns');
    const resultContainer = document.getElementById('result');
    const resultContent = document.getElementById('resultContent');
    const newReportBtn = document.getElementById('newReportBtn');
    const reportsList = document.getElementById('reportsList');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const confirmModal = document.getElementById('confirmModal');

    const locationInput = document.getElementById('location');
    const witnessInput = document.getElementById('witness');

    const API_URL = 'https://69fa371dc509a40d3aa41344.mockapi.io/registr';
    const STORAGE_KEY = 'supernatural_reports';

    let reports = [];
    let reportToDelete = null;
    let isClearAll = false;

    // ==================== БАЗА ОЗНАК ====================
    const signsDatabase = {
        ghost: [{value: "cold", label: "Різке падіння температури"}, {value: "emf", label: "Сильні коливання EMF"}, {value: "voices", label: "Шепіт або голоси"}, {value: "apparition", label: "Поява примари"}, {value: "objects", label: "Рух предметів"}],
        demon: [{value: "sulfur", label: "Запах сірки"}, {value: "black_eyes", label: "Чорні очі"}, {value: "latin", label: "Латинські заклинання"}],
        angel: [{value: "grace", label: "Світіння благодаті"}, {value: "wings", label: "Силует крил"}, {value: "visions", label: "Пророцькі видіння"}, {value: "healing", label: "Миттєве зцілення"}],
        werewolf: [{value: "full_moon", label: "Повний місяць"}, {value: "howling", label: "Виття"}, {value: "claws", label: "Сліди пазурів"}, {value: "silver", label: "Реакція на срібло"}],
        vampire: [{value: "fangs", label: "Ікла"}, {value: "blood_drink", label: "Сліди укусів"}, {value: "sunlight", label: "Реакція на сонце"}, {value: "dead_eyes", label: "Мертві очі"}],
        witch: [{value: "symbols", label: "Магічні символи"}, {value: "candles", label: "Палаючі свічки"}, {value: "hex", label: "Прокляття"}, {value: "herbs", label: "Сліди трав і зілля"}],
        other: [{value: "unknown", label: "Невідома сутність"}, {value: "strange_lights", label: "Дивні вогні"}, {value: "time_loss", label: "Втрата часу"}]
    };

    // ==================== ЗАВАНТАЖЕННЯ ДАНИХ З СЕРВЕРА ====================
    async function loadReportsFromServer() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error('Не вдалося завантажити дані');
            
            const serverReports = await response.json();
            
            // Перетворюємо дані з сервера у зручний формат
            reports = serverReports.map(item => ({
                id: item.id,
                date: new Date(item.date || Date.now()).toLocaleString('uk-UA'),
                location: item.location,
                witness: item.witness,
                type: item.type,
                typeName: getTypeName(item.type),
                danger: getDangerLabel(item.danger),
                signs: item.signs ? item.signs.map(val => getSignLabel(val, item.type)) : [],
                description: item.description || ''
            }));

            localStorage.setItem(STORAGE_KEY, JSON.stringify(reports)); // синхронізуємо з localStorage
            renderReports();
        } catch (error) {
            console.error('Помилка завантаження з сервера:', error);
            // Якщо сервер недоступний — беремо з localStorage
            reports = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
            renderReports();
        }
    }

    // ==================== ДИНАМІЧНІ ЧЕКБОКСИ ====================
    typeSelect.addEventListener('change', () => {
        const selectedType = typeSelect.value;
        dynamicSigns.innerHTML = '';
        if (selectedType && signsDatabase[selectedType]) {
            signsGroup.style.display = 'block';
            signsDatabase[selectedType].forEach(sign => {
                const label = document.createElement('label');
                label.innerHTML = `<input type="checkbox" name="signs" value="${sign.value}"> ${sign.label}`;
                dynamicSigns.appendChild(label);
            });
        } else {
            signsGroup.style.display = 'none';
        }
    });

    function removeDigits(input) {
        input.value = input.value.replace(/[0-9]/g, '');
    }
    locationInput.addEventListener('input', () => removeDigits(locationInput));
    witnessInput.addEventListener('input', () => removeDigits(witnessInput));

    // ==================== ДОПОМІЖНІ ФУНКЦІЇ ====================
    function getTypeName(type) {
        const map = {ghost:'Привид', demon:'Демон', angel:'Янгол', werewolf:'Перевертень', vampire:'Вампір', witch:'Відьма', other:'Інше'};
        return map[type] || type;
    }

    function getSignLabel(value, type) {
        const signs = signsDatabase[type] || [];
        const found = signs.find(s => s.value === value);
        return found ? found.label : value;
    }

    function getDangerLabel(danger) {
        const map = {low:'Низький', medium:'Середній', high:'Високий', apocalyptic:'Апокаліптичний'};
        return map[danger] || danger;
    }

    // ==================== РЕНДЕР СПИСКУ ====================
    function renderReports() {
        if (reports.length === 0) {
            reportsList.innerHTML = '<p style="color: #888; font-style: italic; text-align:center;">Поки що немає зареєстрованих справ...</p>';
            return;
        }

        let html = '<h3 style="color:#ffcc00; text-align:center; margin-bottom:20px;">Журнал справ мисливців</h3>';
        
        reports.forEach((report, index) => {
            html += `
                <div class="report-item" data-id="${report.id}">
                    <div class="report-header">
                        <span class="report-number">#${index + 1} — ${report.typeName}</span>
                        <button class="delete-btn" data-id="${report.id}" title="Видалити">✕</button>
                    </div>
                    <div class="report-date">${report.date}</div>
                    <div class="report-content">
                        <div><strong>Місце:</strong> ${report.location}</div>
                        <div><strong>Свідок:</strong> ${report.witness}</div>
                        <div><strong>Небезпека:</strong> ${report.danger}</div>
                        ${report.signs && report.signs.length ? `<div><strong>Ознаки:</strong> ${report.signs.join(', ')}</div>` : ''}
                    </div>
                    ${report.description ? `<p><strong>Опис:</strong> ${report.description}</p>` : ''}
                </div>
            `;
        });

        reportsList.innerHTML = html;
        attachDeleteListeners();
    }

    function attachDeleteListeners() {
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                reportToDelete = this.getAttribute('data-id'); // зберігаємо як string (MockAPI id)
                isClearAll = false;
                showConfirmModal("Ви дійсно хочете видалити цю справу?");
            });
        });
    }

    // ==================== МОДАЛКА ====================
    function showConfirmModal(message) {
        document.getElementById('confirmMessage').textContent = message;
        confirmModal.style.display = 'flex';
    }

    function closeConfirmModal() {
        confirmModal.style.display = 'none';
        reportToDelete = null;
        isClearAll = false;
    }

    function initModal() {
        const btnCancel = document.getElementById('confirmCancel');
        const btnDelete = document.getElementById('confirmDelete');

        btnCancel.addEventListener('click', closeConfirmModal);
        btnDelete.addEventListener('click', async () => {
            if (isClearAll) {
                // Видалення всіх (не реалізовано повністю для MockAPI, можна розширити)
                alert("Масове видалення всіх записів з MockAPI не реалізовано в цьому коді.");
            } else if (reportToDelete) {
                await deleteFromServer(reportToDelete);
            }
            closeConfirmModal();
        });

        confirmModal.addEventListener('click', (e) => {
            if (e.target === confirmModal) closeConfirmModal();
        });
    }

    // ==================== ВИДАЛЕННЯ З СЕРВЕРА ====================
    async function deleteFromServer(id) {
        try {
            const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Не вдалося видалити');

            // Оновлюємо локальний масив
            reports = reports.filter(r => r.id !== id);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
            renderReports();
        } catch (error) {
            console.error('Помилка видалення:', error);
            alert('Не вдалося видалити запис з сервера');
        }
    }

    // ==================== ВІДПРАВКА НА СЕРВЕР ====================
    async function sendToServer(reportData) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reportData)
        });

        if (!response.ok) throw new Error('Помилка відправки');
        return await response.json();
    }

    // ==================== ВАЛІДАЦІЯ ====================
    function validateForm() {
        let isValid = true;
        document.querySelectorAll('.error').forEach(el => el.textContent = '');

        if (!locationInput.value.trim()) { document.getElementById('locationError').textContent = 'Це поле обов’язкове!'; isValid = false; }
        if (!witnessInput.value.trim()) { document.getElementById('witnessError').textContent = 'Це поле обов’язкове!'; isValid = false; }
        if (!typeSelect.value) { document.getElementById('typeError').textContent = 'Це поле обов’язкове!'; isValid = false; }
        if (!document.querySelector('input[name="danger"]:checked')) { document.getElementById('dangerError').textContent = 'Це поле обов’язкове!'; isValid = false; }
        if (typeSelect.value && document.querySelectorAll('input[name="signs"]:checked').length === 0) {
            document.getElementById('signsError').textContent = 'Оберіть хоча б одну ознаку!'; isValid = false;
        }
        return isValid;
    }

    // ==================== SUBMIT ====================
    async function handleSubmit(e) {
        e.preventDefault();
        if (!validateForm()) return;

        const formData = new FormData(form);
        const selectedType = typeSelect.value;
        const selectedSigns = formData.getAll('signs');

        const serverData = {
            location: formData.get('location'),
            witness: formData.get('witness'),
            type: selectedType,
            danger: formData.get('danger'),
            signs: selectedSigns,
            description: formData.get('description') || '',
            date: new Date().toISOString()
        };

        try {
            const savedOnServer = await sendToServer(serverData);

            // Додаємо у локальний список
            const newReport = {
                id: savedOnServer.id,           // важливо — id від MockAPI
                date: new Date().toLocaleString('uk-UA'),
                location: serverData.location,
                witness: serverData.witness,
                type: selectedType,
                typeName: getTypeName(selectedType),
                danger: getDangerLabel(serverData.danger),
                signs: selectedSigns.map(val => getSignLabel(val, selectedType)),
                description: serverData.description
            };

            reports.push(newReport);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
            renderReports();

            showSuccessResult(newReport);

        } catch (error) {
            alert(`❌ Помилка відправки: ${error.message}`);
        }
    }

    function showSuccessResult(report) {
        resultContent.innerHTML = `
            <p><strong>Місце:</strong> ${report.location}</p>
            <p><strong>Мисливець:</strong> ${report.witness}</p>
            <p><strong>Тип явища:</strong> ${report.typeName}</p>
            <p><strong>Рівень небезпеки:</strong> ${report.danger}</p>
            ${report.signs && report.signs.length ? `<p><strong>Ознаки:</strong> ${report.signs.join(', ')}</p>` : ''}
            ${report.description ? `<p><strong>Опис:</strong><br>${report.description}</p>` : ''}
            <p style="margin-top:20px; color:#ffcc00; font-weight:bold;">✅ Успішно відправлено на сервер!</p>
        `;
        form.style.display = 'none';
        resultContainer.style.display = 'block';
    }

    // ==================== ІНІЦІАЛІЗАЦІЯ ====================
    form.addEventListener('submit', handleSubmit);

    newReportBtn.addEventListener('click', () => {
        form.reset();
        dynamicSigns.innerHTML = '';
        signsGroup.style.display = 'none';
        form.style.display = 'block';
        resultContainer.style.display = 'none';
    });

    clearAllBtn.addEventListener('click', () => {
        isClearAll = true;
        showConfirmModal("Ви дійсно хочете видалити ВСІ зареєстровані справи?");
    });

    // Запуск
    initModal();
    loadReportsFromServer();        // головна зміна — завантажуємо з сервера
});