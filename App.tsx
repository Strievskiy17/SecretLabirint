import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert, Animated, PanResponder, Dimensions } from 'react-native';
import { styles } from './Styles/MazeGame.styles';
import { MAZE_SIZE, CELL_SIZE, PLAYER_SIZE, VISIBLE_CELL_SIZE } from './Types/MazeGame.constants';
import { Cell, Direction, Position } from './Types/MazeGame.types';
import { getRandomPositions, generateEmptyMaze } from './Types/MazeGame.utils';

const { width, height } = Dimensions.get('window');

export default function App() {
  const [maze, setMaze] = useState<Cell[][]>([]);
  const [playerPosition, setPlayerPosition] = useState<Position>({ x: 0, y: 0 });
  const [playerDirection, setPlayerDirection] = useState<Direction>('right');
  const [moves, setMoves] = useState(0);
  const [bombs, setBombs] = useState(3);
  const [discoveredCells, setDiscoveredCells] = useState<Set<string>>(new Set());
  const fadeAnim = useState(new Animated.Value(0))[0];
  
  const pan = useRef(new Animated.ValueXY()).current;
  const mazeOffset = useRef({ x: 0, y: 0 });
  const isPanning = useRef(false);

  // PanResponder для перетаскивания лабиринта
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        isPanning.current = true;
      },
      onPanResponderMove: Animated.event(
        [
          null,
          { dx: pan.x, dy: pan.y }
        ],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: () => {
        isPanning.current = false;
        mazeOffset.current = {
          x: mazeOffset.current.x + pan.x._value,
          y: mazeOffset.current.y + pan.y._value
        };
        pan.setValue({ x: 0, y: 0 });
      },
    })
  ).current;

  // Генерация лабиринта
  const generateMaze = () => {
    const { start, exit, exitDirection } = getRandomPositions();
    
    const newMaze = generateEmptyMaze();
    const newDiscoveredCells = new Set<string>();
    
    // Устанавливаем выход
    newMaze[exit.y][exit.x].isExit = true;
    newMaze[exit.y][exit.x].exitDirection = exitDirection;

    // Используем DFS для создания проходов
    const stack: [number, number][] = [[start.x, start.y]];
    newMaze[start.y][start.x].visited = true;

    while (stack.length > 0) {
      const [x, y] = stack[stack.length - 1];
      const currentCell = newMaze[y][x];
      
      // Находим непосещенных соседей
      const neighbors: [number, number, Direction][] = [];
      
      if (y > 0 && !newMaze[y - 1][x].visited) neighbors.push([x, y - 1, 'up']);
      if (y < MAZE_SIZE - 1 && !newMaze[y + 1][x].visited) neighbors.push([x, y + 1, 'down']);
      if (x > 0 && !newMaze[y][x - 1].visited) neighbors.push([x - 1, y, 'left']);
      if (x < MAZE_SIZE - 1 && !newMaze[y][x + 1].visited) neighbors.push([x + 1, y, 'right']);

      if (neighbors.length > 0) {
        const [nx, ny, direction] = neighbors[Math.floor(Math.random() * neighbors.length)];
        const neighborCell = newMaze[ny][nx];
        
        switch (direction) {
          case 'up':
            currentCell.walls.top = false;
            neighborCell.walls.bottom = false;
            break;
          case 'down':
            currentCell.walls.bottom = false;
            neighborCell.walls.top = false;
            break;
          case 'left':
            currentCell.walls.left = false;
            neighborCell.walls.right = false;
            break;
          case 'right':
            currentCell.walls.right = false;
            neighborCell.walls.left = false;
            break;
        }
        
        neighborCell.visited = true;
        stack.push([nx, ny]);
      } else {
        stack.pop();
      }
    }

    // Для клетки с выходом убираем стену в нужном направлении
    const exitCell = newMaze[exit.y][exit.x];
    switch (exitDirection) {
      case 'up':
        exitCell.walls.top = false;
        break;
      case 'down':
        exitCell.walls.bottom = false;
        break;
      case 'left':
        exitCell.walls.left = false;
        break;
      case 'right':
        exitCell.walls.right = false;
        break;
    }

    // Открываем стартовую клетку
    newMaze[start.y][start.x].discovered = true;
    newDiscoveredCells.add(`${start.x},${start.y}`);

    // Сбрасываем visited
    for (let y = 0; y < MAZE_SIZE; y++) {
      for (let x = 0; x < MAZE_SIZE; x++) {
        newMaze[y][x].visited = false;
      }
    }

    setMaze(newMaze);
    setPlayerPosition(start);
    setMoves(0);
    setBombs(3);
    setDiscoveredCells(newDiscoveredCells);
    
    // Центрируем лабиринт на игроке
    const centerX = width / 2 - (start.x * CELL_SIZE + CELL_SIZE / 2);
    const centerY = height / 2 - (start.y * CELL_SIZE + CELL_SIZE / 2) - 100;
    mazeOffset.current = { x: centerX, y: centerY };
    pan.setValue({ x: 0, y: 0 });
  };

  // Анимация красного экрана
  const showHitAnimation = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();
  };

  // Поворот игрока
  const rotatePlayer = (direction: Direction) => {
    setPlayerDirection(direction);
  };

  // Движение игрока (ваша версия)
  const movePlayer = () => {
    if (isPanning.current) return;
    
    const { x, y } = playerPosition;
    const currentCell = maze[y]?.[x];
    
    if (!currentCell) return;

    let newX = x;
    let newY = y;
    let moved = false;

    switch (playerDirection) {
      case 'up':
        if (!currentCell.walls.top || currentCell.blownWalls?.top) {
          newY = y - 1;
          moved = true;
        }
        break;
      case 'down':
        if (!currentCell.walls.bottom || currentCell.blownWalls?.bottom) {
          newY = y + 1;
          moved = true;
        }
        break;
      case 'left':
        if (!currentCell.walls.left || currentCell.blownWalls?.left) {
          newX = x - 1;
          moved = true;
        }
        break;
      case 'right':
        if (!currentCell.walls.right || currentCell.blownWalls?.right) {
          newX = x + 1;
          moved = true;
        }
        break;
    }

    if (moved) {
      // Проверяем, не выходит ли игрок за границы
      if (newX >= 0 && newX < MAZE_SIZE && newY >= 0 && newY < MAZE_SIZE) {
        // Открываем новую клетку
        const updatedDiscoveredCells = new Set(discoveredCells);
        updatedDiscoveredCells.add(`${newX},${newY}`);
        setDiscoveredCells(updatedDiscoveredCells);
        
        const newMaze = maze.map(row => [...row]);
        newMaze[newY][newX].discovered = true;
        setMaze(newMaze);

        setPlayerPosition({ x: newX, y: newY });
        setMoves(prev => prev + 1);
        
        // Проверяем победу - если игрок вышел через выход
        const newCell = newMaze[newY][newX];
      } else {
        // Игрок пытается выйти за границы - проверяем, это выход?
        const currentCell = maze[y][x];
        if (currentCell.isExit) {
          let isExiting = false;
          
          switch (playerDirection) {
            case 'up':
              isExiting = currentCell.exitDirection === 'up' && newY < 0;
              break;
            case 'down':
              isExiting = currentCell.exitDirection === 'down' && newY >= MAZE_SIZE;
              break;
            case 'left':
              isExiting = currentCell.exitDirection === 'left' && newX < 0;
              break;
            case 'right':
              isExiting = currentCell.exitDirection === 'right' && newX >= MAZE_SIZE;
              break;
          }
          
          if (isExiting) {
            Alert.alert('Победа!', `Вы нашли выход за ${moves + 1} ходов!`, [
              { text: 'Новый лабиринт', onPress: generateMaze }
            ]);
            return;
          }
        }
        // Если не выход, то стена
        showHitAnimation();
      }
    } else {
      // Столкновение со стеной - анимация
      showHitAnimation();
    }
  };

  // Взорвать стену
  const explodeWall = () => {
    if (bombs <= 0) {
      Alert.alert('Нет бомб!', 'У вас закончились бомбы');
      return;
    }

    const { x, y } = playerPosition;
    const currentCell = maze[y][x];
    
    if (!currentCell) return;

    let newX = x;
    let newY = y;
    let canExplode = false;

    // Проверяем, есть ли стена в направлении взрыва
    switch (playerDirection) {
      case 'up':
        canExplode = currentCell.walls.top && y > 0;
        newY = y - 1;
        break;
      case 'down':
        canExplode = currentCell.walls.bottom && y < MAZE_SIZE - 1;
        newY = y + 1;
        break;
      case 'left':
        canExplode = currentCell.walls.left && x > 0;
        newX = x - 1;
        break;
      case 'right':
        canExplode = currentCell.walls.right && x < MAZE_SIZE - 1;
        newX = x + 1;
        break;
    }

    if (canExplode) {
      // Взрываем стену и перемещаемся
      const newMaze = maze.map(row => [...row]);
      
      // Помечаем стену как взорванную
      if (!newMaze[y][x].blownWalls) {
        newMaze[y][x].blownWalls = { top: false, right: false, bottom: false, left: false };
      }
      
      switch (playerDirection) {
        case 'up':
          newMaze[y][x].blownWalls.top = true;
          newMaze[newY][newX].blownWalls = newMaze[newY][newX].blownWalls || { top: false, right: false, bottom: false, left: false };
          newMaze[newY][newX].blownWalls.bottom = true;
          break;
        case 'down':
          newMaze[y][x].blownWalls.bottom = true;
          newMaze[newY][newX].blownWalls = newMaze[newY][newX].blownWalls || { top: false, right: false, bottom: false, left: false };
          newMaze[newY][newX].blownWalls.top = true;
          break;
        case 'left':
          newMaze[y][x].blownWalls.left = true;
          newMaze[newY][newX].blownWalls = newMaze[newY][newX].blownWalls || { top: false, right: false, bottom: false, left: false };
          newMaze[newY][newX].blownWalls.right = true;
          break;
        case 'right':
          newMaze[y][x].blownWalls.right = true;
          newMaze[newY][newX].blownWalls = newMaze[newY][newX].blownWalls || { top: false, right: false, bottom: false, left: false };
          newMaze[newY][newX].blownWalls.left = true;
          break;
      }

      // Открываем новую клетку
      const updatedDiscoveredCells = new Set(discoveredCells);
      updatedDiscoveredCells.add(`${newX},${newY}`);
      setDiscoveredCells(updatedDiscoveredCells);
      
      newMaze[newY][newX].discovered = true;
      setMaze(newMaze);

      setPlayerPosition({ x: newX, y: newY });
      setMoves(prev => prev + 1);
      setBombs(prev => prev - 1);
      
    } else {
      // Если стены нет, просто перемещаемся и тратим бомбу
      if (newX >= 0 && newX < MAZE_SIZE && newY >= 0 && newY < MAZE_SIZE) {
        const updatedDiscoveredCells = new Set(discoveredCells);
        updatedDiscoveredCells.add(`${newX},${newY}`);
        setDiscoveredCells(updatedDiscoveredCells);
        
        const newMaze = maze.map(row => [...row]);
        newMaze[newY][newX].discovered = true;
        setMaze(newMaze);

        setPlayerPosition({ x: newX, y: newY });
        setMoves(prev => prev + 1);
        setBombs(prev => prev - 1);
      } else {
        Alert.alert('Нельзя взорвать!', 'Здесь нельзя использовать бомбу');
      }
    }
  };

  // Инициализация при загрузке
  useEffect(() => {
    generateMaze();
  }, []);

  const renderPlayer = () => {
    let rotation = '0deg';
    switch (playerDirection) {
      case 'up': rotation = '0deg'; break;
      case 'right': rotation = '90deg'; break;
      case 'down': rotation = '180deg'; break;
      case 'left': rotation = '270deg'; break;
    }

    return (
      <View style={[
        styles.player,
        { 
          transform: [{ rotate: rotation }],
          left: playerPosition.x * CELL_SIZE + (CELL_SIZE - PLAYER_SIZE) / 2,
          top: playerPosition.y * CELL_SIZE + (CELL_SIZE - PLAYER_SIZE) / 2,
          width: PLAYER_SIZE,
          height: PLAYER_SIZE,
        }
      ]}>
        <View style={[
          styles.playerArrow,
          {
            borderLeftWidth: PLAYER_SIZE / 3,
            borderRightWidth: PLAYER_SIZE / 3,
            borderBottomWidth: PLAYER_SIZE,
          }
        ]} />
      </View>
    );
  };

  const renderCell = (cell: Cell) => {
    const isDiscovered = discoveredCells.has(`${cell.x},${cell.y}`);
    const isCurrent = cell.x === playerPosition.x && cell.y === playerPosition.y;
    
    if (!isDiscovered && !isCurrent) {
      return (
        <View key={`${cell.x}-${cell.y}`} style={[
          styles.cell,
          styles.fog,
          { 
            width: VISIBLE_CELL_SIZE, 
            height: VISIBLE_CELL_SIZE,
            left: cell.x * CELL_SIZE + (CELL_SIZE - VISIBLE_CELL_SIZE) / 2,
            top: cell.y * CELL_SIZE + (CELL_SIZE - VISIBLE_CELL_SIZE) / 2,
          }
        ]} />
      );
    }

    return (
      <View key={`${cell.x}-${cell.y}`} style={[
        styles.cell,
        { 
          width: VISIBLE_CELL_SIZE, 
          height: VISIBLE_CELL_SIZE,
          left: cell.x * CELL_SIZE + (CELL_SIZE - VISIBLE_CELL_SIZE) / 2,
          top: cell.y * CELL_SIZE + (CELL_SIZE - VISIBLE_CELL_SIZE) / 2,
        }
      ]}>
        {/* Стены */}
        {cell.walls.top && isDiscovered && !cell.blownWalls?.top && (
          <View style={[
            styles.wall, 
            styles.wallTop, 
            { width: VISIBLE_CELL_SIZE },
            cell.isExit && cell.exitDirection === 'up' && styles.exitWall
          ]} />
        )}
        {cell.walls.right && isDiscovered && !cell.blownWalls?.right && (
          <View style={[
            styles.wall, 
            styles.wallRight, 
            { height: VISIBLE_CELL_SIZE },
            cell.isExit && cell.exitDirection === 'right' && styles.exitWall
          ]} />
        )}
        {cell.walls.bottom && isDiscovered && !cell.blownWalls?.bottom && (
          <View style={[
            styles.wall, 
            styles.wallBottom, 
            { width: VISIBLE_CELL_SIZE },
            cell.isExit && cell.exitDirection === 'down' && styles.exitWall
          ]} />
        )}
        {cell.walls.left && isDiscovered && !cell.blownWalls?.left && (
          <View style={[
            styles.wall, 
            styles.wallLeft, 
            { height: VISIBLE_CELL_SIZE },
            cell.isExit && cell.exitDirection === 'left' && styles.exitWall
          ]} />
        )}

        {/* Взорванные стены (обломки) */}
        {cell.blownWalls?.top && (
          <View style={[styles.blownWall, styles.blownWallTop, { width: VISIBLE_CELL_SIZE }]}>
            <Text style={styles.blownWallText}>💥</Text>
          </View>
        )}
        {cell.blownWalls?.right && (
          <View style={[styles.blownWall, styles.blownWallRight, { height: VISIBLE_CELL_SIZE }]}>
            <Text style={styles.blownWallText}>💥</Text>
          </View>
        )}
        {cell.blownWalls?.bottom && (
          <View style={[styles.blownWall, styles.blownWallBottom, { width: VISIBLE_CELL_SIZE }]}>
            <Text style={styles.blownWallText}>💥</Text>
          </View>
        )}
        {cell.blownWalls?.left && (
          <View style={[styles.blownWall, styles.blownWallLeft, { height: VISIBLE_CELL_SIZE }]}>
            <Text style={styles.blownWallText}>💥</Text>
          </View>
        )}
        
        {/* Текущая позиция */}
        {isCurrent && (
          <View style={[styles.currentPosition, { width: VISIBLE_CELL_SIZE * 0.6, height: VISIBLE_CELL_SIZE * 0.6 }]}>
            <Text style={styles.currentText}>⭐</Text>
          </View>
        )}

        {/* Маркер выхода */}
        {cell.isExit && isDiscovered && (
          <View style={[styles.exitMarker, { width: VISIBLE_CELL_SIZE * 0.3, height: VISIBLE_CELL_SIZE * 0.3 }]}>
            <Text style={styles.exitMarkerText}>🚪</Text>
          </View>
        )}
      </View>
    );
  };

  const renderBorderCells = () => {
    const borderCells = [];
    
    // Верхняя граница
    for (let x = -1; x <= MAZE_SIZE; x++) {
      borderCells.push(
        <View
          key={`top-${x}`}
          style={[
            styles.borderCell,
            {
              left: x * CELL_SIZE,
              top: -1 * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE,
            }
          ]}
        />
      );
    }
    
    // Нижняя граница
    for (let x = -1; x <= MAZE_SIZE; x++) {
      borderCells.push(
        <View
          key={`bottom-${x}`}
          style={[
            styles.borderCell,
            {
              left: x * CELL_SIZE,
              top: MAZE_SIZE * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE,
            }
          ]}
        />
      );
    }
    
    // Левая граница
    for (let y = 0; y < MAZE_SIZE; y++) {
      borderCells.push(
        <View
          key={`left-${y}`}
          style={[
            styles.borderCell,
            {
              left: -1 * CELL_SIZE,
              top: y * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE,
            }
          ]}
        />
      );
    }
    
    // Правая граница
    for (let y = 0; y < MAZE_SIZE; y++) {
      borderCells.push(
        <View
          key={`right-${y}`}
          style={[
            styles.borderCell,
            {
              left: MAZE_SIZE * CELL_SIZE,
              top: y * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE,
            }
          ]}
        />
      );
    }
    
    // Угловые клетки
    borderCells.push(
      <View
        key="corner-tl"
        style={[
          styles.borderCell,
          {
            left: -1 * CELL_SIZE,
            top: -1 * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
          }
        ]}
      />
    );
    
    borderCells.push(
      <View
        key="corner-tr"
        style={[
          styles.borderCell,
          {
            left: MAZE_SIZE * CELL_SIZE,
            top: -1 * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
          }
        ]}
      />
    );
    
    borderCells.push(
      <View
        key="corner-bl"
        style={[
          styles.borderCell,
          {
            left: -1 * CELL_SIZE,
            top: MAZE_SIZE * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
          }
        ]}
      />
    );
    
    borderCells.push(
      <View
        key="corner-br"
        style={[
          styles.borderCell,
          {
            left: MAZE_SIZE * CELL_SIZE,
            top: MAZE_SIZE * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
          }
        ]}
      />
    );
    
    return borderCells;
  };

  if (maze.length === 0) {
    return (
      <View style={styles.container}>
        <Text>Генерация лабиринта...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Лабиринт с туманом войны</Text>
      
      <View style={styles.stats}>
        <Text style={styles.moves}>Ходы: {moves}</Text>
        <View style={styles.bombsContainer}>
          <Text style={styles.bombsText}>Бомбы: </Text>
          {Array.from({ length: 3 }, (_, i) => (
            <Text key={i} style={[styles.bombIcon, i >= bombs && styles.bombUsed]}>
              💣
            </Text>
          ))}
        </View>
      </View>
      
      <View style={styles.mazeWrapper}>
        <Animated.View 
          style={[
            styles.mazeContainer,
            {
              transform: [
                { translateX: pan.x },
                { translateY: pan.y }
              ]
            }
          ]}
          {...panResponder.panHandlers}
        >
          <View style={[
            styles.maze, 
            { 
              width: CELL_SIZE * MAZE_SIZE, 
              height: CELL_SIZE * MAZE_SIZE,
              left: mazeOffset.current.x,
              top: mazeOffset.current.y
            }
          ]}>
            {renderBorderCells()}
            {maze.flat().map(renderCell)}
            {renderPlayer()}
          </View>
        </Animated.View>
      </View>

      <View style={styles.info}>
        <Text style={styles.infoText}>⭐ - Ваша позиция</Text>
        <Text style={styles.infoText}>🟩 - Выход (зеленая стена)</Text>
        <Text style={styles.infoText}>💥 - Взорванная стена</Text>
      </View>

      <View style={styles.controls}>
        <Text style={styles.instructions}>Выберите направление и действие</Text>
        
        <View style={styles.directionButtons}>
          <TouchableOpacity 
            style={[styles.directionButton, playerDirection === 'up' && styles.activeDirection]}
            onPress={() => rotatePlayer('up')}
          >
            <Text style={styles.directionText}>↑</Text>
          </TouchableOpacity>
          
          <View style={styles.middleRow}>
            <TouchableOpacity 
              style={[styles.directionButton, playerDirection === 'left' && styles.activeDirection]}
              onPress={() => rotatePlayer('left')}
            >
              <Text style={styles.directionText}>←</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.directionButton, playerDirection === 'right' && styles.activeDirection]}
              onPress={() => rotatePlayer('right')}
            >
              <Text style={styles.directionText}>→</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity 
            style={[styles.directionButton, playerDirection === 'down' && styles.activeDirection]}
            onPress={() => rotatePlayer('down')}
          >
            <Text style={styles.directionText}>↓</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.moveButton} onPress={movePlayer}>
            <Text style={styles.moveButtonText}>ИДТИ</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.explodeButton, bombs <= 0 && styles.explodeButtonDisabled]} 
            onPress={explodeWall}
            disabled={bombs <= 0}
          >
            <Text style={styles.explodeButtonText}>ВЗОРВАТЬ ({bombs})</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.resetButton} onPress={generateMaze}>
          <Text style={styles.resetButtonText}>Новый лабиринт</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.hitOverlay, { opacity: fadeAnim }]} />
    </View>
  );
}