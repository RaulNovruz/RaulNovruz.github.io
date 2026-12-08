(() => {
  "use strict";

  const sections = [...document.querySelectorAll(".depth-section[data-depth]")];
  const stations = [...document.querySelectorAll(".expedition-station[data-station-depth]")];
  const filterButtons = [...document.querySelectorAll("[data-skill-filter]")];
  const filterStatus = document.getElementById("skill-filter-status");
  const treasureTemplate = document.getElementById("treasure-chest-template");
  const unlockDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 30 : 2200;
  let scrollFrame = 0;

  stations.forEach((station) => {
    if (Number(station.dataset.stationDepth) === 0) return;
    const seal = station.querySelector(".station-seal");
    seal.classList.add("treasure-lock");
    seal.removeAttribute("aria-hidden");
    seal.setAttribute("role", "status");
    seal.setAttribute("aria-live", "polite");
    seal.replaceChildren(treasureTemplate.content.cloneNode(true));
    station.classList.add("is-locked");
    station.querySelector(".station-details").hidden = true;
  });

  function getCurrentDepth() {
    if (!sections.length) return 0;
    const scrollPosition = window.scrollY;
    let before = sections[0];
    let after = sections[sections.length - 1];
    for (let index = 0; index < sections.length - 1; index += 1) {
      if (scrollPosition < sections[index + 1].offsetTop) {
        before = sections[index];
        after = sections[index + 1];
        break;
      }
      before = sections[index + 1];
      after = before;
    }
    const start = before.offsetTop;
    const end = after.offsetTop;
    const progress = end === start ? 0 : Math.max(0, Math.min(1, (scrollPosition - start) / (end - start)));
    return Math.round(Number(before.dataset.depth) +
      (Number(after.dataset.depth) - Number(before.dataset.depth)) * progress);
  }

  function updateStations() {
    const depth = getCurrentDepth();
    stations.forEach((station) => {
      if (station.classList.contains("is-unlocked") || station.classList.contains("is-unlocking")) return;
      station.classList.add("is-locked");
      if (depth < Number(station.dataset.stationDepth)) return;

      station.classList.add("is-unlocking");
      station.querySelector(".treasure-status").textContent = "SIGNAL ACQUIRED · CHEST OPENING";
      window.setTimeout(() => {
        station.classList.remove("is-locked", "is-unlocking");
        station.classList.add("is-unlocked");
        station.querySelector(".station-details").hidden = false;
        station.querySelector(".treasure-status").textContent = "RELICS SECURED · RECORD UNLOCKED";
      }, unlockDuration);
    });
  }

  function updateSkillHighlights() {
    const activeSkills = new Set(
      filterButtons.filter((button) => button.getAttribute("aria-pressed") === "true")
        .map((button) => button.dataset.skillFilter)
    );
    let matchCount = 0;
    stations.forEach((station) => {
      const stationSkills = station.dataset.skills.split(",");
      const matches = [...activeSkills].some((skill) => stationSkills.includes(skill));
      station.classList.toggle("skill-highlighted", activeSkills.size > 0 && matches);
      station.classList.toggle("skill-dimmed", activeSkills.size > 0 && !matches);
      if (matches) matchCount += 1;
    });
    if (filterStatus) {
      filterStatus.textContent = activeSkills.size === 0
        ? "No filters active. All stations are visible."
        : `${matchCount} career station${matchCount === 1 ? "" : "s"} match the selected skill${activeSkills.size === 1 ? "" : "s"}.`;
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const active = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", String(!active));
      updateSkillHighlights();
    });
  });

  const questions = [
    {
      prompt: "What powered the dynamic PDF generation system I developed?",
      answer: "Oracle SQL",
      choices: ["Oracle SQL", "Microsoft Excel", "Manual document templates"]
    },
    {
      prompt: "What am I studying at ADA University?",
      answer: "Electrical & Electronics Engineering",
      choices: ["Electrical & Electronics Engineering", "Computer Engineering", "Financial Management"]
    },
    {
      prompt: "Which two languages do I hold C2 certifications in?",
      answer: "English and Turkish",
      choices: ["Azerbaijani and English", "English and Turkish", "Azerbaijani and Turkish"]
    }
  ];
  const questionElement = document.getElementById("quiz-question");
  const optionsElement = document.getElementById("quiz-options");
  const feedbackElement = document.getElementById("quiz-feedback");
  const progressElement = document.getElementById("quiz-progress");
  const nextButton = document.getElementById("quiz-next");
  let questionIndex = 0;
  let score = 0;

  function renderQuestion() {
    if (questionIndex >= questions.length) {
      questionElement.textContent = "Expedition complete.";
      optionsElement.replaceChildren();
      progressElement.textContent = "MISSION COMPLETE";
      feedbackElement.textContent = `Sonar score: ${score} / ${questions.length}.`;
      nextButton.hidden = false;
      nextButton.innerHTML = 'Run the quiz again <span aria-hidden="true">↻</span>';
      return;
    }

    const question = questions[questionIndex];
    questionElement.textContent = question.prompt;
    progressElement.textContent = `SIGNAL ${questionIndex + 1} / ${questions.length}`;
    feedbackElement.textContent = "Choose a response to continue.";
    nextButton.hidden = true;
    nextButton.innerHTML = 'Next signal <span aria-hidden="true">→</span>';
    optionsElement.replaceChildren();

    question.choices.forEach((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.textContent = choice;
      button.addEventListener("click", () => {
        const correct = choice === question.answer;
        if (correct) score += 1;
        optionsElement.querySelectorAll("button").forEach((option) => {
          option.disabled = true;
          if (option.textContent === question.answer) option.classList.add("is-correct");
        });
        if (!correct) button.classList.add("is-incorrect");
        feedbackElement.textContent = correct
          ? "Correct. Signal confirmed."
          : `Not quite. The correct answer is ${question.answer}.`;
        nextButton.hidden = false;
        nextButton.textContent = questionIndex === questions.length - 1 ? "View results" : "Next signal →";
      });
      optionsElement.append(button);
    });
  }

  nextButton.addEventListener("click", () => {
    if (questionIndex >= questions.length) {
      questionIndex = 0;
      score = 0;
    } else {
      questionIndex += 1;
    }
    renderQuestion();
  });

  updateStations();
  updateSkillHighlights();
  renderQuestion();
  window.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      updateStations();
      scrollFrame = 0;
    });
  }, { passive: true });
  window.addEventListener("resize", updateStations);
})();
