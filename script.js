const output = document.querySelector('.output');
const buttons = document.querySelectorAll('button');

let expression = '';

const operators = ['+', '-', 'x', '÷', '%', '^'];

const updateDisplay = () => {
  output.textContent = expression || '0';
};

const safeEvaluate = expr => {
  if (!expr) return '';

  const sanitized = expr
    .replace(/÷/g, '/')
    .replace(/x/g, '*')
    .replace(/\^/g, '**');

  if (/[^0-9.+\-*/()% ]/.test(sanitized)) {
    throw new Error('Invalid input');
  }

  return Function(`"use strict"; return (${sanitized})`)();
};

const lastCharIsOperator = () => {
  return expression.length > 0 && operators.includes(expression.slice(-1));
};

const appendCharacter = char => {
  if (operators.includes(char)) {
    if (!expression && char !== '-') return;
    if (lastCharIsOperator()) {
      expression = expression.slice(0, -1) + char;
      return;
    }
  }

  if (char === '.' && /\.[0-9]*$/.test(expression)) {
    return;
  }

  expression += char;
};

const handleInput = value => {
  switch (value) {
    case 'C':
      expression = '';
      updateDisplay();
      return;
    case '>':
      expression = expression.slice(0, -1);
      updateDisplay();
      return;
    case '=':
      try {
        const result = safeEvaluate(expression);
        expression = String(result);
      } catch {
        expression = '';
        output.textContent = 'Error';
        return;
      }
      updateDisplay();
      return;
    case '%':
    case '+':
    case '-':
    case 'x':
    case '÷':
    case '^':
    case '.':
      appendCharacter(value);
      updateDisplay();
      return;
    default:
      if (/^[0-9]$/.test(value)) {
        appendCharacter(value);
        updateDisplay();
      }
  }
};

buttons.forEach(button => {
  button.addEventListener('click', () => {
    handleInput(button.textContent.trim());
  });
});

document.addEventListener('keydown', event => {
  const { key } = event;
  let mapped = null;

  if (/^[0-9]$/.test(key)) {
    mapped = key;
  } else if (key === '*') {
    mapped = 'x';
  } else if (key === '/') {
    mapped = '÷';
  } else if (key === 'Enter' || key === '=') {
    mapped = '=';
  } else if (key === 'Backspace') {
    mapped = '>';
  } else if (key === 'Escape' || key === 'Delete') {
    mapped = 'C';
  } else if (key === '+' || key === '-' || key === '%' || key === '.' || key === '^') {
    mapped = key;
  } else if (key.toLowerCase() === 'x') {
    mapped = 'x';
  }

  if (mapped) {
    event.preventDefault();
    handleInput(mapped);
  }
});

updateDisplay();
