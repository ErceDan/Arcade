(function () {
  "use strict";

  var canvas = document.getElementById("gameCanvas");
  var context = canvas.getContext("2d");
  var scoreElement = document.getElementById("score");
  var highScoreElement = document.getElementById("highScore");
  var gatesElement = document.getElementById("gates");
  var introOverlay = document.getElementById("introOverlay");
  var resultOverlay = document.getElementById("resultOverlay");
  var resultTitle = document.getElementById("resultTitle");
  var finalScore = document.getElementById("finalScore");
  var saveStatus = document.getElementById("saveStatus");
  var pauseButton = document.getElementById("pauseButton");

  var groundHeight = 52;
  var gravity = 1350;
  var flapVelocity = -410;
  var pipeSpacing = 225;
  var state = "intro";
  var bird;
  var pipes;
  var score;
  var pipesPassed;
  var highScore = Math.max(0, Number.parseInt(localStorage.getItem("neon-arcade-flappy-high-score"), 10) || 0);
  var lastTime = 0;
  var worldOffset = 0;
  var particles = [];

  function reset() {
    bird = { x: 150, y: 270, width: 34, height: 24, vy: 0 };
    pipes = [];
    score = 0;
    pipesPassed = 0;
    worldOffset = 0;
    particles = [];
    updateHud();
  }

  function updateHud() {
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    gatesElement.textContent = pipesPassed;
  }

  function start() {
    if (state !== "intro" && state !== "over") return;
    if (state === "over") reset();
    state = "running";
    introOverlay.classList.remove("is-visible");
    resultOverlay.classList.remove("is-visible");
    pauseButton.textContent = "PAUSA";
    addPipe(canvas.width + 70);
    bird.vy = flapVelocity;
    emitFlapParticles();
  }

  function restart() {
    reset();
    state = "intro";
    resultOverlay.classList.remove("is-visible");
    introOverlay.classList.add("is-visible");
    pauseButton.textContent = "PAUSA";
  }

  function togglePause() {
    if (state === "running") {
      state = "paused";
      pauseButton.textContent = "SEGUIR";
    } else if (state === "paused") {
      state = "running";
      pauseButton.textContent = "PAUSA";
    }
  }

  function flap() {
    if (state === "intro" || state === "over") {
      start();
      return;
    }
    if (state !== "running") return;
    bird.vy = flapVelocity;
    emitFlapParticles();
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function pipeSpeed() {
    return Math.min(285, 175 + pipesPassed * 4);
  }

  function addPipe(x) {
    var gapSize = Math.max(134, 180 - pipesPassed * 1.5);
    var margin = 72;
    var maxTop = canvas.height - groundHeight - margin - gapSize;
    var gapTop = margin + Math.random() * Math.max(1, maxTop - margin);
    pipes.push({
      x: x,
      width: 72,
      gapTop: gapTop,
      gapBottom: gapTop + gapSize,
      scored: false,
    });
  }

  function update(delta) {
    var speed = pipeSpeed();
    worldOffset += speed * delta;
    bird.vy = Math.min(650, bird.vy + gravity * delta);
    bird.y += bird.vy * delta;

    if (bird.y - bird.height / 2 <= 0 || bird.y + bird.height / 2 >= canvas.height - groundHeight) {
      endGame();
      return;
    }

    pipes.forEach(function (pipe) {
      pipe.x -= speed * delta;
    });

    var lastPipe = pipes[pipes.length - 1];
    if (!lastPipe || lastPipe.x < canvas.width - pipeSpacing) {
      addPipe(canvas.width);
    }

    var birdLeft = bird.x - bird.width / 2 + 4;
    var birdRight = bird.x + bird.width / 2 - 4;
    var birdTop = bird.y - bird.height / 2 + 3;
    var birdBottom = bird.y + bird.height / 2 - 3;

    for (var index = 0; index < pipes.length; index += 1) {
      var pipe = pipes[index];
      var overlapsX = birdRight > pipe.x && birdLeft < pipe.x + pipe.width;
      if (overlapsX && (birdTop < pipe.gapTop || birdBottom > pipe.gapBottom)) {
        endGame();
        return;
      }
      if (!pipe.scored && pipe.x + pipe.width < bird.x) {
        pipe.scored = true;
        pipesPassed += 1;
        score = pipesPassed * 100;
        updateHud();
      }
    }

    pipes = pipes.filter(function (pipe) { return pipe.x + pipe.width > 0; });
    updateParticles(delta);
  }

  function endGame() {
    if (state === "over") return;
    state = "over";
    finalScore.textContent = score;
    resultTitle.textContent = pipesPassed > 0 ? "FIN DE VUELO" : "NAVE PERDIDA";
    saveStatus.textContent = score > 0 ? "Guardando puntuación..." : "Atraviesa una tubería para registrar una puntuación.";
    resultOverlay.classList.add("is-visible");

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("neon-arcade-flappy-high-score", String(highScore));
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

  function emitFlapParticles() {
    for (var index = 0; index < 8; index += 1) {
      particles.push({
        x: bird.x - 17,
        y: bird.y + (Math.random() - .5) * 12,
        dx: -70 - Math.random() * 100,
        dy: (Math.random() - .5) * 90,
        life: .45 + Math.random() * .25,
        color: index % 2 ? "#fbbf24" : "#67e8f9",
      });
    }
  }

  function updateParticles(delta) {
    particles.forEach(function (particle) {
      particle.x += particle.dx * delta;
      particle.y += particle.dy * delta;
      particle.life -= delta;
    });
    particles = particles.filter(function (particle) { return particle.life > 0; });
  }

  function drawBackground() {
    var gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#071a27");
    gradient.addColorStop(1, "#020617");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "rgb(125 211 252 / 55%)";
    for (var star = 0; star < 45; star += 1) {
      var x = (star * 97 - worldOffset * .15) % canvas.width;
      if (x < 0) x += canvas.width;
      var y = (star * 137) % (canvas.height - groundHeight - 30);
      context.fillRect(x, y, star % 8 === 0 ? 2 : 1, star % 8 === 0 ? 2 : 1);
    }

    context.fillStyle = "#071522";
    for (var building = 0; building < 14; building += 1) {
      var buildingX = building * 46 - (worldOffset * .08) % 46;
      var buildingHeight = 28 + (building * 37) % 82;
      context.fillRect(buildingX, canvas.height - groundHeight - buildingHeight, 40, buildingHeight);
    }
  }

  function drawPipes() {
    var groundY = canvas.height - groundHeight;
    context.save();
    context.shadowBlur = 12;
    context.shadowColor = "#22d3ee";

    pipes.forEach(function (pipe) {
      context.fillStyle = "#0e7490";
      context.fillRect(pipe.x, 0, pipe.width, pipe.gapTop);
      context.fillRect(pipe.x, pipe.gapBottom, pipe.width, groundY - pipe.gapBottom);

      context.fillStyle = "#22d3ee";
      context.fillRect(pipe.x - 4, pipe.gapTop - 15, pipe.width + 8, 15);
      context.fillRect(pipe.x - 4, pipe.gapBottom, pipe.width + 8, 15);

      context.strokeStyle = "#a5f3fc";
      context.lineWidth = 1;
      context.strokeRect(pipe.x + .5, .5, pipe.width - 1, pipe.gapTop - 1);
      context.strokeRect(pipe.x + .5, pipe.gapBottom + .5, pipe.width - 1, groundY - pipe.gapBottom - 1);
    });
    context.restore();
  }

  function drawGround() {
    var groundY = canvas.height - groundHeight;
    context.fillStyle = "#081a23";
    context.fillRect(0, groundY, canvas.width, groundHeight);
    context.fillStyle = "#22d3ee";
    context.fillRect(0, groundY, canvas.width, 3);

    context.strokeStyle = "rgb(34 211 238 / 25%)";
    context.lineWidth = 2;
    for (var x = -32 - (worldOffset % 32); x < canvas.width + 32; x += 32) {
      context.beginPath();
      context.moveTo(x, canvas.height);
      context.lineTo(x + 32, groundY);
      context.stroke();
    }
  }

  function drawBird() {
    context.save();
    context.translate(bird.x, bird.y);
    context.rotate(clamp(bird.vy / 850, -.45, .75));
    context.shadowBlur = 18;
    context.shadowColor = "#fbbf24";
    context.fillStyle = "#fbbf24";
    context.beginPath();
    context.moveTo(20, 0);
    context.lineTo(-16, -12);
    context.lineTo(-9, 0);
    context.lineTo(-16, 12);
    context.closePath();
    context.fill();

    context.shadowBlur = 0;
    context.fillStyle = "#fff7ed";
    context.beginPath();
    context.arc(5, -4, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawParticles() {
    context.save();
    particles.forEach(function (particle) {
      context.globalAlpha = clamp(particle.life / .7, 0, 1);
      context.fillStyle = particle.color;
      context.fillRect(particle.x, particle.y, 3, 3);
    });
    context.restore();
  }

  function draw() {
    drawBackground();
    drawPipes();
    drawGround();
    drawParticles();
    drawBird();

    if (state === "paused") {
      context.fillStyle = "rgb(2 6 23 / 65%)";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#cffafe";
      context.font = "700 28px Courier New";
      context.textAlign = "center";
      context.fillText("PAUSA", canvas.width / 2, canvas.height / 2);
    }
  }

  function frame(time) {
    if (!lastTime) lastTime = time;
    var delta = Math.min((time - lastTime) / 1000, .035);
    lastTime = time;
    if (state === "running") update(delta);
    draw();
    requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", function (event) {
    if (event.code === "Space" || event.key === "ArrowUp") event.preventDefault();
    if (event.repeat) return;

    if (event.code === "Space" || event.key === "ArrowUp") {
      flap();
    } else if (event.key.toLowerCase() === "p" || event.key === "Escape") {
      togglePause();
    } else if (event.key.toLowerCase() === "r") {
      restart();
    }
  });

  canvas.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    flap();
  });
  document.getElementById("flapButton").addEventListener("click", flap);
  document.getElementById("startButton").addEventListener("click", start);
  document.getElementById("playAgainButton").addEventListener("click", start);
  document.getElementById("restartButton").addEventListener("click", restart);
  pauseButton.addEventListener("click", togglePause);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state === "running") togglePause();
  });
  window.addEventListener("blur", function () {
    if (state === "running") togglePause();
  });

  reset();
  requestAnimationFrame(frame);
})();
