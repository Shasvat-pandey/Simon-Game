var buttonColours = ["red", "blue", "green", "yellow"];
var keyMap = {
  q: "green",
  w: "red",
  a: "yellow",
  s: "blue"
};

var BEST_SCORE_KEY = "simon-best-score";
var MUTED_KEY = "simon-muted";

var gamePattern = [];
var userClickedPattern = [];
var started = false;
var level = 0;
var bestScore = loadBestScore();
var isMuted = loadMuted();
var isPlayingSequence = false;
var awaitingNextLevel = false;
var isNewBest = false;
var timers = [];

var audioUnlocked = false;
var sounds = {};
["red", "blue", "green", "yellow", "wrong"].forEach(function(name) {
  var audio = new Audio("sounds/" + name + ".mp3");
  audio.preload = "auto";
  sounds[name] = audio;
});

updateHud();
updateMuteButton();

function loadBestScore() {
  try {
    var saved = parseInt(localStorage.getItem(BEST_SCORE_KEY), 10);
    return isNaN(saved) || saved < 0 ? 0 : saved;
  } catch (e) {
    return 0;
  }
}

function saveBestScore(value) {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(value));
  } catch (e) {
    // Ignore storage errors (e.g., private browsing)
  }
}

function loadMuted() {
  try {
    return localStorage.getItem(MUTED_KEY) === "true";
  } catch (e) {
    return false;
  }
}

function saveMuted(value) {
  try {
    localStorage.setItem(MUTED_KEY, String(value));
  } catch (e) {
    // Ignore storage errors
  }
}

function schedule(fn, delay) {
  var id = setTimeout(fn, delay);
  timers.push(id);
  return id;
}

function clearAllTimers() {
  timers.forEach(function(id) {
    clearTimeout(id);
  });
  timers = [];
}

function updateHud() {
  $("#level-value").text(level);
  $("#best-value").text(bestScore);
}

function updateMuteButton() {
  $("#mute-btn")
    .text(isMuted ? "Sound: Off" : "Sound: On")
    .attr("aria-pressed", String(isMuted))
    .attr("aria-label", isMuted ? "Unmute sound" : "Mute sound");
}

function vibrate(pattern) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch (e) {
      // Ignore vibration errors
    }
  }
}

function unlockOtherSounds(skipName) {
  if (audioUnlocked) {
    return;
  }
  audioUnlocked = true;
  Object.keys(sounds).forEach(function(name) {
    if (name === skipName) {
      return;
    }
    var audio = sounds[name];
    audio.muted = true;
    var p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(function() {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }).catch(function() {
        audio.muted = false;
      });
    } else {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    }
  });
}

function getStepTiming(currentLevel) {
  var stepInterval = Math.max(280, 650 - (currentLevel - 1) * 35);
  var flashDuration = Math.max(180, Math.round(stepInterval * 0.6));
  return {
    stepInterval: stepInterval,
    flashDuration: flashDuration
  };
}

function startGame() {
  if (started) {
    return;
  }
  clearAllTimers();
  $("body").removeClass("game-over");
  $("#level-title").removeClass("new-best");
  started = true;
  level = 0;
  gamePattern = [];
  userClickedPattern = [];
  awaitingNextLevel = false;
  isPlayingSequence = false;
  isNewBest = false;
  $("#start-btn").addClass("is-hidden").prop("disabled", true);
  var firstColor = nextSequence();
  unlockOtherSounds(isMuted ? null : firstColor);
}

$("#start-btn").on("click", function() {
  startGame();
});

$("#mute-btn").on("click", function() {
  isMuted = !isMuted;
  saveMuted(isMuted);
  updateMuteButton();
  if (!isMuted && !audioUnlocked) {
    unlockOtherSounds(null);
  }
});

$(document).on("keydown", function(event) {
  var ignoredKeys = ["Tab", "Shift", "Control", "Alt", "Meta", "CapsLock", "Escape"];
  if (ignoredKeys.indexOf(event.key) !== -1) {
    return;
  }
  if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) {
    return;
  }

  if (!started) {
    // Let native button activation handle Enter/Space on focused buttons
    if ($(event.target).is("button") && (event.key === "Enter" || event.key === " ")) {
      return;
    }
    startGame();
    return;
  }

  var mappedColor = keyMap[event.key.toLowerCase()];
  if (mappedColor) {
    event.preventDefault();
    handlePadInput(mappedColor);
  }
});

$(".btn").on("click", function() {
  handlePadInput($(this).attr("id"));
});

function handlePadInput(userChosenColour) {
  if (!started || isPlayingSequence || awaitingNextLevel) {
    return;
  }
  userClickedPattern.push(userChosenColour);

  playSound(userChosenColour);
  animatePress(userChosenColour);
  vibrate(25);
  checkAnswer(userClickedPattern.length - 1);
}

function checkAnswer(currentLevel) {
  if (gamePattern[currentLevel] === userClickedPattern[currentLevel]) {
    if (userClickedPattern.length === gamePattern.length) {
      if (level > bestScore) {
        bestScore = level;
        saveBestScore(bestScore);
        isNewBest = true;
        updateHud();
      }
      awaitingNextLevel = true;
      $("#level-title").text("Nice!");
      schedule(function() {
        awaitingNextLevel = false;
        nextSequence();
      }, 1000);
    }
  } else {
    clearAllTimers();
    $(".btn").removeClass("is-flashing pressed");
    playSound("wrong");
    vibrate([80, 40, 80]);
    $("body").addClass("game-over");
    if (isNewBest) {
      $("#level-title").text("New Best: " + bestScore + "!").addClass("new-best");
    } else {
      $("#level-title").text("Game Over!");
    }
    $("#start-btn").text("Restart").removeClass("is-hidden").prop("disabled", false);

    schedule(function() {
      $("body").removeClass("game-over");
    }, 300);

    startOver();
  }
}

function nextSequence() {
  userClickedPattern = [];
  level++;
  updateHud();
  $("#level-title").text("Watch...");

  var randomNumber = Math.floor(Math.random() * 4);
  var randomChosenColour = buttonColours[randomNumber];
  gamePattern.push(randomChosenColour);

  playSequence();
  return randomChosenColour;
}

function playSequence() {
  isPlayingSequence = true;
  $(".btn").removeClass("is-flashing");
  var timing = getStepTiming(level);

  gamePattern.forEach(function(color, index) {
    if (index === 0) {
      flashPad(color, timing.flashDuration);
    } else {
      schedule(function() {
        flashPad(color, timing.flashDuration);
      }, index * timing.stepInterval);
    }
  });

  var totalDuration = (gamePattern.length - 1) * timing.stepInterval + timing.flashDuration + 80;
  schedule(function() {
    isPlayingSequence = false;
    $("#level-title").text("Level " + level);
  }, totalDuration);
}

function flashPad(color, duration) {
  var $pad = $("#" + color);
  $pad.addClass("is-flashing");
  playSound(color);
  schedule(function() {
    $pad.removeClass("is-flashing");
  }, duration);
}

function animatePress(currentColor) {
  $("#" + currentColor).addClass("pressed");
  // keep the pressed effect visible for 200ms
  schedule(function() {
    $("#" + currentColor).removeClass("pressed");
  }, 200);
}

function playSound(name) {
  if (isMuted) {
    return;
  }
  var audio = sounds[name];
  if (!audio) {
    return;
  }
  audio.muted = false;
  audio.currentTime = 0;
  var playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(function() {
      // Ignore autoplay errors before user gesture
    });
  }
}

function startOver() {
  level = 0;
  gamePattern = [];
  userClickedPattern = [];
  started = false;
  isPlayingSequence = false;
  awaitingNextLevel = false;
  isNewBest = false;
}
