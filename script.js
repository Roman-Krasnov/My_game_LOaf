let drone = document.getElementById("drone");
let game = document.getElementById("game");

let baseHeight = 180;
let isJumping = false;

let spawnCount = 0;
let refinerySpawned = false;
let gameEnded = false;

// 🎮 КЕРУВАННЯ
document.addEventListener("keydown", function(e) {

    if (e.repeat) return;

    if (e.code === "Space") jump();
    if (e.code === "KeyF") shoot();
    if (e.code === "KeyR") restartGame();
});

// 🦘 ПОЛІТ
function jump() {
    if (isJumping || gameEnded) return;

    isJumping = true;
    let pos = baseHeight;

    let up = setInterval(() => {
        if (pos >= 310) {
            clearInterval(up);

            let down = setInterval(() => {
                if (pos <= baseHeight) {
                    clearInterval(down);
                    isJumping = false;
                }
                pos -= 5;
                drone.style.bottom = pos + "px";
            }, 20);
        }

        pos += 5;
        drone.style.bottom = pos + "px";

    }, 20);
}

// 🔫 СТРІЛЬБА
function shoot() {
    if (gameEnded) return;

    let bullet = document.createElement("div");
    bullet.classList.add("bullet");

    let droneBottom = parseInt(window.getComputedStyle(drone).bottom);

    bullet.style.bottom = droneBottom + 15 + "px";
    bullet.style.left = "50px";

    game.appendChild(bullet);

    let move = setInterval(() => {

        let left = parseInt(bullet.style.left);
        bullet.style.left = left + 10 + "px";

        let enemies = document.querySelectorAll(".enemyDrone");

        enemies.forEach(enemy => {
            if (isCollision(bullet, enemy)) {
                enemy.isDestroyed = true;
                enemy.remove();

                bullet.remove();
                clearInterval(move);
            }
        });

        if (left > 800) {
            bullet.remove();
            clearInterval(move);
        }

    }, 20);
}

// 🎯 СПАВН ВОРОГІВ
let spawnInterval = setInterval(() => {

    if (refinerySpawned || gameEnded) return;

    let enemy = document.createElement("div");
    let type;

    if (spawnCount >= 3 && Math.random() > 0.5) {
        type = "refinery";
        refinerySpawned = true;
    } else {
        let rand = Math.random();
        if (rand < 0.5) type = "air";
        else type = "enemyDrone";
    }

    enemy.classList.add("enemy", type);
    enemy.isDestroyed = false;

    game.appendChild(enemy);
    spawnCount++;

    let pos = 800;

    let move = setInterval(() => {

        if (gameEnded) {
            clearInterval(move);
            return;
        }

        // якщо ворог вже знищений — зупиняємо логіку
        if (!document.body.contains(enemy)) {
            clearInterval(move);
            return;
        }

        pos -= 5;
        enemy.style.left = pos + "px";

        // 🟥 ППО
        if (type === "air") {
            let d = drone.getBoundingClientRect();
            let e = enemy.getBoundingClientRect();

            let overlapX = d.right > e.left && d.left < e.right;
            let tooLow = d.bottom > e.top;

            if (overlapX && tooLow) {
                gameOver("Збитий ППО");
            }
        }

        // 🟪 ВОРОЖИЙ ДРОН
        if (type === "enemyDrone") {

            if (isCollision(drone, enemy)) {
                gameOver("Врізався у ворожий дрон");
            }

            if (pos < 0 && !enemy.isDestroyed) {
                gameOver("Не збив ворожий дрон");
            }
        }

        // 🟩 НПЗ
        if (type === "refinery" && isCollision(drone, enemy)) {
            win();
        }

        if (pos < -30) {
            enemy.remove();
            clearInterval(move);
        }

    }, 20);

}, 2000);

// 💥 ЗІТКНЕННЯ
function isCollision(a, b) {
    let aRect = a.getBoundingClientRect();
    let bRect = b.getBoundingClientRect();

    return !(
        aRect.right < bRect.left ||
        aRect.left > bRect.right ||
        aRect.bottom < bRect.top ||
        aRect.top > bRect.bottom
    );
}

// 🏆 WIN
function win() {
    gameEnded = true;
    alert("🏆 Перемога! НПЗ знищено 💥\n Натисни R для рестарту");
}

// ☠️ GAME OVER
function gameOver(reason) {
    gameEnded = true;
    console.log("Причина:", reason);
    alert("❌ Game Over: " + reason + "\nНатисни R для рестарту");
}

// 🔄 РЕСТАРТ
function restartGame() {
    location.reload();
}