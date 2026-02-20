// Notice CRUD and rendering logic (localStorage only)
(function () {
    const STORAGE_KEY = 'nbp_notices';

    function getNotices() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return [];
        }
        try {
            return JSON.parse(raw);
        } catch (error) {
            localStorage.removeItem(STORAGE_KEY);
            return [];
        }
    }

    function saveNotices(notices) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notices));
    }

    function isFutureDate(dateString) {
        if (!dateString) {
            return false;
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selected = new Date(dateString);
        return selected > today;
    }

    function filterActive(notices) {
        return notices.filter((notice) => isFutureDate(notice.expiryDate));
    }

    function buildNoticeCard(notice, withDelete, onDelete) {
        const card = document.createElement('div');
        card.className = 'notice-card';

        const title = document.createElement('strong');
        title.textContent = notice.title;

        const description = document.createElement('p');
        description.textContent = notice.description || 'No description provided.';

        const meta = document.createElement('div');
        meta.className = 'notice-meta';
        meta.innerHTML = `
            <span class="tag">${notice.category}</span>
            <span>Expiry: ${notice.expiryDate}</span>
            <span>Posted: ${new Date(notice.createdAt).toLocaleDateString()}</span>
            ${notice.fileName ? `<span>File: ${notice.fileName}</span>` : ''}
        `;

        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(meta);

        if (withDelete) {
            const actions = document.createElement('div');
            actions.className = 'notice-actions';
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-danger';
            deleteBtn.type = 'button';
            deleteBtn.textContent = 'Delete';
            deleteBtn.addEventListener('click', function () {
                onDelete(notice.id);
            });
            actions.appendChild(deleteBtn);
            card.appendChild(actions);
        }

        return card;
    }

    function renderNotices(listEl, emptyEl, notices, allowDelete, deleteHandler) {
        listEl.innerHTML = '';
        if (!notices.length) {
            emptyEl.style.display = 'block';
            return;
        }
        emptyEl.style.display = 'none';
        notices.forEach((notice) => {
            const card = buildNoticeCard(notice, allowDelete, deleteHandler);
            listEl.appendChild(card);
        });
    }

    function initDashboard() {
        const listEl = document.getElementById('notice-list');
        const emptyEl = document.getElementById('empty-state');
        if (!listEl || !emptyEl) {
            return;
        }

        const allNotices = getNotices();
        const activeNotices = filterActive(allNotices);
        renderNotices(listEl, emptyEl, activeNotices, false, null);
    }

    function initAdminPanel() {
        const form = document.getElementById('notice-form');
        const submittedList = document.getElementById('submitted-list');
        const submittedEmpty = document.getElementById('submitted-empty');
        if (!form || !submittedList || !submittedEmpty) {
            return;
        }

        function refreshSubmitted() {
            const notices = getNotices();
            renderNotices(submittedList, submittedEmpty, notices, true, deleteNotice);
        }

        function deleteNotice(id) {
            const notices = getNotices().filter((notice) => notice.id !== id);
            saveNotices(notices);
            refreshSubmitted();
            initDashboard();
        }

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            const titleInput = form.querySelector('#title');
            const descriptionInput = form.querySelector('#description');
            const categoryInput = form.querySelector('#category');
            const expiryInput = form.querySelector('#expiry');
            const fileInput = form.querySelector('#file');

            const title = titleInput.value.trim();
            const description = descriptionInput.value.trim();
            const category = categoryInput.value;
            const expiryDate = expiryInput.value;
            const fileName = fileInput.files[0] ? fileInput.files[0].name : '';

            if (!title) {
                alert('Please enter a notice title.');
                return;
            }

            if (!isFutureDate(expiryDate)) {
                alert('Expiry date must be a future date.');
                return;
            }

            const notices = getNotices();
            notices.unshift({
                id: `notice-${Date.now()}`,
                title,
                description,
                category,
                expiryDate,
                fileName,
                createdAt: new Date().toISOString()
            });

            saveNotices(notices);
            form.reset();
            refreshSubmitted();
            initDashboard();
        });

        refreshSubmitted();
    }

    document.addEventListener('DOMContentLoaded', function () {
        initDashboard();
        initAdminPanel();
    });
})();
