(function () {
  "use strict";

  var canvas = document.getElementById("gameCanvas");
  var context = canvas.getContext("2d");
  var scoreElement = document.getElementById("score");
  var highScoreElement = document.getElementById("highScore");
  var levelElement = document.getElementById("level");
  var introOverlay = document.getElementById("introOverlay");
  var resultOverlay = document.getElementById("resultOverlay");
  var resultTitle = document.getElementById("resultTitle");
  var finalScore = document.getElementById("finalScore");
  var saveStatus = document.getElementById("saveStatus");
  var pauseButton = document.getElementById("pauseButton");

  var cellSize = 24;
  var gridSize = canvas.width / cellSize;
  var state = "intro";
  var snake;
  var food;
  var direction;
  var queuedDirection;
  var score;
  var level;
  var highScore = Number.parseInt(localStorage.getItem("neon-arcade-snake-high-score"), 10) || 0;
  var lastTime = 0;
  var accumulatedTime = 0;
  var particles = [];

  function reset() {
    snake = [{ x: 11, y: 12 }, { x: 10, y: 12 }, { x: 9, y: 12 }];
    direction = { x: 1, y: 0 };
    queuedDirection = direction;
    score = 0;
    level = 1;
    particles = [];
    food = findFoodPosition();
    updateHud();
  }

  function findFoodPosition() {
    var position;
    do {
      position = {
        x: Math.floor(Math.random() * gridSize),
        y: Math.floor(Math.random() * gridSize),
      };
    } while (snake.some(function (segment) { return segment.x === position.x && segment.y === position.y; }));
    return position;
  }

  function updateHud() {
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    levelElement.textContent = level;
  }

  function tickDelay() {
    return Math.max(58, 132 - (level - 1) * 8);
  }

  function setDirection(nextDirection) {
    if (state === "intro") start();
    if (state !== "running") return;
    if (nextDirection.x + direction.x === 0 && nextDirection.y + direction.y === 0) return;
    queuedDirection = nextDirection;
  }

  function update() {
    direction = queuedDirection;
    var head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    var eating = head.x === food.x && head.y === food.y;
    var bodyToCheck = eating ? snake : snake.slice(0, -1);
    var collided = head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize || bodyToCheck.some(function (segment) {
      return segment.x === head.x && segment.y === head.y;
    });

    if (collided) {
      endGame();
      return;
    }

    snake.unshift(head);
    if (eating) {
      score += 100 * level;
      level = Math.floor(score / 600) + 1;
      burst(food.x, food.y);
      food = findFoodPosition();
      updateHud();
    } else {
      snake.pop();
    }
  }

  function burst(x, y) {
    for (var index = 0; index < 12; index += 1) {
      particles.push({
        x: (x + .5) * cellSize,
        y: (y + .5) * cellSize,
        dx: (Math.random() - .5) * 2.8,
        dy: (Math.random() - .5) * 2.8,
        life: 1,
      });
    }
  }

  function draw(time) {
    var gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#071a27");
    gradient.addColorStop(1, "#020617");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.strokeStyle = "rgb(34 211 238 / 10%)";
    context.lineWidth = 1;
    for (var line = 0; line <= gridSize; line += 1) {
      context.beginPath();
      context.moveTo(line * cellSize, 0);
      context.lineTo(line * cellSize, canvas.height);
      context.moveTo(0, line * cellSize);
      context.lineTo(canvas.width, line * cellSize);
      context.stroke();
    }

    var pulse = 1 + Math.sin(time / 120) * .12;
    context.save();
    context.translate((food.x + .5) * cellSize, (food.y + .5) * cellSize);
    context.rotate(Math.PI / 4);
    context.fillStyle = "#f0abfc";
    context.shadowBlur = 20 * pulse;
    context.shadowColor = "#f0abfc";
    context.fillRect(-cellSize * .23 * pulse, -cellSize * .23 * pulse, cellSize * .46 * pulse, cellSize * .46 * pulse);
    context.restore();

    snake.forEach(function (segment, index) {
      var inset = index === 0 ? 2 : 4;
      context.fillStyle = index === 0 ? "#67e8f9" : "#0891b2";
      context.shadowBlur = index === 0 ? 18 : 7;
      context.shadowColor = index === 0 ? "#22d3ee" : "#0e7490";
      context.fillRect(segment.x * cellSize + inset, segment.y * cellSize + inset, cellSize - inset * 2, cellSize - inset * 2);
    });
    context.shadowBlur = 0;

    particles = particles.filter(function (particle) {
      particle.x += particle.dx;
      particle.y += particle.dy;
      particle.life -= .035;
      context.fillStyle = "rgb(240 171 252 / " + Math.max(particle.life, 0) + ")";
      context.fillRect(particle.x, particle.y, 3, 3);
      return particle.life > 0;
    });
  }

  function frame(time) {
    if (!lastTime) lastTime = time;
    var elapsed = Math.min(time - lastTime, 100);
    lastTime = time;

    if (state === "running") {
      accumulatedTime += elapsed;
      while (accumulatedTime >= tickDelay()) {
        accumulatedTime -= tickDelay();
        update();
      }
    }

    draw(time);
    requestAnimationFrame(frame);
  }

  function start() {
    if (state === "over") reset();
    state = "running";
    introOverlay.classList.remove("is-visible");
    resultOverlay.classList.remove("is-visible");
    pauseButton.textContent = "PAUSA";
  }

  function togglePause() {
    if (state === "running") {
      state = "paused";
      pauseButton.textContent = "SEGUIR";
      return;
    }
    if (state === "paused") {
      state = "running";
      pauseButton.textContent = "PAUSA";
    }
  }

  function endGame() {
    state = "over";
    finalScore.textContent = score;
    resultTitle.textContent = score > 0 ? "FIN DE PARTIDA" : "SIN ENERGÍA";
    saveStatus.textContent = score > 0 ? "Guardando puntuación..." : "Recoge un núcleo para registrar una puntuación.";
    resultOverlay.classList.add("is-visible");

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("neon-arcade-snake-high-score", String(highScore));
      updateHud();
    }

    if (score > 0) saveScore();
  }

  async function saveScore() {
    try {
      await window.ArcadeScore.submit(score);
      saveStatus.textContent = "Puntuación guardada en el ranking.";
    } catch (error) {
      saveStatus.textContent = "No se ha podido guardar la puntuación.";
      console.error(error);
    }
  }

  function restart() {
    reset();
    state = "intro";
    resultOverlay.classList.remove("is-visible");
    introOverlay.classList.add("is-visible");
    pauseButton.textContent = "PAUSA";
  }

  var directions = {
    ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  };

  window.addEventListener("keydown", function (event) {
    if (directions[event.key]) {
      event.preventDefault();
      setDirection(directions[event.key]);
    } else if (event.key === " ") {
      event.preventDefault();
      if (state === "intro" || state === "over") start(); else togglePause();
    } else if (event.key.toLowerCase() === "r") {
      restart();
    }
  });

  document.querySelectorAll("[data-direction]").forEach(function (button) {
    button.addEventListener("click", function () {
      setDirection(directions["Arrow" + button.dataset.direction.charAt(0).toUpperCase() + button.dataset.direction.slice(1)]);
    });
  });
  document.getElementById("startButton").addEventListener("click", start);
  document.getElementById("playAgainButton").addEventListener("click", start);
  document.getElementById("restartButton").addEventListener("click", restart);
  pauseButton.addEventListener("click", togglePause);

  reset();
  requestAnimationFrame(frame);
})();
