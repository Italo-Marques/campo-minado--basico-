// --- Variáveis Globais ---
const GRID_SIZE = 8;
const NUM_BOMBS = 10;
const gridElement = document.getElementById('minesweeper-grid');
const statusMessage = document.getElementById('status-message');

let grid = []; // Armazena os dados lógicos do jogo (bombas e contagem)
let isGameOver = false;
let cellsRevealed = 0; // Contador para verificar a vitória

// --- Estrutura da Célula (Lógica) ---
// { isBomb: boolean, count: number, isRevealed: boolean, element: HTMLElement }

// --- Inicialização do Jogo ---

/**
 * Inicializa o estado do jogo e constrói o grid visual.
 */
function initGame() {
    // 1. Resetar o estado do jogo
    grid = [];
    isGameOver = false;
    cellsRevealed = 0;
    statusMessage.textContent = 'Inicializando...Precione Novo Jogo.';
    statusMessage.style.color = '#00FF00'; // Cor verde padrão retro
    gridElement.innerHTML = ''; // Limpa o grid visual

    // 2. Inicializar a matriz lógica do grid
    for (let i = 0; i < GRID_SIZE; i++) {
        grid[i] = [];
        for (let j = 0; j < GRID_SIZE; j++) {
            grid[i][j] = {
                isBomb: false,
                count: 0,
                isRevealed: false,
                element: null
            };
        }
    }

    // 3. Posicionar as bombas aleatoriamente
    placeBombs();

    // 4. Calcular os números (contagem de bombas vizinhas)
    calculateNeighborCounts();

    // 5. Criar o grid visual no HTML
    createGridElements();
}

/**
 * Posiciona as bombas de forma aleatória no grid.
 */
function placeBombs() {
    let bombsPlaced = 0;
    while (bombsPlaced < NUM_BOMBS) {
        const row = Math.floor(Math.random() * GRID_SIZE);
        const col = Math.floor(Math.random() * GRID_SIZE);

        if (!grid[row][col].isBomb) {
            grid[row][col].isBomb = true;
            bombsPlaced++;
        }
    }
}

/**
 * Calcula a contagem de bombas vizinhas para cada célula não-bomba.
 */
function calculateNeighborCounts() {
    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            if (grid[i][j].isBomb) {
                continue; // Pula a contagem para células que são bombas
            }

            let bombCount = 0;
            // Loop de vizinhos 3x3 (inclui diagonais)
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    // Ignora a célula central (i, j)
                    if (dx === 0 && dy === 0) continue;

                    const ni = i + dx; // ni = neighbor row index
                    const nj = j + dy; // nj = neighbor col index

                    // Verifica se o vizinho está dentro dos limites do grid
                    if (ni >= 0 && ni < GRID_SIZE && nj >= 0 && nj < GRID_SIZE) {
                        if (grid[ni][nj].isBomb) {
                            bombCount++;
                        }
                    }
                }
            }
            grid[i][j].count = bombCount;
        }
    }
}

/**
 * Cria os elementos HTML para o grid e atribui os manipuladores de eventos.
 */
function createGridElements() {
    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = i;
            cell.dataset.col = j;
            
            // Adiciona o manipulador de clique para iniciar a revelação
            cell.addEventListener('click', () => handleCellClick(i, j));

            grid[i][j].element = cell; // Armazena a referência ao DOM
            gridElement.appendChild(cell);
        }
    }
}

// --- Lógica de Clique e Revelação ---

/**
 * Manipula o clique em uma célula.
 * @param {number} row A linha da célula.
 * @param {number} col A coluna da célula.
 */
function handleCellClick(row, col) {
    if (isGameOver || grid[row][col].isRevealed) {
        return; // Ignora se o jogo acabou ou a célula já está revelada
    }

    const cellData = grid[row][col];

    if (cellData.isBomb) {
        // --- Game Over ---
        cellData.element.classList.add('bomb');
        cellData.element.innerHTML = 'X'; // Caractere retro para bomba
        endGame(false);
    } else {
        // --- Revelar Célula ---
        revealCell(row, col);
        checkWinCondition();
    }
}

/**
 * Revela o conteúdo de uma célula (não-bomba).
 * Implementa a recursão para revelar áreas vazias (o famoso "sweep").
 * @param {number} i A linha da célula.
 * @param {number} j A coluna da célula.
 */
function revealCell(i, j) {
    // 1. Condições de parada para a recursão:
    if (i < 0 || i >= GRID_SIZE || j < 0 || j >= GRID_SIZE) return;
    const cell = grid[i][j];
    if (cell.isRevealed || cell.isBomb) return;

    // 2. Marcar como revelada
    cell.isRevealed = true;
    cellsRevealed++;
    cell.element.classList.add('revealed');

    // 3. Exibir o conteúdo
    if (cell.count > 0) {
        // Exibe o número de bombas vizinhas
        cell.element.textContent = cell.count;
        cell.element.dataset.count = cell.count;
    } else {
        // Se a contagem for 0, revela todos os vizinhos recursivamente
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                // Não precisa ignorar (0,0) aqui, pois a condição de parada já cuida disso
                revealCell(i + dx, j + dy);
            }
        }
    }
}

// --- Condições de Fim de Jogo ---

/**
 * Verifica se o jogador venceu.
 */
function checkWinCondition() {
    // A vitória ocorre quando todas as células NÃO-BOMBA foram reveladas.
    const safeCells = (GRID_SIZE * GRID_SIZE) - NUM_BOMBS;
    if (cellsRevealed === safeCells) {
        endGame(true);
    }
}

/**
 * Finaliza o jogo (vitória ou derrota).
 * @param {boolean} hasWon True se o jogador venceu, False se perdeu.
 */
function endGame(hasWon) {
    isGameOver = true;

    // 1. Atualiza a mensagem de status com texto retro
    if (hasWon) {
        statusMessage.textContent = '>>> MENSAGEM: O arquivo MINAS.EXE foi limpo. SUCESSO. <<<';
        statusMessage.style.color = '#00FF00'; // Verde neon
    } else {
        statusMessage.textContent = '>>> ERRO CRÍTICO: DETONACAO. Reinicie o sistema. <<<';
        statusMessage.style.color = '#FF0000'; // Vermelho
    }

    // 2. Revela todas as bombas
    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            const cell = grid[i][j];
            if (cell.isBomb && !cell.isRevealed) {
                cell.element.classList.add('revealed');
                cell.element.innerHTML = 'X'; // Caractere de explosão
                cell.element.style.color = '#FF0000'; 
            }
            // Remove o cursor de clique de todas as células
            cell.element.style.cursor = 'default';
        }
    }
}

// Inicia o jogo quando o script é carregado
document.addEventListener('DOMContentLoaded', initGame);