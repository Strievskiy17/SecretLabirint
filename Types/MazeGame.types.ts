export type Direction = 'up' | 'down' | 'left' | 'right';

export type Cell = {
  x: number;
  y: number;
  walls: { top: boolean; right: boolean; bottom: boolean; left: boolean };
  visited: boolean;
  discovered: boolean;
  isExit?: boolean;
  exitDirection?: Direction;
  blownWalls?: { top: boolean; right: boolean; bottom: boolean; left: boolean };
};

export type Position = {
  x: number;
  y: number;
};

export type MazeConfig = {
  start: Position;
  exit: Position;
  exitDirection: Direction;
};