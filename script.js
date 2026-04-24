let drone = document.getElementById("drone");
let game = document.getElementById("game");

let baseHeight = 60;
let isJumping = false;

let spawnCount = 0;
let refinerySpawned = false;

console.log("collision air");

// 🎮 КЕРУВАННЯ
document.addEventListener("keydown", function(e) {
    if (e.code === "Space") jump();
    if (e.code === "KeyF") shoot();
});

//  ПОЛІТ (підйом)
function jump() {
    if (isJumping) return;
    isJumping = true;

    let pos = baseHeight;

    let up = setInterval(() => {
        if (pos >= 140) {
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

//  СТРІЛЬБА
function shoot() {
    let bullet = document.createElement("div");
    bullet.classList.add("bullet");

    //  беремо реальну позицію дрона
    let droneBottom = parseInt(window.getComputedStyle(drone).bottom);

    bullet.style.bottom = droneBottom + 15 + "px"; // трохи вище дрона
    bullet.style.left = "50px";

    game.appendChild(bullet);

    let move = setInterval(() => {
        let left = parseInt(bullet.style.left);
        bullet.style.left = left + 10 + "px";

        let enemies = document.querySelectorAll(".enemyDrone");

        enemies.forEach(enemy => {
            if (isCollision(bullet, enemy)) {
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

//  СПАВН
setInterval(() => {
    if (refinerySpawned) return;

    let enemy = document.createElement("div");

    let type;

    // 🏁 після 3–5 спавнів з'являється НПЗ
    if (spawnCount >= 3 && Math.random() > 0.5) {
        type = "refinery";
        refinerySpawned = true;
    } else {
        let rand = Math.random();
        if (rand < 0.5) type = "air";
        else type = "enemyDrone";
    }

    enemy.classList.add("enemy", type);
    game.appendChild(enemy);

    spawnCount++;

    let pos = 800;

    let move = setInterval(() => {
        pos -= 5;
        enemy.style.left = pos + "px";

        // 🟥 ППО
        if (type === "air") {
		let d = drone.getBoundingClientRect();
		let e = enemy.getBoundingClientRect();

		// перевірка по X (перетин по горизонталі)
		let overlapX = d.right > e.left && d.left < e.right;

		// 🔥 ключ: дрон занадто низько (не перелетів)
		let tooLow = d.bottom > e.top + 5;

		if (overlapX && tooLow) {
			gameOver("Збитий ППО");
		}
	}
		

        // 🟪 ВОРОЖИЙ ДРОН
        if (type === "enemyDrone") {
            if (isCollision(drone, enemy)) {
                gameOver("Врізався у ворожий дрон");
            }

            if (pos < 0) {
                // ❗ не збив — програв
                gameOver("Не збив ворожий дрон");
            }
        }

        // 🟩 НПЗ
        if (type === "refinery" && isCollision(drone, enemy)) {
            win();
        }

        if (pos < -30) {
            enemy.remove("Провтикав ціль НПЗ");
            clearInterval(move);
        }
    }, 20);

}, 2000);

//  ЗІТКНЕННЯ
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

//  WIN
function win() {
    alert("Перемога! НПЗ знищено 💥");
    location.reload();
}

//  GAME OVER
function gameOver() {
    alert("Game Over");
    location.reload();
}