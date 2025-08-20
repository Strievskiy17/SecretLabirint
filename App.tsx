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
  const [visibleWalls, setVisibleWalls] = useState<Set<string>>(new Set());
  const fadeAnim = useState(new Animated.Value(0))[0];
  
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const mazeOffset = useRef({ x: 0, y: 0 });
  const isPanning = useRef(false);
  const userMovedMaze = useRef(false);

  // PanResponder для перетаскивания лабиринта
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt, gestureState) => {
        isPanning.current = true;
        userMovedMaze.current = true;
        // Сохраняем текущее положение перед началом перемещения
        mazeOffset.current = {
          x: mazeOffset.current.x + pan.x._value,
          y: mazeOffset.current.y + pan.y._value
        };

        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (evt, gestureState) => {
        pan.setValue({ x: gestureState.dx, y: gestureState.dy });
        console.log(gestureState.dx);
        console.log(gestureState.dy);

      },
      onPanResponderRelease: () => {
        isPanning.current = false;
        // Сохраняем окончательное положение
        mazeOffset.current = {
          x: mazeOffset.current.x + pan.x._value,
          y: mazeOffset.current.y + pan.y._value
        };
        console.log("mazeOffset.current.x: " + mazeOffset.current.x);
        console.log("mazeOffset.current.y: "+mazeOffset.current.y);

        pan.setValue({ x: mazeOffset.current.x, y: mazeOffset.current.y });
      },
    })
  ).current;

  // Генерация лабиринта
  const generateMaze = () => {
    const { start, exit, exitDirection } = getRandomPositions();
    
    const newMaze = generateEmptyMaze();
    const newDiscoveredCells = new Set<string>();
    const newVisibleWalls = new Set<string>();
    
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

    // Открываем только стартовую клетку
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
    setVisibleWalls(newVisibleWalls);
    
    userMovedMaze.current = false;
    
    const centerX = width / 2 - (start.x * CELL_SIZE + CELL_SIZE / 2);
    const centerY = height / 2 - ((start.y + 1) * CELL_SIZE + CELL_SIZE / 2) - 100;
    mazeOffset.current = { x: centerX, y: centerY };
    pan.setValue({ x: 0, y: 0 });
  };

  // Анимация красного экрана и показ стены
  const showHitAnimation = (cell: Cell, direction: Direction) => {
    // Делаем стену видимой
    const wallKey = `${cell.x},${cell.y},${direction}`;
    setVisibleWalls(prev => new Set(prev).add(wallKey));
    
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

  // Движение игрока
  const movePlayer = () => {
    if (isPanning.current) return;
    
    const { x, y } = playerPosition;
    const currentCell = maze[y]?.[x];
    
    if (!currentCell) return;

    let newX = x;
    let newY = y;
    let moved = false;
    let hitDirection: Direction | null = null;

    switch (playerDirection) {
      case 'up':
        if (!currentCell.walls.top || currentCell.blownWalls?.top) {
          newY = y - 1;
          moved = true;
        } else {
          hitDirection = 'up';
        }
        break;
      case 'down':
        if (!currentCell.walls.bottom || currentCell.blownWalls?.bottom) {
          newY = y + 1;
          moved = true;
        } else {
          hitDirection = 'down';
        }
        break;
      case 'left':
        if (!currentCell.walls.left || currentCell.blownWalls?.left) {
          newX = x - 1;
          moved = true;
        } else {
          hitDirection = 'left';
        }
        break;
      case 'right':
        if (!currentCell.walls.right || currentCell.blownWalls?.right) {
          newX = x + 1;
          moved = true;
        } else {
          hitDirection = 'right';
        }
        break;
    }

    if (moved) {
      if (newX >= 0 && newX < MAZE_SIZE && newY >= 0 && newY < MAZE_SIZE) {
        const updatedDiscoveredCells = new Set(discoveredCells);
        updatedDiscoveredCells.add(`${newX},${newY}`);
        
        setDiscoveredCells(updatedDiscoveredCells);
        
        const newMaze = maze.map(row => [...row]);
        newMaze[newY][newX].discovered = true;
        
        setMaze(newMaze);

        setPlayerPosition({ x: newX, y: newY });
        setMoves(prev => prev + 1);
        
        if (!userMovedMaze.current) {
          const centerX = width / 2 - (newX * CELL_SIZE + CELL_SIZE / 2);
          const centerY = height / 2 - ((newY + 1) * CELL_SIZE + CELL_SIZE / 2) - 100;
          mazeOffset.current = { x: centerX, y: centerY };
          pan.setValue({ x: 0, y: 0 });
        }
        
      } else {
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
        showHitAnimation(currentCell, playerDirection);
        setMoves(prev => prev + 1); // Попытка пройти через стену - ход
      }
    } else if (hitDirection) {
      showHitAnimation(currentCell, hitDirection);
      setMoves(prev => prev + 1); // Попытка пройти через стену - ход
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
      const newMaze = maze.map(row => [...row]);
      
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

      const updatedDiscoveredCells = new Set(discoveredCells);
      updatedDiscoveredCells.add(`${newX},${newY}`);
      
      setDiscoveredCells(updatedDiscoveredCells);
      
      newMaze[newY][newX].discovered = true;
      
      setMaze(newMaze);

      setPlayerPosition({ x: newX, y: newY });
      setMoves(prev => prev + 1);
      setBombs(prev => prev - 1);
      
      if (!userMovedMaze.current) {
        const centerX = width / 2 - (newX * CELL_SIZE + CELL_SIZE / 2);
        const centerY = height / 2 - ((newY + 1) * CELL_SIZE + CELL_SIZE / 2) - 100;
        mazeOffset.current = { x: centerX, y: centerY };
        pan.setValue({ x: 0, y: 0 });
      }
      
    } else {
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
        
        if (!userMovedMaze.current) {
          const centerX = width / 2 - (newX * CELL_SIZE + CELL_SIZE / 2);
          const centerY = height / 2 - ((newY + 1) * CELL_SIZE + CELL_SIZE / 2) - 100;
          mazeOffset.current = { x: centerX, y: centerY };
          pan.setValue({ x: 0, y: 0 });
        }
      } else {
        Alert.alert('Нельзя взорвать!', 'Здесь нельзя использовать бомбу');
        setMoves(prev => prev + 1); // Попытка использовать бомбу - ход
      }
    }
  };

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

  const shouldShowWall = (cell: Cell, wallType: keyof typeof styles) => {
    const wallKey = `${cell.x},${cell.y},${wallType}`;
    return visibleWalls.has(wallKey) || cell.blownWalls?.[wallType];
  };

  const renderCell = (cell: Cell) => {
    const isDiscovered = discoveredCells.has(`${cell.x},${cell.y}`);
    
    if (!isDiscovered) {
      return null;
    }

    return (
      <View key={`${cell.x}-${cell.y}`} style={[
        styles.cell,
        { 
          width: VISIBLE_CELL_SIZE, 
          height: VISIBLE_CELL_SIZE,
          left: cell.x * CELL_SIZE + (CELL_SIZE - VISIBLE_CELL_SIZE) / 2,
          top: cell.y * CELL_SIZE + (CELL_SIZE - VISIBLE_CELL_SIZE) / 2,
          backgroundColor: 'transparent', // Прозрачный фон
        }
      ]}>
        {/* Стены показываем только если они видимы или взорваны */}
        {cell.walls.top && shouldShowWall(cell, 'top') && (
          <View style={[
            styles.wall, 
            styles.wallTop, 
            { width: VISIBLE_CELL_SIZE },
            cell.isExit && cell.exitDirection === 'up' && styles.exitWall,
            cell.blownWalls?.top && styles.blownWall
          ]}>
            {cell.blownWalls?.top && <Text style={styles.blownWallText}>💥</Text>}
          </View>
        )}
        
        {cell.walls.right && shouldShowWall(cell, 'right') && (
          <View style={[
            styles.wall, 
            styles.wallRight, 
            { height: VISIBLE_CELL_SIZE },
            cell.isExit && cell.exitDirection === 'right' && styles.exitWall,
            cell.blownWalls?.right && styles.blownWall
          ]}>
            {cell.blownWalls?.right && <Text style={styles.blownWallText}>💥</Text>}
          </View>
        )}
        
        {cell.walls.bottom && shouldShowWall(cell, 'bottom') && (
          <View style={[
            styles.wall, 
            styles.wallBottom, 
            { width: VISIBLE_CELL_SIZE },
            cell.isExit && cell.exitDirection === 'down' && styles.exitWall,
            cell.blownWalls?.bottom && styles.blownWall
          ]}>
            {cell.blownWalls?.bottom && <Text style={styles.blownWallText}>💥</Text>}
          </View>
        )}
        
        {cell.walls.left && shouldShowWall(cell, 'left') && (
          <View style={[
            styles.wall, 
            styles.wallLeft, 
            { height: VISIBLE_CELL_SIZE },
            cell.isExit && cell.exitDirection === 'left' && styles.exitWall,
            cell.blownWalls?.left && styles.blownWall
          ]}>
            {cell.blownWalls?.left && <Text style={styles.blownWallText}>💥</Text>}
          </View>
        )}
        
        {cell.x === playerPosition.x && cell.y === playerPosition.y && (
          <View style={[styles.currentPosition, { width: VISIBLE_CELL_SIZE * 0.6, height: VISIBLE_CELL_SIZE * 0.6 }]}>
            <Text style={styles.currentText}>⭐</Text>
          </View>
        )}

        {cell.isExit && (
          <View style={[styles.exitMarker, { width: VISIBLE_CELL_SIZE * 0.3, height: VISIBLE_CELL_SIZE * 0.3 }]}>
            <Text style={styles.exitMarkerText}>🚪</Text>
          </View>
        )}
      </View>
    );
  };

  if (maze.length === 0) {
    return (
      <View style={styles.container}>
        <Text>Генерация лабиринта...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: 'white' }]}>
      <Text style={styles.title}>Лабиринт с ограниченной видимостью</Text>
      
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
      
      <View style={[styles.mazeWrapper, { backgroundColor: 'white' }]}>
        <Animated.View 
          style={[
            styles.mazeContainer,
            {
              transform: [
                { translateX: pan.x._value + mazeOffset.current.x },
                { translateY: pan.y._value + mazeOffset.current.y }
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
              backgroundColor: 'transparent', // Прозрачный фон лабиринта
            }
          ]}>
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