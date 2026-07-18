const cards = [...document.querySelectorAll('.question-card')];
const backButtons = [...document.querySelectorAll('.back-button')];

const aBtn = document.getElementById('a');
const bBtn = document.getElementById('b');
const cBtn = document.getElementById('c');
const dBtn = document.getElementById('d');
const recommendationBtn = document.getElementById('rekomendacjaBtn');

const textA = document.getElementById('text-a');
const textB = document.getElementById('text-b');
const textC = document.getElementById('text-c');
const textD = document.getElementById('text-d');
const textE = document.getElementById('text-e');

const progressBar = document.getElementById('progressBar');
const progressTrack = document.querySelector('.progress-track');
const stepLabel = document.getElementById('stepLabel');
const progressPercent = document.getElementById('progressPercent');

const analysisModal = document.getElementById('analysisModal');
const modalBackdrop = analysisModal.querySelector('.modal-backdrop');
const closeModalBtn = document.getElementById('closeModal');

const aiLoader = document.getElementById('aiLoader');
const loaderText = document.getElementById('loaderText');
const modalResult = document.getElementById('modalResult');

let currentStep = 1;
let loaderInterval = null;


/* Dane użytkownika */

const danePacjenta = {
    wydarzenie: '',
    mysl: '',
    emocje: '',
    dowody: '',
    racjonalna: ''
};


/* Konfiguracja kroków */

const steps = [
    {
        textarea: textA,
        required: true
    },
    {
        textarea: textB,
        required: true
    },
    {
        textarea: textC,
        required: true
    },
    {
        textarea: textD,
        required: true
    },
    {
        textarea: textE,
        required: false
    }
];


/* Zmiana kroku */

function showStep(stepNumber) {
    const previousCard = cards[currentStep - 1];
    const nextCard = cards[stepNumber - 1];

    if (!nextCard || stepNumber === currentStep) {
        return;
    }

    previousCard.classList.add('leaving');

    setTimeout(() => {
        previousCard.classList.remove('active', 'leaving');
        nextCard.classList.add('active');

        currentStep = stepNumber;

        updateProgress();
        focusCurrentField();

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }, 210);
}


function updateProgress() {
    const percent = currentStep * 20;

    progressBar.style.width = `${percent}%`;

    stepLabel.textContent = `Krok ${currentStep} z 5`;
    progressPercent.textContent = `${percent}%`;

    progressTrack.setAttribute('aria-valuenow', currentStep);
}


function focusCurrentField() {
    const field = steps[currentStep - 1].textarea;

    setTimeout(() => {
        field.focus({
            preventScroll: true
        });
    }, 260);
}


/* Walidacja */

function validateCurrentStep() {
    const currentConfig = steps[currentStep - 1];
    const textarea = currentConfig.textarea;
    const value = textarea.value.trim();

    textarea.classList.remove('field-error', 'shake');

    if (currentConfig.required && value.length < 2) {
        textarea.classList.add('field-error');

        requestAnimationFrame(() => {
            textarea.classList.add('shake');
        });

        textarea.focus();

        return false;
    }

    return true;
}


function goNext() {
    if (!validateCurrentStep()) {
        return;
    }

    if (currentStep < cards.length) {
        showStep(currentStep + 1);
    }
}


/* Nawigacja */

aBtn.addEventListener('click', goNext);
bBtn.addEventListener('click', goNext);
cBtn.addEventListener('click', goNext);
dBtn.addEventListener('click', goNext);

backButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (currentStep > 1) {
            showStep(currentStep - 1);
        }
    });
});


/* Skrót Ctrl + Enter */

steps.forEach((step, index) => {
    step.textarea.addEventListener('keydown', event => {
        const isSubmitShortcut =
            event.key === 'Enter' &&
            (event.ctrlKey || event.metaKey);

        if (!isSubmitShortcut) {
            return;
        }

        event.preventDefault();

        if (index < steps.length - 1) {
            goNext();
        } else {
            add();
        }
    });
});


/* Liczniki słów */

function countWords(value) {
    const cleanValue = value.trim();

    if (!cleanValue) {
        return 0;
    }

    return cleanValue
        .split(/\s+/)
        .filter(Boolean)
        .length;
}


document.querySelectorAll('textarea').forEach(textarea => {
    const counter = document.querySelector(
        `[data-counter-for="${textarea.id}"]`
    );

    textarea.addEventListener('input', () => {
        counter.textContent = countWords(textarea.value);

        textarea.classList.remove('field-error', 'shake');

        autoResizeTextarea(textarea);
    });
});


function autoResizeTextarea(textarea) {
    const maxHeight = window.innerWidth <= 560 ? 320 : 430;

    textarea.style.height = 'auto';

    const newHeight = Math.min(
        Math.max(textarea.scrollHeight, 185),
        maxHeight
    );

    textarea.style.height = `${newHeight}px`;
}


/* Modal */

const loaderMessages = [
    'Rozpoznaję najważniejsze myśli i przekonania…',
    'Analizuję związek między myślami i emocjami…',
    'Sprawdzam możliwe uogólnienia i sztywne wymagania…',
    'Oddzielam fakty od interpretacji…',
    'Tworzę bardziej racjonalną perspektywę…'
];


function openModal() {
    analysisModal.classList.add('active');
    analysisModal.setAttribute('aria-hidden', 'false');

    document.body.style.overflow = 'hidden';

    aiLoader.style.display = 'flex';

    modalResult.classList.remove('visible');
    modalResult.style.display = 'none';
    modalResult.innerHTML = '';

    startLoaderMessages();
}


function closeModal() {
    clearInterval(loaderInterval);

    analysisModal.classList.remove('active');
    analysisModal.setAttribute('aria-hidden', 'true');

    document.body.style.overflow = '';
}


function startLoaderMessages() {
    clearInterval(loaderInterval);

    let messageIndex = 0;

    loaderText.textContent = loaderMessages[messageIndex];

    loaderInterval = setInterval(() => {
        messageIndex =
            (messageIndex + 1) % loaderMessages.length;

        loaderText.style.opacity = '0';

        setTimeout(() => {
            loaderText.textContent =
                loaderMessages[messageIndex];

            loaderText.style.opacity = '1';
        }, 180);
    }, 1900);
}


closeModalBtn.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', closeModal);

document.addEventListener('keydown', event => {
    if (
        event.key === 'Escape' &&
        analysisModal.classList.contains('active')
    ) {
        closeModal();
    }
});


/* Bezpieczne wyświetlanie tekstu użytkownika */

function escapeHTML(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}


/*
Cohere zwraca HTML.

Zostawiamy tylko znaczniki wskazane w promptcie:
h2, h3, p, li, b oraz hr.
*/

function sanitizeAIHTML(html) {
    const parser = new DOMParser();
    const documentResult = parser.parseFromString(
        html,
        'text/html'
    );

    const allowedTags = new Set([
        'H2',
        'H3',
        'P',
        'LI',
        'B',
        'HR'
    ]);

    const allElements = [
        ...documentResult.body.querySelectorAll('*')
    ];

    allElements.forEach(element => {
        if (!allowedTags.has(element.tagName)) {
            element.replaceWith(...element.childNodes);
            return;
        }

        [...element.attributes].forEach(attribute => {
            element.removeAttribute(attribute.name);
        });
    });

    return documentResult.body.innerHTML;
}


/* Pobieranie danych */

function collectPatientData() {
    danePacjenta.wydarzenie = textA.value.trim();
    danePacjenta.mysl = textB.value.trim();
    danePacjenta.emocje = textC.value.trim();
    danePacjenta.dowody = textD.value.trim();

    danePacjenta.racjonalna =
        textE.value.trim() || 'Nie wiem';

    return danePacjenta;
}


/* Wynik */

function showResult(data) {
    clearInterval(loaderInterval);

    aiLoader.style.display = 'none';

    const safeAnalysis = sanitizeAIHTML(
        data.odpowiedzAI || ''
    );

    modalResult.innerHTML = `
        <header class="result-header">
            <div class="result-header__badge">
                ✓ Analiza zakończona
            </div>

            <h2>Twoja analiza REBT</h2>

            <p>
                Poniżej znajdziesz uporządkowanie sytuacji
                i propozycję bardziej elastycznej perspektywy.
            </p>
        </header>

        <section class="user-summary">
            <div class="summary-item summary-item--wide">
                <span>Wydarzenie</span>
                <p>${escapeHTML(danePacjenta.wydarzenie)}</p>
            </div>

            <div class="summary-item">
                <span>Myśl automatyczna</span>
                <p>${escapeHTML(danePacjenta.mysl)}</p>
            </div>

            <div class="summary-item">
                <span>Emocje</span>
                <p>${escapeHTML(danePacjenta.emocje)}</p>
            </div>

            <div class="summary-item">
                <span>Fakty i dowody</span>
                <p>${escapeHTML(danePacjenta.dowody)}</p>
            </div>

            <div class="summary-item">
                <span>Twoja racjonalna myśl</span>
                <p>${escapeHTML(danePacjenta.racjonalna)}</p>
            </div>
        </section>

        <section class="ai-analysis">
            ${safeAnalysis}
        </section>

        <footer class="result-actions">
            <button
                id="editAnswersBtn"
                class="secondary-button"
                type="button"
            >
                Popraw odpowiedzi
            </button>

            <button
                id="newAnalysisBtn"
                class="primary-button"
                type="button"
            >
                Nowa analiza
            </button>
        </footer>
    `;

    modalResult.style.display = 'block';

    requestAnimationFrame(() => {
        modalResult.classList.add('visible');
    });

    document
        .getElementById('editAnswersBtn')
        .addEventListener('click', closeModal);

    document
        .getElementById('newAnalysisBtn')
        .addEventListener('click', resetForm);
}


function showError(errorMessage) {
    clearInterval(loaderInterval);

    aiLoader.style.display = 'none';

    modalResult.innerHTML = `
        <div class="error-box">
            <h2>Nie udało się wykonać analizy</h2>

            <p>
                ${escapeHTML(errorMessage)}
            </p>
        </div>

        <footer class="result-actions">
            <button
                id="errorCloseBtn"
                class="secondary-button"
                type="button"
            >
                Wróć do formularza
            </button>

            <button
                id="retryBtn"
                class="primary-button"
                type="button"
            >
                Spróbuj ponownie
            </button>
        </footer>
    `;

    modalResult.style.display = 'block';
    modalResult.classList.add('visible');

    document
        .getElementById('errorCloseBtn')
        .addEventListener('click', closeModal);

    document
        .getElementById('retryBtn')
        .addEventListener('click', add);
}


/* Wysyłanie do backendu */

async function add() {
    if (!validateCurrentStep()) {
        return;
    }

    collectPatientData();
    openModal();

    try {
        const response = await fetch('/add', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(danePacjenta)
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            const apiDetails =
                data?.details?.message ||
                data?.details ||
                data?.error ||
                'Nieznany błąd serwera';

            throw new Error(
                typeof apiDetails === 'string'
                    ? apiDetails
                    : JSON.stringify(apiDetails)
            );
        }

        showResult(data);

    } catch (error) {
        showError(error.message);
    }
}


recommendationBtn.addEventListener('click', add);


/* Reset */

function resetForm() {
    document.querySelectorAll('textarea').forEach(textarea => {
        textarea.value = '';
        textarea.style.height = '';

        const counter = document.querySelector(
            `[data-counter-for="${textarea.id}"]`
        );

        counter.textContent = '0';
    });

    Object.keys(danePacjenta).forEach(key => {
        danePacjenta[key] = '';
    });

    closeModal();

    cards[currentStep - 1].classList.remove('active');
    cards[0].classList.add('active');

    currentStep = 1;

    updateProgress();

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });

    setTimeout(() => {
        textA.focus({
            preventScroll: true
        });
    }, 300);
}


/* Start */

updateProgress();