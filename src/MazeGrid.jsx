import { useEffect, useRef, useState } from "react";
import "./App.css";

const DIRS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

export default function MazeGrid({ width = 11, height = 11 }) {
  const [maze, setMaze] = useState([]);
  const [status, setStatus] = useState("Ready");
  const timeoutIdsRef = useRef([]);

  function clearScheduledSteps() {
    timeoutIdsRef.current.forEach(clearTimeout);
    timeoutIdsRef.current = [];
  }

  useEffect(() => {
    generateMaze(width, height);
    return () => clearScheduledSteps();
  }, [width, height]);

  function getCleanMaze() {
    return maze.map((row) =>
      row.map((cell) =>
        cell === "visited" || cell === "shortest" ? "path" : cell,
      ),
    );
  }

  function clearPath() {
    clearScheduledSteps();
    setMaze(getCleanMaze());
    setStatus("Path cleared");
  }

  function markCell(x, y, type) {
    setMaze((prevMaze) =>
      prevMaze.map((row, rowIndex) =>
        row.map((cell, cellIndex) => {
          if (rowIndex === y && cellIndex === x) {
            return cell === "start" || cell === "end" ? cell : type;
          }
          return cell;
        }),
      ),
    );
  }

  function highlightShortestPath(parentMap, endKey) {
    const pathCoords = [];
    let current = parentMap.get(endKey);
    while (current) {
      const [cx, cy] = current.split(",").map(Number);
      pathCoords.push([cx, cy]);
      current = parentMap.get(current);
    }

    setMaze((prevMaze) =>
      prevMaze.map((row, rowIndex) =>
        row.map((cell, cellIndex) => {
          const isOnPath = pathCoords.some(
            ([px, py]) => px === cellIndex && py === rowIndex,
          );
          if (isOnPath && cell !== "start" && cell !== "end") {
            return "shortest";
          }
          return cell;
        }),
      ),
    );
  }

  function bfs(startNode) {
    clearScheduledSteps();
    const grid = getCleanMaze();
    setMaze(grid);
    setStatus("Running Breadth-First Search...");

    const queue = [startNode];
    const startKey = `${startNode[0]},${startNode[1]}`;
    const visited = new Set([startKey]);
    const parentMap = new Map();

    function step() {
      if (queue.length === 0) {
        setStatus("No path found");
        return;
      }

      const [x, y] = queue.shift();
      const currentKey = `${x},${y}`;

      for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        const nextKey = `${nx},${ny}`;

        if (
          nx >= 0 &&
          nx < width &&
          ny >= 0 &&
          ny < height &&
          !visited.has(nextKey)
        ) {
          visited.add(nextKey);
          const cell = grid[ny][nx];

          if (cell === "path" || cell === "end") {
            parentMap.set(nextKey, currentKey);
            if (cell === "end") {
              highlightShortestPath(parentMap, nextKey);
              setStatus("BFS complete — shortest path highlighted!");
              return;
            }
            markCell(nx, ny, "visited");
            queue.push([nx, ny]);
          }
        }
      }

      const timeoutId = setTimeout(step, 80);
      timeoutIdsRef.current.push(timeoutId);
    }

    step();
  }

  function dfs(startNode) {
    clearScheduledSteps();
    const grid = getCleanMaze();
    setMaze(grid);
    setStatus("Running Depth-First Search...");

    const stack = [startNode];
    const visited = new Set([`${startNode[0]},${startNode[1]}`]);

    function step() {
      if (stack.length === 0) {
        setStatus("No path found");
        return;
      }

      const [x, y] = stack.pop();

      for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        const nextKey = `${nx},${ny}`;

        if (
          nx >= 0 &&
          nx < width &&
          ny >= 0 &&
          ny < height &&
          !visited.has(nextKey)
        ) {
          visited.add(nextKey);
          const cell = grid[ny][nx];

          if (cell === "path" || cell === "end") {
            if (cell === "end") {
              setStatus("DFS complete — path found!");
              return;
            }
            markCell(nx, ny, "visited");
            stack.push([nx, ny]);
          }
        }
      }

      const timeoutId = setTimeout(step, 80);
      timeoutIdsRef.current.push(timeoutId);
    }

    step();
  }

  function generateMaze(cols, rows) {
    const matrix = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => "wall"),
    );

    function isCellValid(x, y) {
      return (
        y >= 0 && x >= 0 && x < cols && y < rows && matrix[y][x] === "wall"
      );
    }

    function carvePath(x, y) {
      matrix[y][x] = "path";
      const directions = [...DIRS].sort(() => Math.random() - 0.5);

      for (const [dx, dy] of directions) {
        const nx = x + dx * 2;
        const ny = y + dy * 2;
        if (isCellValid(nx, ny)) {
          matrix[y + dy][x + dx] = "path";
          carvePath(nx, ny);
        }
      }
    }

    carvePath(1, 1);

    matrix[1][0] = "start";
    matrix[rows - 2][cols - 1] = "end";
    setMaze(matrix);
    setStatus("Ready");
  }

  function refreshMaze() {
    clearScheduledSteps();
    generateMaze(width, height);
  }

  return (
    <div className="maze-grid">
      <h1 className="title">Pathfinder Visualizer</h1>
      <p className="status">{status}</p>
      <div className="controls">
        <button className="maze-button" onClick={refreshMaze}>
          New Maze
        </button>
        <button className="maze-button secondary" onClick={clearPath}>
          Clear Path
        </button>
        <button className="maze-button" onClick={() => bfs([1, 0])}>
          Breadth-First Search
        </button>
        <button className="maze-button" onClick={() => dfs([1, 0])}>
          Depth-First Search
        </button>
      </div>
      <div className="maze">
        {maze.map((row, rowIndex) => (
          <div className="row" key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <div
                className={`cell ${cell}`}
                key={`${rowIndex}-${cellIndex}`}
              ></div>
            ))}
          </div>
        ))}
      </div>
      <div className="legend">
        <span className="legend-item">
          <span className="legend-swatch cell start" /> Start
        </span>
        <span className="legend-item">
          <span className="legend-swatch cell end" /> End
        </span>
        <span className="legend-item">
          <span className="legend-swatch cell wall" /> Wall
        </span>
        <span className="legend-item">
          <span className="legend-swatch cell visited" /> Visited
        </span>
        <span className="legend-item">
          <span className="legend-swatch cell shortest" /> Shortest Path (BFS)
        </span>
      </div>
    </div>
  );
}
