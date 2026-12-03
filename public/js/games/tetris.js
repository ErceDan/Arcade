(function () {
  "use strict";

  var canvas = document.getElementById("gameCanvas");
  var context = canvas.getContext("2d");
  var scoreElement = document.getElementById("score");
  var levelElement = document.getElementById("level");
  var linesElement = document.getElementById("lines");
  var introOverlay = document.getElementById("introOverlay");
  var resultOverlay = document.getElementById("resultOverlay");
  var finalScore = document.getElementById("finalScore");
  var bestScore = document.getElementById("bestScore");
  var saveStatus = document.getElementById("saveStatus");
  var pauseButton = document.getElementById("pauseButton");

  var columns = 10;
  var rows = 20;
  var cellSize = 25;
  var boardX = 48;
  var boardY = 38;
  var shapes = {
    I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    O: [[1, 1], [1, 1]],
    T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
  };
  var colors = {
    I: "#22d3ee", O: "#fbbf24", T: "#a78bfa", S: "#a3e635",
    Z: "#fb7185", J: "#60a5fa", L: "#fb923c",
  };
  var lineScores = [0, 100, 300, 500, 800];
  var state = "intro";
  var board;
  var active;
  var nextPieceType;
  var bag = [];
  var score;
  var lines;
  var level;
  var highScore = Math.max(0, Number.parseInt(localStorage.getItem("neon-arcade-tetris-high-score"), 10) || 0);
  var dropCounter = 0;
  var lastTime = 0;

  function createBoard() {
    return Array.from({ length: rows }, function () { return Array(columns).fill(0); });
  }

  function takeFromBag() {
    if (!bag.length) {
      bag = Object.keys(shapes);
      for (var index = bag.length - 1; index > 0; index -= 1) {
        var randomIndex = Math.floor(Math.random() * (index + 1));
        var temporary = bag[index];
        bag[index] = bag[randomIndex];
        bag[randomIndex] = temporary;
      }
    }
    return bag.pop();
  }

  function cloneShape(type) {
    return shapes[type].map(function (row) { return row.slice(); });
  }

  function spawnPiece() {
    var type = nextPieceType || takeFromBag();
    var matrix = cloneShape(type);
    active = {
      type: type,
      matrix: matrix,
      x: Math.floor((columns - matrix[0].length) / 2),
      y: type === "I" ? -1 : 0,
    };
    nextPieceType = takeFromBag();
    dropCounter = 0;
    if (collides(active, 0, 0, active.matrix)) endGame();
  }

  function reset() {
    board = createBoard();
    bag = [];
    nextPieceType = null;
    score = 0;
    lines = 0;
    level = 1;
    dropCounter = 0;
    spawnPiece();
    updateHud();
  }

  function updateHud() {
    scoreElement.textContent = score;
    levelElement.textContent = level;
    linesElement.textContent = lines;
    bestScore.textContent = highScore;
  }

  function start() {
    if (state !== "intro" && state !== "over") return;
    if (state === "over") reset();
    state = "running";
    introOverlay.classList.remove("is-visible");
    resultOverlay.classList.remove("is-visible");
    pauseButton.textContent = "PAUSA";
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

  function collides(piece, offsetX, offsetY, matrix) {
    for (var row = 0; row < matrix.length; row += 1) {
      for (var column = 0; column < matrix[row].length; column += 1) {
        if (!matrix[row][column]) continue;
        var x = piece.x + column + offsetX;
        var y = piece.y + row + offsetY;
        if (x < 0 || x >= columns || y >= rows) return true;
        if (y >= 0 && board[y][x]) return true;
      }
    }
    return false;
  }

  function move(direction) {
    if (state !== "running" || collides(active, direction, 0, active.matrix)) return false;
    active.x += direction;
    return true;
  }

  function softDrop() {
    if (state !== "running") return;
    if (!collides(active, 0, 1, active.matrix)) {
      active.y += 1;
      score += 1;
      dropCounter = 0;
      updateHud();
    } else {
      lockPiece();
    }
  }

  function hardDrop() {
    if (state !== "running") return;
    var distance = 0;
    while (!collides(active, 0, distance + 1, active.matrix)) distance += 1;
    active.y += distance;
    score += distance * 2;
    dropCounter = 0;
    lockPiece();
  }

  function rotate(direction) {
    if (state !== "running") return false;
    var matrix = active.matrix;
    var rotated = matrix[0].map(function (_, index) {
      if (direction === 1) return matrix.map(function (row) { return row[index]; }).reverse();
      return matrix.map(function (row) { return row[row.length - 1 - index]; });
    });
    var kicks = [
      { x: 0, y: 0 }, { x: -1, y: 0 }, { x: 1, y: 0 },
      { x: -2, y: 0 }, { x: 2, y: 0 }, { x: 0, y: -1 },
    ];

    for (var index = 0; index < kicks.length; index += 1) {
      var kick = kicks[index];
      if (!collides(active, kick.x, kick.y, rotated)) {
        active.x += kick.x;
        active.y += kick.y;
        active.matrix = rotated;
        return true;
      }
    }
    return false;
  }

  function lockPiece() {
    var aboveBoard = false;
    active.matrix.forEach(function (row, rowIndex) {
      row.forEach(function (value, columnIndex) {
        if (!value) return;
        var x = active.x + columnIndex;
        var y = active.y + rowIndex;
        if (y < 0) aboveBoard = true;
        else board[y][x] = active.type;
      });
    });

    if (aboveBoard) {
      endGame();
      return;
    }

    var remaining = board.filter(function (row) { return !row.every(Boolean); });
    var cleared = rows - remaining.length;
    while (remaining.length < rows) remaining.unshift(Array(columns).fill(0));
    board = remaining;

    if (cleared) {
      score += lineScores[cleared] * level;
      lines += cleared;
      level = Math.floor(lines / 10) + 1;
    }
    spawnPiece();
    updateHud();
  }

  function dropInterval() {
    return Math.max(90, 800 - (level - 1) * 65);
  }

  function update(delta) {
    dropCounter += delta * 1000;
    if (dropCounter >= dropInterval()) {
      if (!collides(active, 0, 1, active.matrix)) active.y += 1;
      else lockPiece();
      dropCounter = 0;
    }
  }

  function endGame() {
    if (state === "over") return;
    state = "over";
    finalScore.textContent = score;
    saveStatus.textContent = score > 0 ? "Guardando puntuación..." : "Completa líneas para registrar una puntuación.";
    resultOverlay.classList.add("is-visible");

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("neon-arcade-tetris-high-score", String(highScore));
    }
    updateHud();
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

  function drawBlock(x, y, color, alpha) {
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.shadowBlur = 8;
    context.shadowColor = color;
    context.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
    context.shadowBlur = 0;
    context.fillStyle = "rgb(255 255 255 / 28%)";
    context.fillRect(x + 4, y + 4, cellSize - 8, 4);
    context.restore();
  }

  function drawGhostBlock(x, y) {
    context.strokeStyle = "rgb(207 250 254 / 28%)";
    context.lineWidth = 1;
    context.strokeRect(x + 3.5, y + 3.5, cellSize - 7, cellSize - 7);
  }

  function drawPiece(piece, pieceY, ghost) {
    piece.matrix.forEach(function (row, rowIndex) {
      row.forEach(function (value, columnIndex) {
        if (!value) return;
        var boardRow = pieceY + rowIndex;
        if (boardRow < 0) return;
        var x = boardX + (piece.x + columnIndex) * cellSize;
        var y = boardY + boardRow * cellSize;
        if (ghost) drawGhostBlock(x, y);
        else drawBlock(x, y, colors[piece.type], 1);
      });
    });
  }

  function ghostY() {
    var result = active.y;
    while (!collides(active, 0, result - active.y + 1, active.matrix)) result += 1;
    return result;
  }

  function drawBoard() {
    context.fillStyle = "#020617";
    context.fillRect(boardX, boardY, columns * cellSize, rows * cellSize);

    context.strokeStyle = "rgb(34 211 238 / 9%)";
    context.lineWidth = 1;
    for (var column = 0; column <= columns; column += 1) {
      context.beginPath();
      context.moveTo(boardX + column * cellSize, boardY);
      context.lineTo(boardX + column * cellSize, boardY + rows * cellSize);
      context.stroke();
    }
    for (var row = 0; row <= rows; row += 1) {
      context.beginPath();
      context.moveTo(boardX, boardY + row * cellSize);
      context.lineTo(boardX + columns * cellSize, boardY + row * cellSize);
      context.stroke();
    }

    board.forEach(function (row, rowIndex) {
      row.forEach(function (type, columnIndex) {
        if (!type) return;
        drawBlock(
          boardX + columnIndex * cellSize,
          boardY + rowIndex * cellSize,
          colors[type],
          1
        );
      });
    });

    if (state === "running") drawPiece(active, ghostY(), true);
    drawPiece(active, active.y, false);
    context.strokeStyle = "#22d3ee";
    context.lineWidth = 2;
    context.strokeRect(boardX, boardY, columns * cellSize, rows * cellSize);
  }

  function drawSidePanel() {
    var panelX = 336;
    context.fillStyle = "rgb(8 47 73 / 34%)";
    context.fillRect(panelX, boardY, 202, 164);
    context.strokeStyle = "rgb(103 232 249 / 25%)";
    context.strokeRect(panelX, boardY, 202, 164);

    context.fillStyle = "#7dd3fc";
    context.font = "700 14px Courier New";
    context.textAlign = "left";
    context.fillText("SIGUIENTE", panelX + 16, boardY + 25);

    var matrix = shapes[nextPieceType];
    var previewCell = 20;
    var previewX = panelX + 101 - matrix[0].length * previewCell / 2;
    var previewY = boardY + 48;
    matrix.forEach(function (row, rowIndex) {
      row.forEach(function (value, columnIndex) {
        if (!value) return;
        var x = previewX + columnIndex * previewCell;
        var y = previewY + rowIndex * previewCell;
        context.fillStyle = colors[nextPieceType];
        context.shadowBlur = 8;
        context.shadowColor = colors[nextPieceType];
        context.fillRect(x + 1, y + 1, previewCell - 2, previewCell - 2);
      });
    });
    context.shadowBlur = 0;

    context.fillStyle = "#7dd3fc";
    context.font = "700 13px Courier New";
    context.fillText("CONTROLES", panelX, 260);
    context.fillStyle = "#cffafe";
    context.font = "12px Courier New";
    context.fillText("← →  MOVER", panelX, 290);
    context.fillText("↑ / Z  ROTAR", panelX, 316);
    context.fillText("↓  BAJAR", panelX, 342);
    context.fillText("ESPACIO  SOLTAR", panelX, 368);
    context.fillText("P  PAUSA", panelX, 394);
  }

  function draw() {
    var gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#071a27");
    gradient.addColorStop(1, "#020617");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawBoard();
    drawSidePanel();

    if (state === "paused") {
      context.fillStyle = "rgb(2 6 23 / 72%)";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#cffafe";
      context.font = "700 28px Courier New";
      context.textAlign = "center";
      context.fillText("PAUSA", canvas.width / 2, canvas.height / 2);
    }
  }

  function frame(time) {
    if (!lastTime) lastTime = time;
    var delta = Math.min((time - lastTime) / 1000, .05);
    lastTime = time;
    if (state === "running") update(delta);
    draw();
    requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", function (event) {
    var key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowdown", "arrowup", " "].includes(key) || event.code === "Space") {
      event.preventDefault();
    }

    if (key === "p" || event.key === "Escape") {
      if (!event.repeat) togglePause();
      return;
    }
    if (key === "r") {
      if (!event.repeat) restart();
      return;
    }
    if ((state === "intro" || state === "over") && (event.code === "Space" || event.key === "ArrowUp" || event.key === "Enter")) {
      if (!event.repeat) start();
      return;
    }
    if (state !== "running") return;

    if (event.key === "ArrowLeft") move(-1);
    else if (event.key === "ArrowRight") move(1);
    else if (event.key === "ArrowDown") softDrop();
    else if ((event.key === "ArrowUp" || key === "x") && !event.repeat) rotate(1);
    else if (key === "z" && !event.repeat) rotate(-1);
    else if (event.code === "Space" && !event.repeat) hardDrop();
  });

  var actions = {
    left: function () { move(-1); },
    right: function () { move(1); },
    down: softDrop,
    rotate: function () { rotate(1); },
    drop: hardDrop,
  };
  document.querySelectorAll("[data-action]").forEach(function (button) {
    button.addEventListener("click", function () {
      var action = actions[button.dataset.action];
      if (action) action();
    });
  });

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
