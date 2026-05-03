/*
  Spotting Patterns game
*/

document.addEventListener("DOMContentLoaded", () => {
  const questionnaireUrl = "https://forms.gle/vSRUo3rzXNgkAx6r7"; // Give my google forms document to people
  const correctIcon = "images/correct-tick.svg";
  const wrongIcon = "https://upload.wikimedia.org/wikipedia/commons/5/5f/Red_X.svg"; // Wikimedia incorrect X icon

  // Main game and popup elements. If any are missing, the script exits so the file can be loaded without breaking anything
  const root = document.querySelector("#spot-root");
  const counter = document.querySelector("#spot-counter");
  const modal = document.querySelector("#spot-answer-modal");
  const closeButton = document.querySelector("#spot-answer-close");
  const modalTitle = document.querySelector("#spot-answer-title");
  const modalCopy = document.querySelector("#spot-answer-copy");
  const modalImage = document.querySelector("#spot-answer-image");

  if (!root || !counter || !modal || !closeButton || !modalTitle || !modalCopy || !modalImage) {
    return;
  }

  /*
    Each example needs four options. The answer value must match one option
    All the data for the examples is handled here including image, answer etc
  */
  const examples = [
    {
      answer: "Subscription Trap",
      image: "images/spot1_subTrap.jpg",
      alt: "Subscription pause flow showing several alternative actions before the user can leave",
      prompt: "The user is trying to pause or leave, but the page offers several choices.",
      options: ["Subscription Trap", "Hidden Costs", "Forced Action", "Confirmshaming"],
      explanation: "This is a subscription trap because the user is barraged with plan changes and other useless options before being able to cancel. Many companies add friction to the cancellation process to try to make the user give up."
    },
    {
      answer: "Confirmshaming",
      image: "images/spot2_confirmShame.jpg",
      alt: "Discount email popup with a no thanks option that says the user is not into savings",
      prompt: "The refusal option uses guilt wording.",
      options: ["Confirmshaming", "Trick Wording", "Misdirection", "Roach Motel"],
      explanation: "This is confirmshaming, because declining is framed as a poor or terrible option, rather than a neutral one."
    },
    {
      answer: "Hidden Costs",
      image: "images/spot3_hiddenCost.jpg",
      alt: "Order total showing ticket price, followed by service and fulfilment fees",
      prompt: "Extra fees appear alongside the final cost.",
      options: ["Sneaking", "Hidden Costs", "Obstruction", "Subscription Trap"],
      explanation: "This is hidden costs because service and fulfilment fees increase the final price despite not being advertised previously. By this stage, companies hope that the user will go through with the purchase anyway, due to the invested time."
    },
    {
      answer: "Sneaking",
      image: "images/spot4_sneakintoBasket.jpg",
      alt: "Shopping cart with additional security and privacy item added to the order",
      prompt: "An extra paid item appears in the basket during checkout.",
      options: ["Sneaking", "Confirmshaming", "Forced Action", "Trick Wording"],
      explanation: "This is sneaking because an additional product or service is inserted into the basket, making the user responsible for noticing and removing it. Many users will often overlook this."
    },
    {
      answer: "Roach Motel",
      image: "images/spot5_roachMotel.jpg",
      alt: "Subscription help page explaining that cancellation requires phone or live chat contact",
      prompt: "Leaving requires a more difficult route than signing up or renewing.",
      options: ["Roach Motel", "Hidden Costs", "Misdirection", "Confirmshaming"],
      explanation: "This is a roach motel because getting into the subscription is easier than getting out. The user must contact support instead of being able to cancel directly."
    },
    {
      answer: "Trick Wording",
      image: "images/spot6_TrickWording.jpg",
      alt: "Ad activity prompt asking whether the user wants more relevant ads using partner activity",
      prompt: "The choice is framed with careful wording about activity and data sharing. ",
      options: ["Forced Action", "Trick Wording", "Sneaking", "Subscription Trap"],
      explanation: "This is trick wording because the prompt uses loaded phrasing around relevance, activity, and partners to downplay the privacy invasion behind the choice. These choices always prioritise company objectives, rather than the user."
    }
  ];

  const state = {
    index: 0,
    correctAnswers: 0,
    answered: new Set()
  };

  function currentExample() {
    return examples[state.index];
  }

  function updateCounter() {
    counter.textContent = `${state.index + 1}/${examples.length}`;
  }

  // Feedback is rendered inside the current card
  function setFeedback(message, tone = "neutral") {
    const feedback = root.querySelector(".spot-feedback");

    if (feedback) {
      feedback.textContent = message;
      feedback.dataset.state = tone;
    }
  }

  function renderOptions(example, wasAnswered) {
    const labels = ["A", "B", "C", "D"];

// Badges for buttons, just makes it more visible
    return example.options.map((option, index) => (
      `<button type="button" class="spot-option" data-option="${option}" ${wasAnswered ? "disabled" : ""}>
        <span class="spot-option-letter" aria-hidden="true">${labels[index]}</span>
        <span class="spot-option-text">${option}</span>
      </button>`
    )).join("");
  }

  function renderExample() {
    const example = currentExample();
    const wasAnswered = state.answered.has(state.index);

    // The game only shows one image at a time and will only allow users to answer once, so they can't farm correct answers
    root.innerHTML = `
      <article class="spot-card ${wasAnswered ? "spot-found" : ""}">
        <div class="spot-card-head">
          <div>
            <p class="spot-count">Example ${state.index + 1} of ${examples.length}</p>
            <h3>What dark pattern is this?</h3>
          </div>
          <div class="spot-score">Correct: ${state.correctAnswers}/${examples.length}</div>
        </div>

        <figure class="spot-image-frame">
          <img src="${example.image}" alt="${example.alt}">
          <figcaption>${example.prompt}</figcaption>
        </figure>

        <div class="spot-option-grid" aria-label="Dark pattern answer choices">
          ${renderOptions(example, wasAnswered)}
        </div>

        <p class="spot-feedback" data-state="${wasAnswered ? "good" : "neutral"}">
          ${wasAnswered ? "Answered. Move to another example." : "Choose the dark pattern shown in the image."}
        </p>

        <div class="spot-actions">
          <button type="button" class="button button-secondary" id="spot-prev" ${state.index === 0 ? "disabled" : ""}>Previous image</button>
          <button type="button" class="button button-primary" id="spot-next" ${state.index === examples.length - 1 ? "disabled" : ""}>Next image</button>
        </div>
      </article>
    `;

    updateCounter();
  }

  function renderCompletion() {
    counter.textContent = `${examples.length}/${examples.length}`;

    // This is the final participation screen. The questionnaire link gets posted cos this is the end of the website now
    root.innerHTML = `
      <section class="spot-results">
        <p class="eyebrow">Activity complete</p>
        <h3>You are done</h3>
        <p>You got ${state.correctAnswers} out of ${examples.length} correct. You are at the end of participation, so please go over to the questionnaire to finish the project.</p>
        <div class="spot-results-actions">
          <button type="button" class="button button-secondary" id="spot-restart">Play again</button>
          <a class="button button-primary" href="${questionnaireUrl}" target="_blank" rel="noopener">Open final questionnaire</a>
        </div>
      </section>
    `;
  }

  function showAnswer(example, correct) {
    // Green tick for correct answers, wikimedia red for wrong ones
    modalImage.src = correct ? correctIcon : wrongIcon;
    modalImage.alt = correct ? "Correct answer marker" : "Wrong answer marker";
    modalTitle.textContent = correct ? `Correct: ${example.answer}` : `Not quite: ${example.answer}`;
    modalCopy.textContent = example.explanation;
    modal.showModal();
  }

  function handleAnswer(option) {
    const example = currentExample();
    const correct = option === example.answer;
    const isNewAnswer = !state.answered.has(state.index);

    if (isNewAnswer) {
      state.answered.add(state.index);

      // Each image can only contribute one point. Stops point farming
      if (correct) {
        state.correctAnswers += 1;
      }
    }

    showAnswer(example, correct);

    if (state.answered.size === examples.length) {
      renderCompletion();
    } else {
      renderExample();
      setFeedback(correct ? "Correct. Pattern identified." : "Not quite. Read the explanation, then try the next image.", correct ? "good" : "bad");
    }
  }

  root.addEventListener("click", (event) => {
    const optionButton = event.target.closest("[data-option]");

    if (optionButton) {
      handleAnswer(optionButton.dataset.option);
      return;
    }

    if (event.target.closest("#spot-prev")) {
      state.index = Math.max(0, state.index - 1);
      renderExample();
      return;
    }

    if (event.target.closest("#spot-next")) {
      state.index = Math.min(examples.length - 1, state.index + 1);
      renderExample();
      return;
    }

    if (event.target.closest("#spot-restart")) {
      state.index = 0;
      state.correctAnswers = 0;
      state.answered.clear();
      renderExample();
    }
  });

  closeButton.addEventListener("click", () => {
    modal.close();
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });

  renderExample();
});
