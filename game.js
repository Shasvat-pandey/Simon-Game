var buttonColours = ["red", "blue", "green", "yellow"];
var gamePattern = [];
var userClickedPattern = [];
var started = false;
var level = 0;
var awaitingNextLevel = false;

var audioUnlocked = false;
var sounds = {};
["red", "blue", "green", "yellow", "wrong"].forEach(function(name) {
  var audio = new Audio("sounds/" + name + ".mp3");
  audio.preload = "auto";
  sounds[name] = audio;
});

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

function startGame() {
  if (started) {
    return;
  }
  started = true;
  awaitingNextLevel = false;
  $("#start-btn").addClass("is-hidden").prop("disabled", true);
  $("#level-title").text("Level " + level);
  var firstColor = nextSequence();
  unlockOtherSounds(firstColor);
}

$("#start-btn").on("click", function() {
  startGame();
});

$(document).on("keydown", function(event) {
  if (started) {
    return;
  }
  var ignoredKeys = ["Tab", "Shift", "Control", "Alt", "Meta", "CapsLock", "Escape"];
  if (ignoredKeys.indexOf(event.key) !== -1) {
    return;
  }
  // Let native button activation handle Enter/Space on focused buttons
  if ($(event.target).is("button") && (event.key === "Enter" || event.key === " ")) {
    return;
  }
  startGame();
});

$(".btn").on("click", function() {
  if (!started || awaitingNextLevel) {
    return;
  }
  var userChosenColour = $(this).attr("id");
  userClickedPattern.push(userChosenColour);

  playSound(userChosenColour);
  animatePress(userChosenColour);
  checkAnswer(userClickedPattern.length - 1);
});

function checkAnswer(currentLevel) {
  if (gamePattern[currentLevel] === userClickedPattern[currentLevel]) {
    if (userClickedPattern.length === gamePattern.length) {
      awaitingNextLevel = true;
      // wait 1.5 seconds before next sequence
      setTimeout(function() {
        awaitingNextLevel = false;
        nextSequence();
      }, 1500);
    }
  } else {
    playSound("wrong");
    $("body").addClass("game-over");
    $("#level-title").text("Game Over!");
    $("#start-btn").text("Restart").removeClass("is-hidden").prop("disabled", false);

    setTimeout(function() {
      $("body").removeClass("game-over");
    }, 300);

    startOver();
  }
}

function nextSequence() {
  userClickedPattern = [];
  level++;
  $("#level-title").text("Level " + level);
  var randomNumber = Math.floor(Math.random() * 4);
  var randomChosenColour = buttonColours[randomNumber];
  gamePattern.push(randomChosenColour);

  // slower flash animation using opacity so grid layout never shifts
  $("#" + randomChosenColour).stop(true, true).fadeTo(600, 0.15).fadeTo(600, 1);
  playSound(randomChosenColour);
  return randomChosenColour;
}

function animatePress(currentColor) {
  $("#" + currentColor).addClass("pressed");
  // keep the pressed effect visible for 200ms
  setTimeout(function() {
    $("#" + currentColor).removeClass("pressed");
  }, 200);
}

function playSound(name) {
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
  started = false;
  awaitingNextLevel = false;
}
