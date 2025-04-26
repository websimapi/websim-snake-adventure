export function updateUI(starsCollected, level) {
    document.getElementById('score').textContent = `Stars: ${starsCollected}`;
    document.getElementById('level').textContent = `Level: ${level}`;
}

export function showMessage(title, message) {
    const messageEl = document.getElementById('message');
    messageEl.innerHTML = `<h2>${title}</h2><p>${message}</p>`;
    messageEl.style.display = 'block';
}

export function hideMessage() {
    document.getElementById('message').style.display = 'none';
}

