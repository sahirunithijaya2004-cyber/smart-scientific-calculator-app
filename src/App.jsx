
import { useState, useEffect } from 'react';
import './App.css';

// Calculation Engine
function calculate(a, b, op) {
  const x = Number(a);
  const y = Number(b);

  let result;

  switch (op) {
    case '+':
      result = x + y;
      break;
    case '-':
      result = x - y;
      break;
    case '×':
      result = x * y;
      break;
    case '÷':
      if (y === 0) return 'Cannot divide by zero';
      result = x / y;
      break;
    case '^':
      result = Math.pow(x, y);
      break;
    default:
      return b;
  }

  if (!Number.isFinite(result)) return 'Math Error';

  return String(Number(result.toPrecision(12)));
}

function App() {
  const [current, setCurrent] = useState('0');
  const [previous, setPrevious] = useState('');
  const [operator, setOperator] = useState('');
  const [reset, setReset] = useState(false);

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('calculatorHistory')
      ) || [];
    } catch {
      return [];
    }
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('calculatorTheme') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem(
      'calculatorHistory',
      JSON.stringify(history)
    );
  }, [history]);

  useEffect(() => {
    localStorage.setItem('calculatorTheme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  }

  function handleNumber(value) {
    if (current === 'Math Error' ||
        current === 'Cannot divide by zero') {
      setCurrent(value);
      setReset(false);
      return;
    }

    if (reset) {
      setCurrent(value);
      setReset(false);
    } else {
      setCurrent(current === '0' ? value : current + value);
    }
  }

  function handleOperator(op) {
    if (current === 'Math Error' ||
        current === 'Cannot divide by zero') return;

    if (previous && operator && !reset) {
      const result = calculate(previous, current, operator);

      if (result === 'Math Error' ||
          result === 'Cannot divide by zero') {
        setCurrent(result);
        setPrevious('');
        setOperator('');
        setReset(true);
        return;
      }

      setPrevious(result);
      setCurrent(result);
    } else {
      setPrevious(current);
    }

    setOperator(op);
    setReset(true);
  }

  function handleEquals() {
    if (!previous || !operator || reset) return;

    const expression = `${previous} ${operator} ${current}`;
    const result = calculate(previous, current, operator);

    if (result === 'Math Error' ||
        result === 'Cannot divide by zero') {
      setCurrent(result);
      setPrevious('');
      setOperator('');
      setReset(true);
      return;
    }

    const newCalculation = {
      id: Date.now(),
      expression,
      result
    };

    setHistory(old => [newCalculation, ...old]);

    setPrevious(expression + ' =');
    setCurrent(result);
    setOperator('');
    setReset(true);
  }

  // Scientific Functions
  function handleScientific(type) {
    if (current === 'Math Error' ||
        current === 'Cannot divide by zero') return;

    const value = Number(current);
    let result;
    let symbol = '';

    switch (type) {
      case 'sqrt':
        if (value < 0) {
          result = 'Math Error';
        } else {
          result = Math.sqrt(value);
        }
        symbol = '√';
        break;

      case 'square':
        result = value ** 2;
        symbol = 'sqr';
        break;

      case 'sin':
        result = Math.sin(value * Math.PI / 180);
        symbol = 'sin';
        break;

      case 'cos':
        result = Math.cos(value * Math.PI / 180);
        symbol = 'cos';
        break;

      case 'tan':
        if (Math.abs(Math.cos(value * Math.PI / 180)) < 1e-12) {
          result = 'Math Error';
        } else {
          result = Math.tan(value * Math.PI / 180);
        }
        symbol = 'tan';
        break;

      case 'log':
        result = value <= 0 ? 'Math Error' : Math.log10(value);
        symbol = 'log';
        break;

      case 'ln':
        result = value <= 0 ? 'Math Error' : Math.log(value);
        symbol = 'ln';
        break;

      case 'pi':
        setCurrent(String(Math.PI));
        setReset(true);
        return;

      case 'e':
        setCurrent(String(Math.E));
        setReset(true);
        return;

      default:
        return;
    }

    if (typeof result === 'number') {
      if (!Number.isFinite(result)) {
        result = 'Math Error';
      } else {
        result = String(Number(result.toPrecision(12)));
      }
    }

    if (result === 'Math Error') {
      setCurrent(result);
      setReset(true);
      return;
    }

    const newCalculation = {
      id: Date.now(),
      expression: `${symbol}(${current})`,
      result
    };

    setHistory(old => [newCalculation, ...old]);

    setPrevious(`${symbol}(${current}) =`);
    setCurrent(result);
    setReset(true);
  }

  function handleClear() {
    setCurrent('0');
    setPrevious('');
    setOperator('');
    setReset(false);
  }

  function handleDelete() {
    if (reset || current === 'Math Error' ||
        current === 'Cannot divide by zero') {
      setCurrent('0');
      setReset(false);
      return;
    }

    setCurrent(
      current.length > 1 ? current.slice(0, -1) : '0'
    );
  }

  function handleDecimal() {
    if (reset || current === 'Math Error' ||
        current === 'Cannot divide by zero') {
      setCurrent('0.');
      setReset(false);
    } else if (!current.includes('.')) {
      setCurrent(current + '.');
    }
  }

  function handlePercent() {
    if (current === 'Math Error' ||
        current === 'Cannot divide by zero') return;

    setCurrent(String(Number(current) / 100));
    setReset(true);
  }

  function handleButton(value) {
    if (/^\d$/.test(value)) {
      handleNumber(value);
    } else if (['+', '-', '×', '÷', '^'].includes(value)) {
      handleOperator(value);
    } else if (value === '=') {
      handleEquals();
    } else if (value === 'AC') {
      handleClear();
    } else if (value === 'DEL') {
      handleDelete();
    } else if (value === '.') {
      handleDecimal();
    } else if (value === '%') {
      handlePercent();
    }
  }

  function clearHistory() {
    setHistory([]);
  }

  // Keyboard Support
  useEffect(() => {
    function handleKeyDown(event) {
      const key = event.key;

      if (/^\d$/.test(key)) {
        handleNumber(key);
      } else if (key === '+') {
        handleOperator('+');
      } else if (key === '-') {
        handleOperator('-');
      } else if (key === '*') {
        handleOperator('×');
      } else if (key === '/') {
        event.preventDefault();
        handleOperator('÷');
      } else if (key === '^') {
        handleOperator('^');
      } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        handleEquals();
      } else if (key === 'Backspace') {
        handleDelete();
      } else if (key === 'Escape') {
        handleClear();
      } else if (key === '.') {
        handleDecimal();
      } else if (key === '%') {
        handlePercent();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [current, previous, operator, reset]);

  const scientificButtons = [
    { label: 'sin', type: 'sin' },
    { label: 'cos', type: 'cos' },
    { label: 'tan', type: 'tan' },
    { label: '√', type: 'sqrt' },
    { label: 'x²', type: 'square' },
    { label: 'log', type: 'log' },
    { label: 'ln', type: 'ln' },
    { label: 'xʸ', type: '^' },
    { label: 'π', type: 'pi' },
    { label: 'e', type: 'e' }
  ];

  const buttons = [
    'AC', 'DEL', '%', '÷',
    '7', '8', '9', '×',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '='
  ];

  return (
    <div className={`app-container ${theme}-mode`}>

      <div className="calculator">

        <button
          className="theme-toggle"
          onClick={toggleTheme}
        >
          {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>

        <h1>Smart Calculator</h1>
        <p>Your Smart Calculation Assistant</p>

        <div className="display">
          <div className="previous-value">
            {previous} {operator}
          </div>

          <div className="current-value">
            {current}
          </div>
        </div>

        {/* Scientific Buttons */}

        <div className="scientific-section">

          <h2>Scientific Functions</h2>

          <div className="scientific-buttons">

            {scientificButtons.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => {
                  if (item.type === '^') {
                    handleOperator('^');
                  } else {
                    handleScientific(item.type);
                  }
                }}
              >
                {item.label}
              </button>
            ))}

          </div>

          <p className="angle-info">
            Trigonometry: Degrees (°)
          </p>

        </div>

        {/* Basic Buttons */}

        <div className="buttons">

          {buttons.map((btn) => (
            <button
              key={btn}
              type="button"
              className={btn === '=' ? 'equal' : ''}
              onClick={() => handleButton(btn)}
            >
              {btn}
            </button>
          ))}

        </div>

        {/* History */}

        <div className="history-section">

          <div className="history-header">
            <h2>Calculation History</h2>

            <button
              className="clear-history"
              onClick={clearHistory}
            >
              Clear
            </button>
          </div>

          {history.length === 0 ? (
            <p className="empty-history">
              No calculations yet
            </p>
          ) : (
            <div className="history-list">

              {history.map((item) => (
                <div className="history-item" key={item.id}>
                  <span>{item.expression}</span>
                  <strong>= {item.result}</strong>
                </div>
              ))}

            </div>
          )}

        </div>

        <div className="calculator-footer">
          Smart Calculator © 2026
        </div>

      </div>

    </div>
  );
}

export default App;
