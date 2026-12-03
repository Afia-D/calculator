
const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");

let expression = "";
let justCalculated = false;

// Update calculator display
function updateDisplay() {
    expressionDisplay.textContent = expression || "0";

    if (!expression) {
        resultDisplay.textContent = "0";
        return;
    }

    try {
        const result = calculate(expression);
        resultDisplay.textContent = formatResult(result);
    } catch {
        resultDisplay.textContent = "";
    }
}

// Format numbers and reduce floating-point errors
function formatResult(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    const rounded = Number(number.toPrecision(12));
    return String(rounded);
}

// Safely calculate expressions using a parser
function calculate(input) {
    const tokens = input.match(
        /\d*\.?\d+|[+\-*/%]/g
    );

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function parseExpression() {
        let value = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {
            const operator = tokens[position++];

            const nextValue = parseTerm();

            value = operator === "+"
                ? value + nextValue
                : value - nextValue;
        }

        return value;
    }

    function parseTerm() {
        let value = parseUnary();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {
            const operator = tokens[position++];

            const nextValue = parseUnary();

            if (operator === "/") {
                if (nextValue === 0) {
                    throw new Error("Cannot divide by zero");
                }

                value /= nextValue;
            } else {
                value *= nextValue;
            }
        }

        return value;
    }

    function parseUnary() {
        if (tokens[position] === "-") {
            position++;
            return -parseUnary();
        }

        if (tokens[position] === "+") {
            position++;
            return parseUnary();
        }

        return parsePercentage();
    }

    function parsePercentage() {
        let value = parseNumber();

        while (tokens[position] === "%") {
            position++;
            value /= 100;
        }

        return value;
    }

    function parseNumber() {
        const token = tokens[position++];

        if (
            !token ||
            !/^\d*\.?\d+$/.test(token)
        ) {
            throw new Error("Invalid number");
        }

        const number = Number(token);

        if (!Number.isFinite(number)) {
            throw new Error("Invalid number");
        }

        return number;
    }

    const result = parseExpression();

    if (position !== tokens.length) {
        throw new Error("Invalid expression");
    }

    if (!Number.isFinite(result)) {
        throw new Error("Invalid result");
    }

    return Number(result.toPrecision(12));
}

// Add values to the expression
function appendValue(value) {
    const operators = ["+", "-", "*", "/"];

    if (justCalculated) {
        if (operators.includes(value)) {
            expression = formatResult(
                calculate(expression)
            );
        } else {
            expression = "";
        }

        justCalculated = false;
    }

    const lastCharacter = expression.slice(-1);

    // Avoid multiple decimal points
    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/%]/).pop();

        if (currentNumber.includes(".")) return;

        if (!currentNumber) {
            expression += "0";
        }
    }

    // Replace consecutive operators
    if (operators.includes(value)) {
        if (!expression && value !== "-") return;

        if (operators.includes(lastCharacter)) {
            if (
                value === "-" &&
                lastCharacter !== "-"
            ) {
                expression += value;
                updateDisplay();
                return;
            }

            expression = expression.slice(0, -1);
        }
    }

    // Percentage must follow a number
    if (value === "%") {
        if (!/\d$/.test(expression)) return;
    }

    expression += value;
    updateDisplay();
}

// Clear everything
function clearCalculator() {
    expression = "";
    justCalculated = false;
    updateDisplay();
}

// Delete last character
function deleteLast() {
    if (justCalculated) {
        expression = "";
        justCalculated = false;
    } else {
        expression = expression.slice(0, -1);
    }

    updateDisplay();
}

// Calculate final result
function showResult() {
    if (!expression) return;

    try {
        const result = calculate(expression);

        expressionDisplay.textContent = expression;
        resultDisplay.textContent = formatResult(result);

        expression = formatResult(result);
        justCalculated = true;

        resultDisplay.classList.remove("updated");

        // Restart animation
        void resultDisplay.offsetWidth;

        resultDisplay.classList.add("updated");

    } catch (error) {
        resultDisplay.textContent =
            error.message === "Cannot divide by zero"
                ? "Cannot divide by zero"
                : "Invalid Expression";

        expression = "";
        justCalculated = false;
    }
}

// Button click functionality
document.querySelector(".buttons").addEventListener(
    "click",
    function(event) {

        const button = event.target.closest("button");

        if (!button) return;

        const action = button.dataset.action;
        const value = button.dataset.value;

        if (action === "clear") {
            clearCalculator();
        } else if (action === "delete") {
            deleteLast();
        } else if (action === "calculate") {
            showResult();
        } else if (value !== undefined) {
            appendValue(value);
        }
    }
);

// Keyboard support
document.addEventListener("keydown", function(event) {

    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        appendValue(key);
    } else if (["+", "-", "*", "/", "%"].includes(key)) {
        appendValue(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        showResult();
    } else if (key === "Backspace") {
        deleteLast();
    } else if (key === "Escape") {
        clearCalculator();
    }
});

// Initial display
updateDisplay();
