(() => {
  "use strict";

  const inputButtons = [...document.querySelectorAll("[data-gate-input]")];
  const modeButtons = [...document.querySelectorAll("[data-gate-mode]")];
  const led = document.getElementById("virtual-led");
  const output = document.getElementById("gate-output");
  const truthRows = [...document.querySelectorAll("[data-truth-row]")];
  const inputs = { a: false, b: false };
  let gateMode = "and";

  function updateCircuit() {
    const active = gateMode === "and" ? inputs.a && inputs.b : inputs.a || inputs.b;
    const row = `${Number(inputs.a)}${Number(inputs.b)}`;
    inputButtons.forEach((button) => {
      const inputName = button.dataset.gateInput;
      const pressed = inputs[inputName];
      button.setAttribute("aria-pressed", String(pressed));
      button.querySelector("strong").textContent = pressed ? "ON" : "OFF";
    });
    modeButtons.forEach((button) => {
      const selected = button.dataset.gateMode === gateMode;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("selected", selected);
    });
    led.dataset.state = active ? "on" : "off";
    led.setAttribute("aria-label", `LED ${active ? "on" : "off"}, output ${Number(active)}`);
    output.textContent = `${gateMode.toUpperCase()} · OUTPUT ${Number(active)} · LED ${active ? "ON" : "OFF"}`;
    truthRows.forEach((truthRow) => {
      truthRow.classList.toggle("current-inputs", truthRow.dataset.truthRow === row);
    });
  }

  inputButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const inputName = button.dataset.gateInput;
      inputs[inputName] = !inputs[inputName];
      updateCircuit();
    });
  });

  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      gateMode = button.dataset.gateMode;
      updateCircuit();
    });
  });

  updateCircuit();
})();
