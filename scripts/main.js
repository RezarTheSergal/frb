// ============================================
// ИНИЦИАЛИЗАЦИЯ ПРОГРЕСС-БАРОВ
// ============================================
document.addEventListener('DOMContentLoaded', function () {
    const progressBars = document.querySelectorAll('.progress__bar');

    setTimeout(() => {
        progressBars.forEach(bar => {
            const progress = bar.getAttribute('data-progress');
            bar.style.width = progress + '%';
        });
    }, 300);
});


// ============================================
// ФУНКЦИИ ДЛЯ ГЕНЕРАЦИИ КАРТОЧЕК И МОДАЛОК
// ============================================
let projectsData = []; // Простите :<

async function fetchProjectsData() {
    try {
        const response = await fetch('../data/projects.json');
        if (!response.ok) {
            throw new Error(`Ошибка загрузки данных: ${response.status}`);
        }
        const data = await response.json();
        projectsData = data;
        return data;
    } catch (error) {
        console.error('Ошибка при загрузке JSON:', error);
        projectsData = [
            {
                id: 'errorProject',
                title: 'Ошибка загрузки',
                description: 'Не удалось загрузить данные проектов.',
                image: '',
                category: 'other',
                tech: 'N/A',
                liveLink: null,
                codeLink: null,
                showButtons: false
            }
        ];
        return projectsData;
    }
}

function createProjectCard(project) {
    const card = document.createElement('article');
    card.className = 'card card--project';
    card.setAttribute('data-category', project.category);

    card.innerHTML = `
        <h3 class="card__title">${project.title}</h3>
        <p class="card__tech">${project.tech}</p>
        <p class="card__description">${project.description}</p>
        <button class="button button--small" onclick="openProjectModal('${project.id}')">Подробнее</button>
    `;

    return card;
}

const projectModal = document.getElementById('projectModal');

function openProjectModal(projectId) {
    const project = projectsData.find(p => p.id === projectId);
    if (!project || !projectModal) return;
    
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalLinks = document.getElementById('modalLinks');
    
    // Создание picture элемента для модального окна
    const pictureHTML = `
        ${project.imageAvif ? `<source srcset="${project.imageAvif}" type="image/avif">` : ''}
        ${project.imageWebp ? `<source srcset="${project.imageWebp}" type="image/webp">` : ''}
    `;
    
    modalImage.src = project.image;
    modalImage.srcset = `${project.image} 1x, ${project.image.replace('.avif', '@2x.avif')} 2x`;
    modalImage.alt = project.title;
    modalTitle.textContent = project.title;
    modalDescription.textContent = project.description;
    
    if (project.liveLink || project.codeLink){
        let links = [];
        if (project.liveLink) {
            links.push({
            "text":"Живой сайт",
            "url":project.liveLink
            });
        }
        if (project.codeLink) {
            links.push({
            "text":"Репозиторий",
            "url":project.codeLink
            });
        }
    
        modalLinks.innerHTML = links.map(link => `
            <a href="${link.url}" class="button button--small" target="_blank" rel="noopener noreferrer">
                ${link.text}
            </a>
        `).join('');
    }
    
    projectModal.showModal();
    
    // Фокус на кнопке закрытия для доступности
    const closeButton = projectModal.querySelector('.modal__close');
    if (closeButton) {
        closeButton.focus();
    }
}

function closeProjectModal() {
    if (projectModal) {
        projectModal.close();
    }
}

// Закрытие модального окна по клику вне контента
if (projectModal) {
    projectModal.addEventListener('click', (e) => {
        const rect = projectModal.getBoundingClientRect();
        const isInDialog = (
            rect.top <= e.clientY &&
            e.clientY <= rect.top + rect.height &&
            rect.left <= e.clientX &&
            e.clientX <= rect.left + rect.width
        );
        
        if (!isInDialog) {
            closeProjectModal();
        }
    });
    
    // Закрытие по Escape
    projectModal.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeProjectModal();
        }
    });
}


// ============================================
// ИНИЦИАЛИЗАЦИЯ: ЗАГРУЗКА ДАННЫХ И ЗАПОЛНЕНИЕ КАРТОЧЕК
// ============================================
document.addEventListener('DOMContentLoaded', async function() {
    await fetchProjectsData();

    const container = document.getElementById('projectsContainer');
    if (container) {
        container.innerHTML = '';
        projectsData.forEach(project => {
            const card = createProjectCard(project);
            container.appendChild(card);
        });
    }

    // ============================================
    // ФИЛЬТРАЦИЯ ПРОЕКТОВ
    // ============================================
    const filterButtons = document.querySelectorAll('.filter__button');
    const projectCards = document.querySelectorAll('.card--project');

    if (filterButtons.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');

                filterButtons.forEach(btn => btn.classList.remove('filter__button--active'));
                this.classList.add('filter__button--active');

                projectCards.forEach(card => {
                    const category = card.getAttribute('data-category');

                    if (filter === 'all' || category === filter) {
                        card.style.display = 'block';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 10);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.8)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }

    const modal = document.getElementById('projectModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeProjectModal();
            }
        });
    }
});

// ============================================
// МОДАЛЬНОЕ ОКНО ДОБАВЛЕНИЯ ЗАПИСИ В ДНЕВНИК
// ============================================
function openAddEntryModal() {
    const modal = document.getElementById('addEntryModal');
    if (modal) {
        modal.showModal();
    }
}

function closeAddEntryModal() {
    const modal = document.getElementById('addEntryModal');
    if (modal) {
        modal.close();
    }
}

function addEntry(event) {
    event.preventDefault();

    const date = document.getElementById('entryDate').value;
    const title = document.getElementById('entryTitle').value;
    const status = document.getElementById('entryStatus').value;

    // Форматирование даты
    const dateObj = new Date(date);
    const options = { day: 'numeric', month: 'long' };
    const formattedDate = dateObj.toLocaleDateString('ru-RU', options);

    // Создание новой записи
    const entriesContainer = document.querySelector('.entries');
    const newEntry = document.createElement('article');
    newEntry.className = `entry ${status === 'done' ? 'entry--completed' : 'entry--progress'}`;

    const statusText = status === 'done' ? 'Завершено' : 'В процессе';
    const statusClass = status === 'done' ? 'entry__status--done' : 'entry__status--inprogress';

    newEntry.innerHTML = `
        <div class="entry__date">${formattedDate}</div>
        <div class="entry__content">
            <h3 class="entry__title">${title}</h3>
            <span class="entry__status ${statusClass}">${statusText}</span>
        </div>
    `;

    entriesContainer.insertBefore(newEntry, entriesContainer.firstChild);

    newEntry.style.opacity = '0';
    newEntry.style.transform = 'translateY(-20px)';
    setTimeout(() => {
        newEntry.style.transition = 'all 0.3s ease';
        newEntry.style.opacity = '1';
        newEntry.style.transform = 'translateY(0)';
    }, 10);

    closeAddEntryModal();
    event.target.reset();
}

document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('addEntryModal');
    if (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                closeAddEntryModal();
            }
        });
    }
});

// ============================================
// ОБРАБОТКА КОНТАКТНОЙ ФОРМЫ
// ============================================
function handleContactForm(event) {
    event.preventDefault();

    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const message = document.getElementById('contactMessage').value;

    const alertMessage = `Отправлено сообщение:\n\nИмя: ${name}\nEmail: ${email}\nСообщение: ${message}`;

    alert(alertMessage);

    event.target.reset();
}

// ============================================
// ACCESSIBILITY IMPROVEMENTS
// ============================================
// Ловушка фокуса в модальных окнах
function trapFocus(element) {
    const focusableElements = element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];
    
    element.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        
        if (e.shiftKey) {
            if (document.activeElement === firstFocusable) {
                lastFocusable.focus();
                e.preventDefault();
            }
        } else {
            if (document.activeElement === lastFocusable) {
                firstFocusable.focus();
                e.preventDefault();
            }
        }
    });
}

// Применение ловушки фокуса ко всем модальным окнам
const modals = document.querySelectorAll('.modal');
modals.forEach(modal => {
    modal.addEventListener('open', () => {
        trapFocus(modal);
    });
});

// ============================================
// АНИМАЦИЯ ПОЯВЛЕНИЯ ЭЛЕМЕНТОВ ПРИ СКРОЛЛЕ
// ============================================
document.addEventListener('DOMContentLoaded', function () {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });

    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'all 0.6s ease';
        observer.observe(section);
    });
});

// ============================================
// ПЛАВНАЯ АНИМАЦИЯ ДЛЯ ФОТО СТУДЕНТА
// ============================================
document.addEventListener('DOMContentLoaded', function () {
    const photo = document.querySelector('.student__photo');
    if (photo) {
        photo.addEventListener('mouseenter', function () {
            this.style.transition = 'transform 0.3s ease';
        });
    }
});

// ============================================
// ПЕРЕКЛЮЧЕНИЕ ТЕМЫ
// ============================================
document.addEventListener('DOMContentLoaded', function () {
    const toggleButton = document.getElementById('theme-toggle');
    const body = document.body;

    if (localStorage.getItem('theme') === 'light') {
        body.classList.add('light-theme');
        toggleButton.textContent = '☀️';
    } else {
        toggleButton.textContent = '🌙';
    }

    if (toggleButton) {
        toggleButton.addEventListener('click', function () {
            body.classList.toggle('light-theme');

            if (body.classList.contains('light-theme')) {
                this.textContent = '☀️';
                localStorage.setItem('theme', 'light');
            } else {
                this.textContent = '🌙';
                localStorage.setItem('theme', 'dark');
            }
        });
    }
});

// ============================================
// PERFORMANCE OPTIMIZATIONS
// ============================================
// Lazy loading для изображений (поддержка для старых браузеров)
if ('loading' in HTMLImageElement.prototype) {
    // Браузер поддерживает native lazy loading
    const images = document.querySelectorAll('img[loading="lazy"]');
    images.forEach(img => {
        if (img.dataset.src) {
            img.src = img.dataset.src;
        }
    });
} else {
    // Fallback для старых браузеров
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/lazysizes/5.3.2/lazysizes.min.js';
    document.body.appendChild(script);
}

// Debounce функция для оптимизации
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
