let display = document.getElementById("display");
let currentInput = "0";
let shouldResetDisplay = false;

function updateDisplay() {
  display.textContent = currentInput;
}

function appendNumber(num) {
  if (shouldResetDisplay) {
    currentInput = "0";
    shouldResetDisplay = false;
  }

  if (currentInput === "0") {
    currentInput = num;
  } else {
    currentInput += num;
  }
  updateDisplay();
}

function appendOperator(operator) {
  if (shouldResetDisplay) {
    shouldResetDisplay = false;
  }

  // Prevent multiple consecutive operators
  const lastChar = currentInput.slice(-1);
  if (["+", "-", "*", "/"].includes(lastChar)) {
    currentInput = currentInput.slice(0, -1) + operator;
  } else {
    currentInput += operator;
  }
  updateDisplay();
}

function appendDecimal() {
  if (shouldResetDisplay) {
    currentInput = "0";
    shouldResetDisplay = false;
  }

  // Get the last number in the expression
  const parts = currentInput.split(/[+\-*/]/);
  const lastPart = parts[parts.length - 1];

  // Only add decimal if the last number doesn't already have one
  if (!lastPart.includes(".")) {
    if (
      currentInput === "0" ||
      ["+", "-", "*", "/"].includes(currentInput.slice(-1))
    ) {
      currentInput += currentInput === "0" ? "." : "0.";
    } else {
      currentInput += ".";
    }
    updateDisplay();
  }
}

function clearDisplay() {
  currentInput = "0";
  shouldResetDisplay = false;
  updateDisplay();
}

function clearEntry() {
  // Clear the last entered number/operator
  const operators = ["+", "-", "*", "/"];
  let lastOperatorIndex = -1;

  for (let i = currentInput.length - 1; i >= 0; i--) {
    if (operators.includes(currentInput[i])) {
      lastOperatorIndex = i;
      break;
    }
  }

  if (lastOperatorIndex !== -1) {
    currentInput = currentInput.substring(0, lastOperatorIndex + 1) + "0";
  } else {
    currentInput = "0";
  }
  updateDisplay();
}

function deleteLast() {
  if (currentInput.length > 1) {
    currentInput = currentInput.slice(0, -1);
  } else {
    currentInput = "0";
  }
  updateDisplay();
}

function calculate() {
  try {
    // Replace display operators with JavaScript operators
    let expression = currentInput.replace(/×/g, "*").replace(/÷/g, "/");

    // Validate expression (basic security check)
    if (/^[0-9+\-*/.() ]+$/.test(expression)) {
      let result = Function('"use strict"; return (' + expression + ")")();

      // Handle division by zero and invalid results
      if (!isFinite(result)) {
        currentInput = "Error";
      } else {
        // Round to prevent floating point precision issues
        result = Math.round(result * 100000000) / 100000000;
        currentInput = result.toString();
      }
    } else {
      currentInput = "Error";
    }
  } catch (error) {
    currentInput = "Error";
  }

  shouldResetDisplay = true;
  updateDisplay();
}

// Keyboard support
document.addEventListener("keydown", function (event) {
  const key = event.key;

  // Visual feedback for key press
  const btn =
    document.querySelector(`[data-key="${key}"]`) ||
    document.querySelector(`[data-key="${key === "Enter" ? "Enter" : key}"]`);
  if (btn) {
    btn.classList.add("pressed");
    setTimeout(() => btn.classList.remove("pressed"), 150);
  }

  // Handle different key types
  if (key >= "0" && key <= "9") {
    appendNumber(key);
  } else if (key === "+" || key === "-") {
    appendOperator(key);
  } else if (key === "*") {
    appendOperator("*");
  } else if (key === "/") {
    event.preventDefault(); // Prevent browser search
    appendOperator("/");
  } else if (key === ".") {
    appendDecimal();
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  } else if (key === "Escape") {
    clearDisplay();
  } else if (key === "Backspace") {
    event.preventDefault();
    deleteLast();
  }
});

// Initialize display
updateDisplay();
