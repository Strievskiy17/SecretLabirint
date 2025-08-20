import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const MAZE_SIZE = 4;
export const CELL_SIZE = width * 0.18;
export const PLAYER_SIZE = CELL_SIZE * 0.5;
export const VISIBLE_CELL_SIZE = CELL_SIZE * 0.9;