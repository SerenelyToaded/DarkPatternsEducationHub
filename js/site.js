/*
  JavaScript for my 'Dark Pattern Education Hub'

  This file handles the small behaviours shared across the static pages, such as animations, progress tracking and the page order for the progress tracker
*/

document.addEventListener("DOMContentLoaded", () => {
  /*
    Page setup
    ----------
    Every main page has a body value such as data-page="basics". The script uses
    that value to decide which progress step should be marked as current.
  */
  const currentPage = document.body.dataset.page;

  // This order controls the progress tracker and reset logic.
  // Keep these values matched to the data-step attributes in the HTML tracker.
  const pageOrder = ["index", "basics", "impact", "reflex-game", "spot-pattern"];

  /*
    Scroll reveal
    -------------
    CSS hides .reveal elements slightly. When an element enters the viewport,
    this observer adds .active so the CSS can fade it in properly
  */
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Ignore elements until they're actually visible
          if (!entry.isIntersecting) {
            return;
          }

          // Ensures the animation is one-time only, and does not repeat as the user scrolls up and down
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    revealElements.forEach((element) => observer.observe(element));
    window.setTimeout(() => {
      revealElements.forEach((element) => element.classList.add("active"));
    }, 400);
  } else {
    // Older browsers still need to see the content, even if they can't view the animation 
    revealElements.forEach((element) => element.classList.add("active"));
  }

  /*
    Progress tracking
    -----------------
    Progress is based on pages the visitor has actually opened, stored within localStorage
  */
  function storageKey(page) {
    return `visited-${page}`;
  }

  function hasVisited(page) {
    return localStorage.getItem(storageKey(page)) === "true";
  }

  function markCurrentPageVisited() {
    if (currentPage) {
      localStorage.setItem(storageKey(currentPage), "true");
    }
  }

  function updateProgressTracker() {
    const steps = document.querySelectorAll(".progress-step");

    steps.forEach((step) => {
      const stepPage = step.dataset.step;
      const label = step.textContent.trim();

      // Clear old state first, helps to keep the UI accurate hwen moving between pages
      step.classList.remove("active", "complete");
      step.removeAttribute("aria-current");
      step.removeAttribute("aria-label");

      if (stepPage === currentPage) {
        step.classList.add("active");
        step.setAttribute("aria-current", "step");
        step.setAttribute("aria-label", `${label}, current section`);
        return;
      }

      if (hasVisited(stepPage)) {
        step.classList.add("complete");
        step.setAttribute("aria-label", `${label}, visited`);
      }
    });
  }

  markCurrentPageVisited();
  updateProgressTracker();

  /*
    Reset buttons
    -------------
    Any button with class="reset-progress" clears only this site's visited-page
    keys. Doesn't wipe localstorage data
  */
  function resetProgress() {
    pageOrder.forEach((page) => {
      localStorage.removeItem(storageKey(page));
    });

    // Re-mark the current page so the tracker still has a useful current state
    // immediately after the reload.
    markCurrentPageVisited();
    window.location.reload();
  }

  document.querySelectorAll(".reset-progress").forEach((button) => {
    button.addEventListener("click", resetProgress);
  });

  /*
    Dark pattern cards
    ------------------
    The Types page uses clickable cards with one shared dialog.

    Top property is used for the 'data-pattern' within the page HTML to pass the information over, otherwise the card can't work
  */
  const patternDetails = {
    "misdirection": {
      title: "Misdirection",
      summary: "Misdirection uses layout, colour, size, or wording to pull attention toward one action while making another choice easier to overlook.",
      detail: "Think of your natural biases; many people would often associate green with 'progress', or a confirmation, yet interfaces will often swap this role around and use it for other purposes. \n\n This is by design; by taking advantage of your natural biases, you may end up taking actions you didn't intend.",
      example: "Keep an eye out for buttons or user interface elements that seem like they've been deliberately kept out of your way. Think about the colour scheme and how it ties into your natural biases.",
      image: "images/misdirectionPattern.jpg",
      alt: "Example interface graphic showing how visual layout can guide attention",
      caption: "Online airline company using a big red button to guide users to a more expensive option"
    },
    "hidden-costs": {
      title: "Hidden Costs",
      summary: "Hidden costs appear when important price information is delayed until late in a checkout or sign-up process.",
      detail: "E-commerce sites will often display a price, often favourable on the website. Then when you get to the checkout, the pricing has changed, often due to additional fees added such as service fees, VAT etc. \n\n By omitting this information, the user has less resistance and less psychological pressure to begin adding the item to their cart. By the time the user gets to the checkout and sees the additional fees, they may go through with the unfavourable purchase due to feeling like their time will be wasted.",
      example: "Watch for delivery fees, service charges, booking fees, compulsory add-ons, or taxes that only appear after several steps. Check if the price of the item before you add it to your cart also includes fees such as VAT.",
      image: "images/hiddenCostsPattern.jpg",
      alt: "Graphic for hidden interface costs",
      caption: "Checkout screen not reflecting the cost correctly, due additional fees at the final step"
    },
    "subscription-traps": {
      title: "Subscription Traps",
      summary: "Subscription traps make joining simple but make leaving confusing, slow, or emotionally pressured.",
      detail: "With subscriptions, companies like to barrage users with additional confirmations or even extra steps such as ringing a support line in order to cancel a subscription. \n\n They also like to combine this tactic with confirm shaming, often making the user felt guilty for wanting to leave and using emotional language. 'We're said to see you go!', etc.",
      example: "Compare how easy it is to start the subscription with how easy it is to cancel. Often you can subscribe with a single press, but cancelling requires multiple steps. Also keep in mind where the cancellation options are kept.",
      image: "images/subscriptionPattern.jpg",
      alt: "Image showcasing a manipulative subscription screen",
      caption: "Manipulative subscription screen. Notice the additional options adding friction and emotive language."
    },
    "forced-action": {
      title: "Forced Action",
      summary: "Forced action pushes users into an extra step before they can do the thing they came for, or forces an action that benefits the company.",
      detail: "The action may not be necessary for the user goal, but the interface may make it feel required and can include creating accounts, sharing data, accepting options etc. \n\n In a worst case scenario, the user is prevented from having options entirely.",
      example: "Look for pages where the main task is blocked until the user gives more information or accepts a choice that should have been optional. Look for the absence in options when you'd be typically expected to have one.",
      image: "images/forcedactionPattern.jpg",
      alt: "Image showcasing an application screen denying users out of an option to decline",
      caption: "Telecommunications application forcing the user to give over personal contact information. There's no option to opt-out."
    },
    "cookie-obstruction": {
      title: "Obstruction",
      summary: "Obstruction is when choices are technically available, but the interface makes finding these choices unnecessarily difficult. This is somewhat similar to, and often combined with 'forced actions'.",
      detail: "A banner may show a clear 'Accept all' button while hiding 'Reject all' behind extra menus, smaller text, confusing labels, or several additional steps. This is often done with cookie consent or data settings, so users often surrendering a lot of personal information and agree to tracking. \n\nThis creates friction around privacy-protective choices, nudging users toward the fastest option rather than the most informed one.",
      example: "Look for cookie banners where accepting takes one click, but rejecting or customising requires multiple stages. Keep a close eye out for additional options, as websites often like to hide them. ",
      image: "images/obstructionPattern.jpg",
      alt: "Website obscuring important data privacy settings from the user ",
      caption: "Data settings hidden away underneath multiple clicks. Muted colours is also used to try to hide the button used to access the settings."
    },
    "comparison-prevention": {
      title: "Comparison Prevention",
      summary: "Comparison prevention makes it difficult for users to judge options together, even if the information is technically there",
      detail: "Website interfaces like to omit information or make it difficult to compare by hiding details within seperate menus, displaying different units or just make the interface awkward entirely.\n\nThis is a frustrating user experience and it's by design, taking advantage of our cognitive bias to take the path of least resistance. \n\n By forcing users to juggle a lot of mental arithmetic to gauge the value of an item, they will often give up and go for the easiest option.",
      example: "Double check the pricings and perks displayed within packages. E-commerce sites also like to hide limitations and features within extra windows, so ensure that you note these down for easier comparison. \n\n If grocery shopping online, ensure that the units of measurements (e.g. kg, each) are consistent on the page.",
      image: "images/comparePattern.jpg",
      alt: "Dark pattern example graphic for comparing interface options",
      caption: "Online shopping making comparisons between fruits difficult, due to different units of measurement."
    }
  };

  const patternModal = document.querySelector(".pattern-modal");
  const patternCards = document.querySelectorAll("[data-pattern]");
  let activePatternCard = null;

  if (patternModal && patternCards.length) {
    const modalTitle = patternModal.querySelector("#pattern-modal-title");
    const modalSummary = patternModal.querySelector("#pattern-modal-summary");
    const modalImage = patternModal.querySelector("#pattern-modal-image");
    const modalCaption = patternModal.querySelector("#pattern-modal-caption");
    const modalDetail = patternModal.querySelector("#pattern-modal-detail");
    const modalExample = patternModal.querySelector("#pattern-modal-example");
    const closeButton = patternModal.querySelector(".pattern-modal-close");

    function closePatternModal() {
      patternModal.close();
    }

    patternCards.forEach((card) => {
      card.addEventListener("click", () => {
        const pattern = patternDetails[card.dataset.pattern];

        if (!pattern) {
          return;
        }

        activePatternCard = card;

        // Populate the shared dialog from the selected card's data key
        modalTitle.textContent = pattern.title;
        modalSummary.textContent = pattern.summary;
        modalImage.src = pattern.image;
        modalImage.alt = pattern.alt;
        modalCaption.textContent = pattern.caption;
        modalDetail.textContent = pattern.detail;
        modalExample.textContent = pattern.example;
        patternModal.showModal();
      });
    });

    closeButton.addEventListener("click", closePatternModal);

    // Clicking the dimmed backdrop closes the dialog without requiring the X button
    patternModal.addEventListener("click", (event) => {
      if (event.target === patternModal) {
        closePatternModal();
      }
    });

    // Return keyboard focus to the card that opened the modal
    patternModal.addEventListener("close", () => {
      if (activePatternCard) {
        activePatternCard.focus();
      }
    });
  }
});
