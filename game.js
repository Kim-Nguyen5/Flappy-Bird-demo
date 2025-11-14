const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");

// Kích thước canvas theo màn hình + DPI
function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    // Scale theo DPR để vẽ sắc nét
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", () => {
    resizeCanvas();
    // Giữ tỉ lệ khi xoay màn hình hoặc đổi kích thước
    if (!running) resetGame();
});

// Ảnh chim và ống
const birdImg = new Image();
birdImg.src = "Bird1.png";
const pipeImg = new Image();
pipeImg.src = "Water_pipe1.png";

// Biến toàn cục
let bird;
let gravity = 0.4;
let pipes = [];
let frame = 0;
let gameOver = false;
let running = false;

// Thống nhất chiều rộng ống theo tỉ lệ
let pipeW;

function resetGame() {
    pipeW = canvas.width * 0.12;

    bird = {
        x: canvas.width * 0.1,
        y: canvas.height * 0.3,
        w: canvas.width * 0.08,
        h: canvas.width * 0.08,
        velocity: 0
    };
    pipes = [];
    frame = 0;
    gameOver = false;
}

function drawBird() {
    ctx.drawImage(birdImg, bird.x, bird.y, bird.w, bird.h);
}
function getBirdHitbox() {
    const shrinkX = bird.w * 0.4; // bỏ 20% mỗi bên
    const shrinkY = bird.h * 0.4; // bỏ 20% mỗi bên
    return {
        left: bird.x + shrinkX,
        right: bird.x + bird.w - shrinkX,
        top: bird.y + shrinkY,
        bottom: bird.y + bird.h - shrinkY
    };
}
function drawPipes() {
    pipes.forEach(p => {
        // Ống trên (lật ngược, cao = p.top)
        ctx.save();
        ctx.translate(p.x, p.top);
        ctx.scale(1, -1);
        ctx.drawImage(pipeImg, 0, 0, pipeW, p.top);
        ctx.restore();

        // Ống dưới (cao = p.bottom)
        ctx.drawImage(pipeImg, p.x, canvas.height - p.bottom, pipeW, p.bottom);
    });
}
function spawnPipe() {
    const gap = canvas.height * 0.3;
    const top = Math.random() * (canvas.height - gap - 100) + 50;
    const bottom = canvas.height - top - gap;
    pipes.push({ x: canvas.width, top, bottom });
}
function checkCollision(p) {
    const pipeRight = p.x + pipeW;
    const { left, right, top, bottom } = getBirdHitbox();

    const collidesX = left < pipeRight && right > p.x;

    const gapTop = p.top;
    const gapBottom = canvas.height - p.bottom;

    // Thu nhỏ khoảng trống
    const shrink = (gapTop-gapBottom) * 0.1; // 10% mỗi bên
    const safeTop = gapTop + shrink;
    const safeBottom = gapBottom - shrink;

    const inGap = top >= safeTop && bottom <= safeBottom;

    return collidesX && !inGap;
}


function endGame() {
    gameOver = true;
    running = false;
    startBtn.style.display = "inline";

    // Vẽ chữ Game Over lên canvas
    ctx.fillStyle = "red";
    ctx.font = `${canvas.width * 0.1}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
}

function update() {
    if (!running || gameOver) return;

    frame++;
    bird.velocity += gravity;
    bird.y += bird.velocity;

    // Spawn pipe
    if (frame % 100 === 0) spawnPipe();

    // Move pipes
    pipes.forEach(p => p.x -= Math.max(2, canvas.width * 0.003)); // tốc độ theo tỉ lệ

    // Collision check
    for (const p of pipes) {
        if (checkCollision(p)) {
            endGame();
            break;
        }
    }

    if (bird.y + bird.h > canvas.height || bird.y < 0) {
        endGame();
    }

    // Draw
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBird();
    drawPipes();

    requestAnimationFrame(update);
    // Debug hitbox chim
    //const hb = getBirdHitbox();
    //ctx.strokeStyle = "red";
    //ctx.strokeRect(hb.left, hb.top, hb.right - hb.left, hb.bottom - hb.top);

    // Debug khoảng trống
    //ctx.strokeStyle = "blue";
    //pipes.forEach(p => {
       // const gapTop = p.top;
       // const gapBottom = canvas.height - p.bottom;
       // const shrink = (gapBottom -gapTop)*0.1 ; // cùng hệ số với checkCollision
       // const safeTop = gapTop + shrink;
     //   const safeBottom = gapBottom - shrink;
     //   const safeHeight = safeBottom - safeTop;

    //    ctx.strokeRect(p.x, safeTop, pipeW, safeHeight);
   // });

}

// Controls
function flap() {
    if (running) bird.velocity = -Math.max(7, canvas.height * 0.012);
}
canvas.addEventListener("click", flap);
document.addEventListener("keydown", (e) => {
    if (e.code === "Space") flap();
});
canvas.addEventListener("touchstart", flap, { passive: true });

// Start button
startBtn.addEventListener("click", () => {
    resetGame();
    running = true;
    startBtn.style.display = "none";
    update();
});

// Init
resetGame();
running = false;