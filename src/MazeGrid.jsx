import { useEffect, useRef, useState } from "react";
import "./App.css";

const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];

export default function MazeGrid({ width = 11, height = 11 }) {
  const [maze, setMaze] = useState([]);
  const timeoutIdsRef = useRef([]);

  useEffect(() => {
    generateMaze(width, height);
    return () => timeoutIdsRef.current.forEach(clearTimeout);
  }, [width, height]);

  function bfs(startNode) {
    const queue = [startNode];
    const visited = new Set([`${startNode[0]},${startNode[1]}`]);
    function step() {
      if (!queue.length) return;
      const [x, y] = queue.shift();
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && !visited.has(`${nx},${ny}`)) {
          visited.add(`${nx},${ny}`);
          if (maze[ny][nx] === "path" || maze[ny][nx] === "end") {
            if (maze[ny][nx] === "end") return;
            setMaze((prev) => prev.map((r, ri) => r.map((c, ci) => (ri === ny && ci === nx ? "visited" : c))));
            queue.push([nx, ny]);
          }
        }
      }
      timeoutIdsRef.current.push(setTimeout(step, 80));
    }
    step();
  }

  function generateMaze(cols, rows) {
    const matrix = Array.from({ length: rows }, () => Array.from({ length: cols }, () => "wall"));
    function carvePath(x, y) {
      matrix[y][x] = "path";
      for (const [dx, dy] of [...DIRS].sort(() => Math.random() - 0.5)) {
        const nx = x + dx * 2, ny = y + dy * 2;
        if (ny >= 0 && nx >= 0 && nx < cols && ny < rows && matrix[ny][nx] === "wall") {
          matrix[y + dy][x + dx] = "path";
          carvePath(nx, ny);
        }
      }
    }
    carvePath(1, 1);
    matrix[1][0] = "start";
    matrix[rows - 2][cols - 1] = "end";
    setMaze(matrix);
  }

  return (
    <div className="maze-grid">
      <div className="controls">
        <button className="maze-button" onClick={() => generateMaze(width, height)}>New Maze</button>
        <button className="maze-button" onClick={() => bfs([1, 0])}>Breadth-First Search</button>
      </div>
      <div className="maze">
        {maze.map((row, r) => (
          <div className="row" key={r}>
            {row.map((cell, c) => <div className={`cell ${cell}`} key={`${r}-${c}`} />)}
          </div>
        ))}
      </div>
    </div>
  );
}
