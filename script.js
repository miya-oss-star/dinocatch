let score = 0;
let gameActive = false;
let timeLeft = 0;
let mainTimer; 
let spawnTimer; 

const basket = document.getElementById('basket');
const scoreDisplay = document.getElementById('score-display');
const eggArea = document.getElementById('egg-area');

// カゴを動かす（大きくしたので制限範囲を調整）
document.addEventListener('touchmove', (e) => {
    if (!gameActive) return;
    let touchX = e.touches[0].clientX;
    if (touchX > 90 && touchX < window.innerWidth - 90) {
        basket.style.left = touchX + 'px';
    }
    e.preventDefault();
}, { passive: false });

document.addEventListener('mousemove', (e) => {
    if (!gameActive) return;
    if (e.clientX > 90 && e.clientX < window.innerWidth - 90) {
        basket.style.left = e.clientX + 'px';
    }
});

function startGame() {
    score = 0;
    gameActive = true;
    const timeInput = document.getElementById('game-time');
    timeLeft = parseInt(timeInput.value) || 30;
    
    // 画面の切り替え
    document.getElementById('start-overlay').style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    updateDisplay();

    // 1. 恐竜を降らせるタイマー
    spawnTimer = setInterval(() => {
        if (gameActive) createEgg();
    }, 800);

    // 2. 制限時間のカウントダウン
    mainTimer = setInterval(() => {
        timeLeft--;
        updateDisplay();
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

function updateDisplay() {
    scoreDisplay.innerHTML = `スコア: ${score} | 残り: <span id="timer">${timeLeft}</span>秒`;
}

// ★結果画面を表示する
function endGame() {
    gameActive = false;
    clearInterval(mainTimer);
    clearInterval(spawnTimer);
    
    // スコアを結果画面に書き込む
    document.getElementById('final-score').innerText = score;
    // 結果画面を表示
    document.getElementById('result-overlay').style.display = 'flex';
    eggArea.innerHTML = ''; 
}

// ★スタート画面に戻る
function showStartScreen() {
    document.getElementById('result-overlay').style.display = 'none';
    document.getElementById('start-overlay').style.display = 'flex';
}

function createEgg() {
    const egg = document.createElement('div');
    egg.classList.add('egg');
    
    // ランダムな恐竜画像
    const randomNum = Math.floor(Math.random() * 6) + 1; 
    egg.innerHTML = `<img src="images/card${randomNum}.png" style="width: 100%; height: 100%; object-fit: contain;">`;
    
    let startX = Math.random() * (window.innerWidth - 120) + 60;
    egg.style.left = startX + 'px';
    egg.style.top = '-120px';
    eggArea.appendChild(egg);

    let fallPos = -120;
    const fallInterval = setInterval(() => {
        if (!gameActive) {
            egg.remove();
            clearInterval(fallInterval);
            return;
        }

        fallPos += 3; // ★ゆっくり(3)に変更
        egg.style.top = fallPos + 'px';

        // 地面付近での当たり判定
        if (fallPos > window.innerHeight - 200) {
            const basketRect = basket.getBoundingClientRect();
            const eggRect = egg.getBoundingClientRect();

            if (
                eggRect.left < basketRect.right &&
                eggRect.right > basketRect.left &&
                eggRect.bottom > basketRect.top &&
                eggRect.top < basketRect.bottom
            ) {
                score++;
                updateDisplay();
                
                const catchSound = new Audio('sounds/ok.mp3');
                catchSound.play().catch(()=>{});
                
                egg.remove();
                clearInterval(fallInterval);
            } else if (fallPos > window.innerHeight) {
                egg.remove();
                clearInterval(fallInterval);
            }
        }
    }, 20);
}