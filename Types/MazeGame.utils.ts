import { MAZE_SIZE } from './MazeGame.constants';
import { Cell, Direction, Position, MazeConfig } from './MazeGame.types';

export const getRandomPositions = (): MazeConfig => {
  let startX, startY;
  
  // Генерируем стартовую позицию
  startX = Math.floor(Math.random() * MAZE_SIZE);
  startY = Math.floor(Math.random() * MAZE_SIZE);
  
  // Выбираем случайную внешнюю стену для выхода
  const exitSide = Math.floor(Math.random() * 4);
  let exitX = 0;
  let exitY = 0;
  let exitDirection: Direction = 'right';

  switch (exitSide) {
    case 0: // верхняя стенка
      exitX = Math.floor(Math.random() * MAZE_SIZE);
      exitY = 0;
      exitDirection = 'up';
      break;
    case 1: // правая стенка
      exitX = MAZE_SIZE - 1;
      exitY = Math.floor(Math.random() * MAZE_SIZE);
      exitDirection = 'right';
      break;
    case 2: // нижняя стенка
      exitX = Math.floor(Math.random() * MAZE_SIZE);
      exitY = MAZE_SIZE - 1;
      exitDirection = 'down';
      break;
    case 3: // левая стенка
      exitX = 0;
      exitY = Math.floor(Math.random() * MAZE_SIZE);
      exitDirection = 'left';
      break;
  }

  // Убедимся, что старт и выход не совпадают
  if (startX === exitX && startY === exitY) {
    startX = (startX + 1) % MAZE_SIZE;
  }
  
  return { 
    start: { x: startX, y: startY }, 
    exit: { x: exitX, y: exitY },
    exitDirection
  };
};

export const generateEmptyMaze = (): Cell[][] => {
  const maze: Cell[][] = [];
  for (let y = 0; y < MAZE_SIZE; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < MAZE_SIZE; x++) {
      row.push({
        x,
        y,
        walls: { top: true, right: true, bottom: true, left: true },
        visited: false,
        discovered: false,
        blownWalls: { top: false, right: false, bottom: false, left: false }
      });
    }
    maze.push(row);
  }
  return maze;
};