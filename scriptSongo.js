// Configuration initiale : 14 cases au total (7 par joueur), 5 pions par case au départ.
const INITIAL_PEBBLES = 5;
let board = [];
let currentPlayer = 1; // 1 pour Joueur 1, 2 pour Joueur 2
let scores = { 1: 0, 2: 0 };

// Indices des cases par joueur
// Joueur 1 contrôle les cases 0 à 6
// Joueur 2 contrôle les cases 7 à 13
const J1_PITS = [0, 1, 2, 3, 4, 5, 6];
const J2_PITS = [7, 8, 9, 10, 11, 12, 13];

const pitElements = document.querySelectorAll('.pit');
const playerIndicator = document.getElementById('current-player');
const scoreJ1Element = document.getElementById('score-j1');
const scoreJ2Element = document.getElementById('score-j2');
const resetBtn = document.getElementById('reset-btn');

// Initialiser le jeu
function initGame() {
    board = Array(14).fill(INITIAL_PEBBLES);
    scores = { 1: 0, 2: 0 };
    currentPlayer = 1;
    updateUI();
}

// Mettre à jour l'affichage de l'interface
function updateUI() {
    board.forEach((pebbles, index) => {
        const pit = document.querySelector(`[data-index="${index}"]`);
        pit.textContent = pebbles;
        
        // Mettre en évidence les cases cliquables du joueur actif
        if ((currentPlayer === 1 && J1_PITS.includes(index) && pebbles > 0) ||
            (currentPlayer === 2 && J2_PITS.includes(index) && pebbles > 0)) {
            pit.classList.add('active-pit');
        } else {
            pit.classList.remove('active-pit');
        }
    });

    scoreJ1Element.textContent = scores[1];
    scoreJ2Element.textContent = scores[2];
    playerIndicator.textContent = `Joueur ${currentPlayer}`;
    playerIndicator.style.color = currentPlayer === 1 ? '#3498db' : '#e74c3c';
}

// Logique du clic sur une case
function handlePitClick(e) {
    const pitIndex = parseInt(e.target.getAttribute('data-index'));
    
    // Vérifier si le coup est valide
    if (currentPlayer === 1 && !J1_PITS.includes(pitIndex)) return;
    if (currentPlayer === 2 && !J2_PITS.includes(pitIndex)) return;
    if (board[pitIndex] === 0) return;

    // Prendre les pions de la case sélectionnée
    let pebblesToDistribute = board[pitIndex];
    board[pitIndex] = 0;

    let currentIndex = pitIndex;

    // Distribution dans le sens horaire / continu (0 -> 1 -> ... -> 13 -> 0)
    while (pebblesToDistribute > 0) {
        currentIndex = (currentIndex + 1) % 14;
        
        // Règle classique : on ne redistribue pas dans la case de départ si on fait un tour complet
        if (currentIndex === pitIndex) {
            continue;
        }

        board[currentIndex]++;
        pebblesToDistribute--;
    }

    // Gestion des captures (Règles Songo)
    // Si la dernière case contient 2, 3 ou 4 pions ET appartient à l'adversaire
    let opponentPits = currentPlayer === 1 ? J2_PITS : J1_PITS;
    
    if (opponentPits.includes(currentIndex) && (board[currentIndex] === 2 || board[currentIndex] === 3 || board[currentIndex] === 4)) {
        scores[currentPlayer] += board[currentIndex];
        board[currentIndex] = 0;
        
        // Optionnel : Capture en rafale (reculer pour prendre les cases précédentes si elles respectent aussi les conditions)
        let previousIndex = (currentIndex - 1 + 14) % 14;
        while (opponentPits.includes(previousIndex) && (board[previousIndex] === 2 || board[previousIndex] === 3 || board[previousIndex] === 4)) {
            scores[currentPlayer] += board[previousIndex];
            board[previousIndex] = 0;
            previousIndex = (previousIndex - 1 + 14) % 14;
        }
    }

    // Changement de tour
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    
    updateUI();
    checkGameOver();
}

// Vérifier si la partie est terminée
function checkGameOver() {
    const j1Sum = J1_PITS.reduce((sum, idx) => sum + board[idx], 0);
    const j2Sum = J2_PITS.reduce((sum, idx) => sum + board[idx], 0);

    if (j1Sum === 0 || j2Sum === 0) {
        // Ramasser les pions restants
        scores[1] += j1Sum;
        scores[2] += j2Sum;
        J1_PITS.forEach(idx => board[idx] = 0);
        J2_PITS.forEach(idx => board[idx] = 0);
        
        updateUI();

        let winnerMessage = "";
        if (scores[1] > scores[2]) {
            winnerMessage = "Victoire du Joueur 1 !";
        } else if (scores[2] > scores[1]) {
            winnerMessage = "Victoire du Joueur 2 !";
        } else {
            winnerMessage = "Égalité parfaite !";
        }
        
        setTimeout(() => alert(`Partie terminée. ${winnerMessage}`), 200);
    }
}

// Événements
pitElements.forEach(pit => pit.addEventListener('click', handlePitClick));
resetBtn.addEventListener('click', initGame);

// Lancement au chargement
initGame();

