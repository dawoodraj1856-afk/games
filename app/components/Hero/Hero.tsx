"use client";

import { useEffect, useState } from "react";

type Cell = "gold" | "bomb";

export default function Hero() {
  /* ---------------- TODO ---------------- */
  const [todo, setTodo] = useState("");
  const [todos, setTodos] = useState<string[]>([]);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const handleAddOrUpdate = () => {
    if (!todo.trim()) return;

    if (editIndex !== null) {
      const updatedTodos = [...todos];
      updatedTodos[editIndex] = todo.trim();
      setTodos(updatedTodos);
      setEditIndex(null);
    } else {
      setTodos([...todos, todo.trim()]);
    }

    setTodo("");
  };

  const handleEdit = (index: number) => {
    setTodo(todos[index]);
    setEditIndex(index);
  };

  const handleRemove = (index: number) => {
    setTodos(todos.filter((_, i) => i !== index));
    if (editIndex === index) setEditIndex(null);
  };

  /* ---------------- GAME ---------------- */
  const ROWS = 5;
  const COLS = 5;

  const [grid, setGrid] = useState<Cell[][]>([]);
  const [currentRow, setCurrentRow] = useState(0);
  const [opened, setOpened] = useState<{ row: number; col: number } | null>(
    null
  );

  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameWin, setGameWin] = useState(false);

  const [bet, setBet] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [winAmount, setWinAmount] = useState(0);

  useEffect(() => {
    createGame();
  }, []);

  const createGame = () => {
    const newGrid: Cell[][] = [];

    for (let r = 0; r < ROWS; r++) {
      const row: Cell[] = Array(COLS).fill("gold");
      const bombIndex = Math.floor(Math.random() * COLS);
      row[bombIndex] = "bomb"; // sirf 1 bomb per row
      newGrid.push(row);
    }

    setGrid(newGrid);
    setCurrentRow(0);
    setOpened(null);
    setMultiplier(1);
    setWinAmount(0);
    setGameOver(false);
    setGameWin(false);
  };

  const startGame = () => {
    if (bet <= 0) return;
    createGame();
    setStarted(true);
  };

  const endGame = () => {
    setGameWin(true);
    setStarted(false);
  };

  const handleClick = (r: number, c: number) => {
    if (!started || gameOver || gameWin) return;
    if (r !== currentRow) return; // sirf current row playable

    setOpened({ row: r, col: c });

    if (grid[r][c] === "bomb") {
      setGameOver(true);
      setStarted(false);
      return;
    }

    // Gold mila → amount update
    const newMultiplier = +(multiplier + 0.2).toFixed(2);
    const newWin = +(bet * newMultiplier).toFixed(2);

    setMultiplier(newMultiplier);
    setWinAmount(newWin);

    // next row unlock
    if (currentRow < ROWS - 1) {
      setCurrentRow((p) => p + 1);
    } else {
      // last row gold → win
      setGameWin(true);
      setStarted(false);
    }
  };

  /* ---------------- JSX RETURN ---------------- */
  return (
    <>
      {/* --- GAME SECTION --- */}
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-start p-5 gap-10">
        <div className="flex flex-col items-center gap-6 text-white">
          {/* --- Info / Bet --- */}
          <div className="flex flex-wrap justify-center gap-6 items-center">
            <div className="bg-zinc-800 px-5 py-3 rounded-xl text-center">
              <p className="text-sm text-gray-400">Bet</p>
              <p className="text-xl font-bold">${bet || 0}</p>
            </div>

            <div className="bg-zinc-800 px-5 py-3 rounded-xl text-center">
              <p className="text-sm text-gray-400">Multiplier</p>
              <p className="text-xl font-bold">{multiplier.toFixed(2)}x</p>
            </div>

            <div className="bg-zinc-800 px-5 py-3 rounded-xl text-center">
              <p className="text-sm text-gray-400">Win</p>
              <p className="text-xl font-bold text-green-400">
                ${winAmount.toFixed(2)}
              </p>
            </div>

            <div className="flex gap-2 items-center">
              <input
                type="number"
                min={1}
                disabled={started}
                placeholder="Enter bet"
                value={bet || ""}
                onChange={(e) => setBet(Number(e.target.value))}
                className="h-10 w-32 rounded-lg bg-zinc-800 border border-zinc-700 px-3 outline-none text-white"
              />

              {!started ? (
                <button
                  onClick={startGame}
                  className="h-10 px-6 rounded-lg bg-yellow-400 text-black font-bold hover:bg-yellow-300"
                >
                  Start
                </button>
              ) : (
                <button
                  onClick={endGame}
                  disabled={currentRow === 0 || gameOver || gameWin}
                  className="h-10 px-6 rounded-lg bg-green-500 text-black font-bold hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  End
                </button>
              )}
            </div>
          </div>

          {/* --- Game Status --- */}
          {gameOver && (
            <div className="text-red-400 text-2xl font-bold">💣 Game Over</div>
          )}

          {gameWin && !gameOver && (
            <div className="text-green-400 text-2xl font-bold">
              🏆 You cashed out ${winAmount.toFixed(2)}
            </div>
          )}

          {/* --- Grid --- */}
          <div className="flex flex-col gap-3 mt-4">
            {grid.map((row, r) => (
              <div key={r} className="flex gap-3">
                {row.map((cell, c) => {
                  const isOpened = opened?.row === r && opened?.col === c;
                  const disabled =
                    !started || r !== currentRow || gameOver || gameWin;

                  return (
                    <button
                      key={c}
                      onClick={() => handleClick(r, c)}
                      disabled={disabled}
                      className={`w-16 h-16 rounded-xl text-2xl font-bold shadow-md ${
                        r === currentRow && started
                          ? "bg-yellow-400 text-black"
                          : "bg-zinc-700"
                      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {isOpened ? (cell === "gold" ? "🪙" : "💣") : "?"}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <p className="text-gray-400 text-sm">
            Row {currentRow + 1} / {ROWS}
          </p>
        </div>
      </div>

      {/* --- TODO SECTION --- */}
      <div className="w-full max-w-md bg-gray-100 rounded-xl shadow-lg p-6 mx-auto mt-10 mb-10">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
          Todo List
        </h1>

        <div className="flex gap-2 mb-6">
          <input
            className="flex-1 border-2 border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
            placeholder="Add todo"
            value={todo}
            onChange={(e) => setTodo(e.target.value)}
          />
          <button
            className={`px-5 py-2 rounded-lg text-white font-semibold ${
              editIndex !== null
                ? "bg-green-500 hover:bg-green-600"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
            onClick={handleAddOrUpdate}
          >
            {editIndex !== null ? "Update" : "Add"}
          </button>
        </div>

        <ul className="space-y-3">
          {todos.map((item, index) => (
            <li
              key={index}
              className="flex justify-between items-center bg-white rounded-lg p-3 shadow"
            >
              <span className="text-gray-800 font-medium">{item}</span>
              <div className="flex gap-2">
                <button
                  className="bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600 font-medium"
                  onClick={() => handleEdit(index)}
                >
                  Edit
                </button>
                <button
                  className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 font-medium"
                  onClick={() => handleRemove(index)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>

        {todos.length === 0 && (
          <p className="text-center text-gray-500 mt-4 font-medium">
            No todos yet!
          </p>
        )}
      </div>
    </>
  );
}
