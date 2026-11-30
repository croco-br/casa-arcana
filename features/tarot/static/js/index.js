const READING_QUESTIONS = JSON.parse(document.getElementById('readingQuestions').textContent || '{}');
const cardDisplay = document.getElementById('cardDisplay');

function questionHeading(text) {
    const questionElement = document.createElement('h3');
    questionElement.textContent = text;
    questionElement.classList.add('has-text-centered');
    return questionElement;
}

function renderPlaceholders() {
    const questions = READING_QUESTIONS[document.getElementById('readingType').value] || [];
    cardDisplay.innerHTML = '';
    questions.forEach(question => {
        const columnDiv = document.createElement('div');
        columnDiv.classList.add('column');

        const cardContainer = document.createElement('div');
        cardContainer.classList.add('card');
        cardContainer.appendChild(questionHeading(question));

        const slot = document.createElement('div');
        slot.classList.add('card-slot');
        cardContainer.appendChild(slot);

        columnDiv.appendChild(cardContainer);
        cardDisplay.appendChild(columnDiv);
    });
}

document.getElementById('readingType').addEventListener('change', renderPlaceholders);
renderPlaceholders();

async function reading(event) {
    event.preventDefault();
    show_loader();

    try {
        await drawCards();
    } catch (error) {
        cardDisplay.innerHTML = '';
        const message = document.createElement('p');
        message.textContent = 'Não foi possível sortear as cartas. Tente novamente em instantes.';
        cardDisplay.appendChild(message);
    } finally {
        hide_loader();
    }
}

async function drawCards() {
    const readingType = document.getElementById('readingType').value;

    const response = await fetch('/tarot/reading', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reading_type: readingType }),
    });

    const result = await response.json();

    if (result && result.questions_and_cards && result.questions_and_cards.length > 0) {
        cardDisplay.innerHTML = '';

        // Array para armazenar promessas de carregamento das imagens
        const imagePromises = [];

        result.questions_and_cards.forEach(pair => {
            const [question, card] = pair;

            const columnDiv = document.createElement('div');
            columnDiv.classList.add('column', 'is-one-quarter');

            const questionElement = questionHeading(question);

            const cardImage = document.createElement('img');
            const cardLink = document.createElement('a');
            cardImage.src = card.image_link;
            cardImage.alt = card.name;
            cardLink.href = card.link;
            cardImage.classList.add('card-image');
            cardLink.appendChild(cardImage);

            // Criar promessa para o carregamento da imagem
            const imageLoadPromise = new Promise((resolve) => {
                cardImage.onload = resolve;  // Resolve quando a imagem for carregada
                cardImage.onerror = resolve; // Resolve também se houver erro para evitar travamentos
            });

            imagePromises.push(imageLoadPromise); // Adicionar à lista de promessas

            const cardName = document.createElement('p');
            cardName.textContent = card.name;
            cardName.classList.add('has-text-centered', 'has-text-weight-bold');

            const cardDescription = document.createElement('p');
            cardDescription.textContent = card.description;
            cardDescription.classList.add('has-text-weight-light', 'has-text-centered');

            const cardContainer = document.createElement('div');
            cardContainer.classList.add('card');

            cardContainer.appendChild(questionElement);
            cardContainer.appendChild(cardLink);
            cardContainer.appendChild(cardName);
            cardContainer.appendChild(cardDescription);

            columnDiv.appendChild(cardContainer);
            cardDisplay.appendChild(columnDiv);
        });

        // Esperar todas as imagens carregarem antes de esconder o loader
        await Promise.all(imagePromises);
    }
}

function hide_loader() {
    const loader = document.getElementById('drawCardButton');
    loader.classList.remove('is-loading');
}

function show_loader() {
    const loader = document.getElementById('drawCardButton');
    loader.classList.add('is-loading');
}
