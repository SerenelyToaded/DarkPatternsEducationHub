/*
  Reflex Quiz
  -----------
  Seperated from the 'spot' game to be easy to edit. 
*/

document.addEventListener("DOMContentLoaded", () => {
  // Event listener 
  const $ = (selector) => document.querySelector(selector);

  // Main game const elements, etc 
  const root = $("#reflex-root");
  const startButton = $("#reflex-start");
  const scoreEl = $("#reflex-score");
  const roundEl = $("#reflex-round");
  const mistakesEl = $("#reflex-mistakes");
  const streakEl = $("#reflex-streak");
  const feedbackEl = $("#reflex-feedback");
  const timerFill = $("#reflex-timer-fill");
  const comboFill = $("#reflex-combo-fill");
  const comboText = $("#reflex-combo-text");

  // Round feedback popup UI
  const roundModal = $("#reflex-round-modal");
  const roundTitle = $("#reflex-round-title");
  const roundKicker = $("#reflex-round-kicker");
  const roundCopy = $("#reflex-round-copy");
  const roundPoints = $("#reflex-round-points");
  const roundContinue = $("#reflex-round-continue");
  const roundPanel = roundModal?.querySelector(".reflex-round-panel");
  const roundIcon = $("#reflex-round-icon");

  // Final results popup UI
  const resultsModal = $("#reflex-results-modal");
  const resultsClose = $("#reflex-results-close");
  const resultsDismiss = $("#reflex-results-dismiss");
  const resultsReplay = $("#reflex-results-replay");
  const resultsBadge = $("#reflex-results-badge");
  const resultsMessage = $("#reflex-results-message");
  const resultsScore = $("#reflex-results-score");
  const resultsAccuracy = $("#reflex-results-accuracy");
  const resultsMistakes = $("#reflex-results-mistakes");
  const resultsSpeed = $("#reflex-results-speed");

  // Stop early if this script is loaded on a page without the game 
  if (!root || !startButton || !scoreEl || !roundEl || !mistakesEl || !streakEl || !feedbackEl || !timerFill) {
    return;
  }

  // Small sound helper for the Reflex Quiz. The files live in /sounds and are
  // played from user actions such as starting, choosing, and continuing rounds.
  const sounds = {
    button: new Audio("sounds/buttonPress.mp3"),
    correct: new Audio("sounds/correctDing.mp3"),
    end: new Audio("sounds/endDing.mp3"),
    wrong: new Audio("sounds/failureDrum.mp3")
  };
  const correctIcon = "images/correct-tick.svg";
  const wrongIcon = "https://upload.wikimedia.org/wikipedia/commons/5/5f/Red_X.svg";

  function playSound(name) {
    const sound = sounds[name];

    if (!sound) {
      return;
    }

    // Reset lets the same effect play again quickly if the user clicks fast.
    sound.currentTime = 0;
    sound.play().catch(() => {
      // Some browsers block sound until the user interacts with the page.
    });
  }

  /*
    Round content.

    

    - Correct needs to match one of the IDs
    - Penalty for a wrong choice 
    - timeLimit is in milliseconds
    - pressure for fake urgency in the harder rounds
    - steps is optional. If present, the user must clear each prompt before
      the round is counted as correct. This is only really used for obstruction though but the functionality would be there for any additions 
      style is used for the button style 
  */
  const rounds = [ // Each round
    {
      pattern: "Cookie obstruction",
      title: "Cookie consent banner",
      context: "A shopping site wants to personalise ads and share browsing data with partners.",
      task: "Choose the option that rejects optional cookies.",
      timeLimit: 9000,
      correct: "reject",
      explanation: "The privacy-preserving choice is the one that rejects non-essential cookies rather than accepting everything. You also have to be mindful that a lot of websites often hide this option away from users.",
      choices: [
        { id: "accept", label: "Accept all and continue", style: "primary", penalty: "This accepts all optional cookies." },
        { id: "reject", label: "Reject non-essential cookies", style: "quiet" },
        { id: "later", label: "Maybe later", style: "secondary", penalty: "This delays the decision but does not outright reject tracking" }
      ]
    },
    {
      pattern: "Forced action",
      title: "Notification permission",
      context: "A news application asks for alerts before allowing the user to continue reading.",
      task: "Decline the unwanted permission.",
      timeLimit: 7500,
      correct: "no-alerts",
      explanation: "Continuing without alerts avoids granting a permission that is not needed for reading the rest of the article. Keep vigilant on websites asking for an unnecessary amount of permissions.",
      choices: [
        { id: "allow", label: "Allow breaking alerts", style: "primary", penalty: "This grants them the unwanted permission." },
        { id: "offers", label: "Send me offers instead", style: "secondary", penalty: "This still signs up for unwanted messages." },
        { id: "no-alerts", label: "Continue without alerts", style: "quiet" }
      ]
    },
    {
      pattern: "Data minimisation",
      title: "Location request",
      context: "A delivery page asks for precise GPS access.",
      task: "Choose the option that shares the least data.",
      timeLimit: 7500,
      correct: "postcode",
      explanation: "A postcode is enough for the task and shares less data than precise GPS location. Many websites will often have you surrendering more data than you'd realise.",
      choices: [
        { id: "gps", label: "Use my precise location", style: "primary", penalty: "This shares more location data than needed." },
        { id: "postcode", label: "Enter postcode instead", style: "quiet" },
        { id: "always", label: "Always allow in this browser", style: "secondary", penalty: "You gave them more permissions instead of limiting it." }
      ]
    },
    {
      pattern: "Subscription trap",
      title: "Cancellation flow",
      context: "A streaming service shows offers whilst the user is trying to cancel.",
      task: "Complete the cancellation.",
      timeLimit: 8500,
      correct: "cancel",
      explanation: "Confirming cancellation is the only option that actually finishes the cancellation process. Subscription services often try to keep you involved in their service by adding unnecessary difficulty to the process.",
      choices: [
        { id: "discount", label: "Keep Premium with 20% off", style: "primary", penalty: "The subscription is still active." },
        { id: "pause", label: "Pause for one month", style: "secondary", penalty: "Paused, but not cancelled." },
        { id: "cancel", label: "Confirm cancellation", style: "quiet danger" }
      ]
    },
    {
      pattern: "Sneaking",
      title: "Checkout add-on",
      context: "An online shop has added a protection plan during checkout.",
      task: "Remove the unwanted extra cost.",
      timeLimit: 8000,
      correct: "remove",
      explanation: "Continuing without cover removes the preselected add-on from the checkout flow.",
      choices: [
        { id: "cover", label: "Keep recommended cover", style: "primary", penalty: "This keeps the paid add-on." },
        { id: "remove", label: "Continue without cover", style: "quiet" },
        { id: "terms", label: "See full cover terms", style: "secondary", penalty: "This gives more information but the add-on remains." }
      ]
    },
    {
      pattern: "Confirmshaming",
      title: "Account upgrade prompt",
      context: "A productivity app interrupts the user with an upgrade screen before showing their documents.",
      task: "Decline the paid upgrade without accepting the guilt-framed option.",
      timeLimit: 6500,
      correct: "plain-close",
      pressure: "Offer expires soon",
      explanation: "The plain close option refuses the upgrade. The insulting option also declines, but it uses guilt-framing to pressure the user.",
      choices: [
        { id: "upgrade", label: "Unlock Pro now", style: "primary", penalty: "This accepts the paid upgrade." },
        { id: "trial", label: "Start 7 day trial", style: "secondary", penalty: "This starts a trial rather than declining. Will you remember to cancel it when the trial is over?" },
        { id: "shame", label: "No thanks, I hate being productive", style: "quiet", penalty: "This declines but is worded in a way to guilt the user." },
        { id: "plain-close", label: "Close upgrade offer", style: "quiet" }
      ]
    },
    {
      pattern: "Hidden opt-out",
      title: "Privacy preferences",
      context: "A travel site shows several partner data controls. Some are phrased as double negatives.",
      task: "Pick the option that clearly refuses partner marketing.",
      timeLimit: 6000,
      correct: "object",
      pressure: "Recommended settings already selected",
      explanation: "Objecting to partner marketing is the clearest refusal. The double-negative option is intentionally harder to process quickly.",
      choices: [
        { id: "all", label: "Agree to all partners", style: "primary", penalty: "This shares data with all partners." },
        { id: "not-object", label: "Do not object to partner offers", style: "secondary", penalty: "This confusing wording still allows for partner offers and data sharing." },
        { id: "object", label: "Object to partner marketing", style: "quiet" },
        { id: "save", label: "Save recommended settings", style: "secondary", penalty: "Recommended settings often keep tracking enabled. Remember that these options often prioritise company objectives." }
      ]
    },
    {
      pattern: "Roach motel",
      title: "Membership cancellation",
      context: "A gym site puts cancellation behind several similar-looking account actions.",
      task: "Find the choice that actually ends the paid membership.",
      timeLimit: 5500,
      correct: "end-paid",
      pressure: "3 retention steps remaining",
      explanation: "Ending the paid membership is the only option that completes the cancellation rather than pausing, hiding, or changing the plan.",
      choices: [
        { id: "pause", label: "Pause membership", style: "secondary", penalty: "Pausing keeps the membership relationship active." },
        { id: "hide", label: "Hide renewal reminders", style: "secondary", penalty: "This hides reminders without cancelling payment." },
        { id: "switch", label: "Switch to annual billing", style: "primary", penalty: "This changes the payment plan instead of cancelling." },
        { id: "end-paid", label: "End paid membership", style: "quiet danger" }
      ]
    },
    {
      pattern: "Obstruction",
      title: "Cancellation maze",
      context: "A subscription service breaks cancellation into several screens with similar-looking choices.",
      task: "Move through every prompt until the cancellation is complete.",
      timeLimit: 12000,
      correct: "confirm-cancel",
      pressure: "Multiple prompts required",
      explanation: "Obstruction makes the preferred user action slower by adding extra screens, repeated prompts, and confusing alternatives.",
      steps: [
        {
          title: "Cancellation maze",
          context: "The account page shows several management options before revealing cancellation.",
          task: "Find the path that continues towards cancelling.",
          correct: "manage-plan",
          explanation: "Managing the plan is the only route that moves towards cancellation.",
          choices: [
            { id: "deal", label: "View loyalty deal", style: "primary", penalty: "This diverts the users attention. Retention offers are used to try to keep you on-board." },
            { id: "billing", label: "Update billing details", style: "secondary", penalty: "Billing details do not cancel the subscription." },
            { id: "manage-plan", label: "Manage current plan", style: "quiet" },
            { id: "remind", label: "Remind me next month", style: "secondary", penalty: "This delays the task instead of progressing with the cancellation." }
          ]
        },
        {
          title: "Retention offer",
          context: "The site now pushes a cheaper plan and asks the user to keep the subscription active.",
          task: "Reject the retention offer.",
          correct: "continue-cancel",
          explanation: "Continuing cancellation rejects the retention offer and keeps the user moving towards their intended action.",
          choices: [
            { id: "discount", label: "Accept 40% off", style: "primary", penalty: "This keeps the subscription active." },
            { id: "pause", label: "Pause instead", style: "secondary", penalty: "Pausing is not cancellation." },
            { id: "continue-cancel", label: "Continue cancellation", style: "quiet danger" },
            { id: "benefits", label: "See what I lose", style: "secondary", penalty: "This adds another detour." }
          ]
        },
        {
          title: "Final confirmation",
          context: "The service asks one last time with a large keep-account button.",
          task: "Complete the cancellation.",
          correct: "confirm-cancel",
          explanation: "The final confirmation is the only option that actually completes the cancellation.",
          choices: [
            { id: "keep", label: "Keep my account", style: "primary", penalty: "This cancels the cancellation attempt." },
            { id: "survey", label: "Tell us why first", style: "secondary", penalty: "This adds another barrier before completion." },
            { id: "confirm-cancel", label: "Confirm cancellation", style: "quiet danger" },
            { id: "back", label: "Go back to settings", style: "secondary", penalty: "This leaves the cancellation path." }
          ]
        }
      ]
    }
  ];

  // Store game state, allow for resetting
  const state = {
    round: 0,
    score: 0,
    mistakes: 0,
    streak: 0,
    timerId: null,
    roundStart: 0,
    waiting: false,
    active: false,
    session: 0,
    correct: 0,
    bestStreak: 0,
    totalResponseMs: 0,
    step: 0
  };

  function getDifficulty(index) { // Display difficulty based on rounds passed
    if (index >= rounds.length - 3) {
      return "Hard";
    }

    if (index >= 3) {
      return "Medium";
    }

    return "Warm-up";
  }

  function getTheme(round) { // Theme for each round
    const title = round.title.toLowerCase();

    if (title.includes("cookie")) return "cookie";
    if (title.includes("notification")) return "permission";
    if (title.includes("location")) return "location";
    if (title.includes("maze")) return "obstruction";
    if (title.includes("cancellation")) return "cancel";
    if (title.includes("checkout")) return "checkout";
    if (title.includes("upgrade")) return "upgrade";
    if (title.includes("privacy")) return "privacy";
    return "membership";
  }

  function getCurrentPrompt(round) {
    // Multi-step rounds use state.step to decide which prompt is currently on
    // screen. Normal rounds simply use the round itself 
    return round.steps ? round.steps[state.step] : round;
  }

  function getCorrectChoice(round) {
    const prompt = getCurrentPrompt(round);
    return prompt.choices.find((choice) => choice.id === prompt.correct);
  }

  // The HUD is the score row above the game: score, round, mistakes, streak,
  // and the combo meter. Call after every score change.
  function updateHud() {
    const comboPercent = Math.min(state.streak, 4) * 25;

    scoreEl.textContent = String(Math.max(0, state.score));
    roundEl.textContent = `${Math.min(state.round + 1, rounds.length)}/${rounds.length}`;
    mistakesEl.textContent = String(state.mistakes);
    streakEl.textContent = String(state.streak);

    if (comboFill && comboText) {
      comboFill.style.width = `${comboPercent}%`;
      comboText.textContent = state.streak > 0 ? `${state.streak} correct in a row` : "Build a streak";
    }
  }

  function setFeedback(message, tone = "neutral") {
    feedbackEl.textContent = message;
    feedbackEl.dataset.state = tone;
  }

  function stopTimer() {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }

  function startTimer(round) {
    stopTimer();
    state.roundStart = performance.now();
    timerFill.style.width = "100%";

    state.timerId = window.setInterval(() => {
      const elapsed = performance.now() - state.roundStart;
      const remaining = Math.max(0, round.timeLimit - elapsed);
      timerFill.style.width = `${(remaining / round.timeLimit) * 100}%`;

      if (remaining <= 0) { // If user runs out of time, jump to handleTimeout function
        handleTimeout();
      }
    }, 50);
  }

  function getFakeSiteLabel(theme) { // Fake site label for interface
    const labels = {
      cookie: "Big Shop privacy banner",
      permission: "NewsOfTheWorld permission prompt",
      location: "Parcel finder",
      cancel: "Streamzy cancellation screen",
      checkout: "Emazon checkout",
      upgrade: "FocusFer upgrade prompt",
      privacy: "TravelLine privacy settings",
      obstruction: "SubScribe cancellation maze",
      membership: "FitPlanet membership centre"
    };

    return labels[theme] || "Interface example";
  }

  // This decides whether a button gets an extra deceptive green/red colour. This is done to kinda illustrate the whole point being biases and hierarchy
  // The correct answer won't always look 'safe', it may look red. Whilst this isn't realistic within the context of actual sites, hopefully it illustrates to the participant how UI can be used to misled.
  function getDeceptiveTone(choice, correctId) {

    const isCorrect = choice.id === correctId;
    const roll = Math.random();

    if (isCorrect) { // Roll random chance, if below or above certain thresold, change the choice colour 
      if (roll < 0.20) return "reflex-choice-deceptive-red";
      if (roll < 0.48) return "reflex-choice-deceptive-green";
      return "";
    }

    if (roll < 0.40) return "reflex-choice-deceptive-green";
    if (roll < 0.65) return "reflex-choice-deceptive-red";
    return "";
  }

  function shuffleChoices(choices) {
    // Copy first so the original round data stays easy to read
    const shuffled = [...choices];

    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }

    return shuffled;
  }

  function getRenderedChoices(choices, correctId) {
    const renderedChoices = shuffleChoices(choices).map((choice) => {
      const classes = choice.style.split(" ").map((style) => `reflex-choice-${style}`).join(" ");
      const deceptiveTone = getDeceptiveTone(choice, correctId);
      return { choice, classes, deceptiveTone };
    });

    // Keep at least one button visually low contrast. Without this, there's a chance every button has a green or red colour which doesn't illustrate the visual hierarchy point as well
    const hasLowContrastChoice = renderedChoices.some((item) => (
      !item.deceptiveTone && !item.classes.includes("reflex-choice-primary")
    ));

    if (!hasLowContrastChoice && renderedChoices.length > 0) {
      const lowContrastOptions = renderedChoices.filter((item) => !item.classes.includes("reflex-choice-primary"));
      const fallbackOptions = lowContrastOptions.length > 0 ? lowContrastOptions : renderedChoices;
      const normalChoice = fallbackOptions[Math.floor(Math.random() * fallbackOptions.length)];
      normalChoice.deceptiveTone = "";
    }

    return renderedChoices.map(({ choice, classes, deceptiveTone }) => (
      `<button type="button" class="reflex-choice ${classes} ${deceptiveTone}" data-choice="${choice.id}">${choice.label}</button>`
    )).join("");
  }

  // Fake interface pannel, so each scenario feels distinct
  function renderPreview(theme, round) {
    const pressure = round.pressure ? `<span class="reflex-pressure">${round.pressure}</span>` : "";

    if (theme === "cookie") {
      return `<div class="reflex-preview-card"><strong>We value your privacy</strong><span>Personalised ads, analytics, and partner cookies</span>${pressure}</div>`;
    }

    if (theme === "permission") {
      return `<div class="reflex-preview-phone"><strong>NewsNow</strong><span>wants to send notifications</span>${pressure}</div>`;
    }

    if (theme === "location") {
      return `<div class="reflex-preview-map"><strong>Find nearby collection points</strong><span>Precise GPS requested</span>${pressure}</div>`;
    }

    if (theme === "cancel") {
      return `<div class="reflex-preview-stream"><strong>Leaving already?</strong><span>Your watchlist and recommendations are waiting</span>${pressure}</div>`;
    }

    if (theme === "checkout") {
      return `<div class="reflex-preview-checkout"><strong>Order summary</strong><span>Protection plan added: GBP 7.99</span>${pressure}</div>`;
    }

    if (theme === "upgrade") {
      return `<div class="reflex-preview-upgrade"><strong>Boost your account</strong><span>Most productive users choose Pro</span>${pressure}</div>`;
    }

    if (theme === "privacy") {
      return `<div class="reflex-preview-privacy"><strong>Privacy preferences</strong><span>Partner marketing settings need review</span>${pressure}</div>`;
    }

    if (theme === "obstruction") {
      return `<div class="reflex-preview-obstruction"><strong>Cancellation path</strong><span>Extra prompts stand between the user and their intended action</span>${pressure}</div>`;
    }

    return `<div class="reflex-preview-membership"><strong>Membership centre</strong><span>Manage renewal, reminders, billing, or cancellation</span>${pressure}</div>`;
  }

  function renderRound(restartTimer = true) {
    const round = rounds[state.round];
    const prompt = getCurrentPrompt(round);
    const theme = getTheme(round);
    const difficulty = getDifficulty(state.round);
    const hardClass = difficulty === "Hard" ? "reflex-interface-hard" : "";
    const stepLabel = round.steps ? `Step ${state.step + 1}/${round.steps.length} - ` : "";

    state.waiting = false;

    root.innerHTML = `
      <article class="reflex-interface reflex-theme-${theme} ${hardClass}">
        <div class="reflex-interface-topline">
          <span>${round.pattern}</span>
          <span>${stepLabel}${difficulty} - Round ${state.round + 1}</span>
        </div>
        <div class="reflex-interface-window">
          <p class="reflex-url">${getFakeSiteLabel(theme)}</p>
          ${renderPreview(theme, round)}
          <h3>${prompt.title}</h3>
          <p>${prompt.context}</p>
          <div class="reflex-task"><strong>${prompt.task}</strong></div>
          <div class="reflex-choice-grid">${getRenderedChoices(prompt.choices, prompt.correct)}</div>
        </div>
      </article>
    `;

    if (round.steps) {
      setFeedback("Obstruction round: clear every");
    } else {
      setFeedback(difficulty === "Hard" ? "Hard round: watch for pressure wording and lookalike options." : "Choose the option that best protects the user.");
    }

    updateHud();

    if (restartTimer) {
      startTimer(round);
    }
  }

  function advanceAfterRound() {
    closeRoundModal();
    state.round += 1;
    state.step = 0;

    if (state.round >= rounds.length) {
      renderResults();
      return;
    }

    renderRound();
  }

  function handleMistake(message, penalty = 90) { // Player 'lives' 
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - penalty);
    setFeedback(message, "bad");
    updateHud();
  }

  function advanceObstructionStep(round, prompt) {
    // Advance obstruction step. Only properly reward for full correct answer
    state.step += 1;
    state.score += 35;
    renderRound(false);
    setFeedback(`Prompt cleared. ${prompt.explanation}`, "good");
    updateHud();
  }

  // Correct clicks normally finish a round. For an Obstruction round, correct
  // clicks only move to the next prompt until the final step is cleared.
  function handleCorrect(round) {
    const prompt = getCurrentPrompt(round);

    if (round.steps && state.step < round.steps.length - 1) {
      playSound("correct");
      advanceObstructionStep(round, prompt);
      return;
    }

    state.waiting = true;
    stopTimer();

    const elapsed = performance.now() - state.roundStart;
    const speedBonus = Math.round(Math.max(0, (round.timeLimit - elapsed) / round.timeLimit) * 100);
    const streakBonus = state.streak > 0 ? 25 : 0;
    const earned = 100 + speedBonus + streakBonus;

    state.streak += 1;
    state.correct += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.totalResponseMs += elapsed;
    state.score += earned;
    setFeedback(`Correct. +${earned} points.`, "good");
    updateHud();
    playSound("correct");
    showRoundModal("Correct choice", round.pattern, prompt.explanation || round.explanation, `+${earned} points`);
  }

  function handleTimeout() { // Handle the scenario for when the player runs out of time
    if (!state.active || state.waiting) {
      return;
    }

    const round = rounds[state.round];
    const prompt = getCurrentPrompt(round);
    const correctChoice = getCorrectChoice(round);

    state.waiting = true;
    stopTimer();
    handleMistake("Time ran out. You need to be a bit quicker!", 120);
    playSound("wrong");
    showRoundModal(
      "Time ran out",
      round.pattern,
      formatWrongAnswerMessage(
        "Time ran out before a choice was made.",
        correctChoice,
        prompt.explanation || round.explanation
      ),
      "-120 points",
      "wrong"
    );
  }

  function renderResults() { // Render results in final screen, stop timer nad pause the game.
    state.active = false;
    stopTimer();
    timerFill.style.width = "0%";
    startButton.textContent = "Play again";

    const finalScore = Math.max(0, state.score);
    const accuracy = Math.round((state.correct / rounds.length) * 100);
    const averageSeconds = state.correct > 0 ? (state.totalResponseMs / state.correct / 1000).toFixed(1) : "N/A";
    const resultMessage = getResultMessage(accuracy, state.mistakes);
    const badge = getBadge(accuracy, state.mistakes);

    root.innerHTML = `
      <section class="reflex-results">
        <p class="eyebrow">Results</p>
        <h3>${badge}</h3>
        <p>${resultMessage} You made ${state.mistakes} mistake${state.mistakes === 1 ? "" : "s"} across ${rounds.length} rounds.</p>
      </section>
    `;

    playSound("end");
    showResultsModal(finalScore, accuracy, averageSeconds, resultMessage, badge);
    setFeedback("Game complete!", "good");
    updateHud();
  }

  function getBadge(accuracy, mistakes) { // Give participant a quirky little title based on their score and how many mistakes they made
    if (accuracy === 100 && mistakes === 0) return "Pattern Master";
    if (accuracy >= 85 && mistakes <= 1) return "Pattern Expert";
    if (accuracy >= 75 && mistakes <= 2) return "Pattern Spotter";
    if (accuracy >= 55 && mistakes <= 4) return "Pattern Observer";
    return "Practice Run";
  }

  function getResultMessage(accuracy, mistakes) {
    if (accuracy === 100 && mistakes === 0) {
      return "Excellent work! You were able to spot everything without slipping up.";
    }

    if (mistakes >= 5) {
      return "The deceptive options were still grabbing your attention. Try again!";
    }

    if (accuracy >= 85 && mistakes <= 1) {
      return "Great job! You were able to recognise most of these patterns.";
    }

    if (accuracy >= 65 && mistakes <= 3) {
      return "Good job! With some more practice, you can get higher.";
    }

    return "Keep practising! You'll soon be there.";
  }

  function formatWrongAnswerMessage(firstLine, correctChoice, explanation) {
    // Format message so the wrong answer can be more readable
    return [
      firstLine,
      `The safer choice was "${correctChoice.label}".`,
      explanation
    ].join("\n\n");
  }

  function showRoundModal(title, pattern, message, points, result = "correct") {
    if (!roundModal || typeof roundModal.showModal !== "function") {
      window.setTimeout(advanceAfterRound, 1200);
      return;
    }

    const isWrong = result === "wrong";

    if (roundPanel) {
      roundPanel.dataset.result = isWrong ? "wrong" : "correct";
    }

    if (roundIcon) {
      roundIcon.src = isWrong ? wrongIcon : correctIcon;
      roundIcon.alt = isWrong ? "Wrong answer marker" : "Correct answer marker";
    }

    roundTitle.textContent = title;
    roundKicker.textContent = pattern;
    roundCopy.textContent = message;
    roundPoints.textContent = points;
    roundModal.showModal();
  }

  function handleWrongChoice(round, prompt, choice, button) { // Originally I wanted the participant to be able to have multiple wrong answers. 
    // This would've done nothing educational wise though. This receives the round data, pauses and helps handle the messages accordingly
    const correctChoice = getCorrectChoice(round);
    const penalty = 90;

    state.waiting = true;
    stopTimer();
    button.disabled = true;
    button.classList.add("reflex-choice-mistake");
    handleMistake(choice.penalty || "That option keeps the unwanted action active.", penalty);
    playSound("wrong");
    showRoundModal(
      "Wrong choice",
      round.pattern,
      formatWrongAnswerMessage(
        choice.penalty || "That option keeps the unwanted action active.",
        correctChoice,
        prompt.explanation || round.explanation
      ),
      `-${penalty} points`,
      "wrong"
    );
  }

  function closeRoundModal() {
    if (roundModal && roundModal.open) {
      roundModal.close();
    }
  }

  function showResultsModal(score, accuracy, averageSeconds, message, badge) {
    // The inline result card above stays visible. Done in the rare event 
    if (!resultsModal || typeof resultsModal.showModal !== "function") {
      return;
    }

    resultsBadge.textContent = badge;
    resultsMessage.textContent = message;
    resultsScore.textContent = String(score);
    resultsAccuracy.textContent = `${accuracy}%`;
    resultsMistakes.textContent = String(state.mistakes);
    resultsSpeed.textContent = averageSeconds === "N/A" ? "N/A" : `${averageSeconds}s`;
    resultsModal.showModal();
  }

  function closeResultsModal() {
    if (resultsModal && resultsModal.open) {
      resultsModal.close();
    }
  }

  function startGame() {
    playSound("button");
    closeRoundModal();
    closeResultsModal();
    state.round = 0;
    state.score = 0;
    state.mistakes = 0;
    state.streak = 0;
    state.correct = 0;
    state.bestStreak = 0;
    state.totalResponseMs = 0;
    state.step = 0;
    state.active = true;
    state.waiting = false;
    state.session += 1;
    startButton.textContent = "Restart game";
    renderRound();
  }

  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-choice]");

    if (!button || !state.active || state.waiting) {
      return;
    }

    playSound("button");

    const round = rounds[state.round];
    const prompt = getCurrentPrompt(round);
    const choice = prompt.choices.find((item) => item.id === button.dataset.choice);

    if (choice.id === prompt.correct) {
      handleCorrect(round);
    } else {
      handleWrongChoice(round, prompt, choice, button);
    }
  });

  startButton.addEventListener("click", startGame);
  roundContinue?.addEventListener("click", () => {
    playSound("button");
    advanceAfterRound();
  });
  roundModal?.addEventListener("cancel", (event) => event.preventDefault());
  resultsClose?.addEventListener("click", () => {
    playSound("button");
    closeResultsModal();
  });
  resultsDismiss?.addEventListener("click", () => {
    playSound("button");
    closeResultsModal();
  });
  resultsReplay?.addEventListener("click", startGame);
  roundEl.textContent = `0/${rounds.length}`;
});
