var buttonColours = ["red", "blue", "green", "yellow"];
var gamePattern = [];
var userClickedPattern = [];
var started = false;
var level = 0;
var awaitingNextLevel = false;

function startGame() {
  if (started) {
    return;
  }
  started = true;
  awaitingNextLevel = false;
  $("#start-btn").addClass("is-hidden").prop("disabled", true);
  $("#level-title").text("Level " + level);
  nextSequence();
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
}

function animatePress(currentColor) {
  $("#" + currentColor).addClass("pressed");
  // keep the pressed effect visible for 200ms
  setTimeout(function() {
    $("#" + currentColor).removeClass("pressed");
  }, 200);
}

function playSound(name) {
  var audio = new Audio("sounds/" + name + ".mp3");
  audio.play();
}

function startOver() {
  level = 0;
  gamePattern = [];
  started = false;
  awaitingNextLevel = false;
}
