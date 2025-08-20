import { StyleSheet } from 'react-native';

export const CELL_SIZE = 0.18;
export const PLAYER_SIZE = 0.5;
export const VISIBLE_CELL_SIZE = 0.9;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 15,
  },
  moves: {
    fontSize: 18,
    color: '#666',
  },
  bombsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bombsText: {
    fontSize: 18,
    color: '#666',
    marginRight: 5,
  },
  bombIcon: {
    fontSize: 20,
    marginHorizontal: 2,
  },
  bombUsed: {
    opacity: 0.3,
  },
mazeWrapper: {
  flex: 1,
  backgroundColor: 'white',
  // Важно для захвата жестов!
  width: '100%',
  height: '100%', 
  overflow: 'hidden',
},
  mazeContainer: {
    flex: 1,
  },
  maze: {
    position: 'absolute',
    backgroundColor: '#e8f4f8',
    borderRadius: 5,
  },
  cell: {
    position: 'absolute',
    backgroundColor: '#e8f4f8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  borderCell: {
    position: 'absolute',
    backgroundColor: '#95a5a6',
    opacity: 0.5,
  },
  fog: {
    backgroundColor: '#2c3e50',
    opacity: 0.8,
    borderRadius: 3,
  },
  wall: {
    position: 'absolute',
    backgroundColor: '#2c3e50',
  },
  exitWall: {
    backgroundColor: '#27ae60',
    opacity: 0.8,
  },
  blownWall: {
    position: 'absolute',
    backgroundColor: 'rgba(139, 69, 19, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  blownWallTop: {
    top: 0,
    left: 0,
    height: 4,
  },
  blownWallRight: {
    top: 0,
    right: 0,
    width: 4,
  },
  blownWallBottom: {
    bottom: 0,
    left: 0,
    height: 4,
  },
  blownWallLeft: {
    top: 0,
    left: 0,
    width: 4,
  },
  blownWallText: {
    fontSize: 8,
  },
  wallTop: {
    top: 0,
    left: 0,
    height: 2,
  },
  wallRight: {
    top: 0,
    right: 0,
    width: 2,
  },
  wallBottom: {
    bottom: 0,
    left: 0,
    height: 2,
  },
  wallLeft: {
    top: 0,
    left: 0,
    width: 2,
  },
  player: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  playerArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#e74c3c',
  },
  currentPosition: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  currentText: {
    fontSize: 20,
  },
  exitMarker: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  exitMarkerText: {
    fontSize: 12,
  },
  info: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginVertical: 2,
  },
  controls: {
    width: '100%',
    alignItems: 'center',
  },
  instructions: {
    fontSize: 16,
    marginBottom: 20,
    color: '#666',
    textAlign: 'center',
  },
  directionButtons: {
    marginBottom: 20,
    alignItems: 'center',
  },
  middleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 120,
    marginVertical: 10,
  },
  directionButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ecf0f1',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#bdc3c7',
  },
  activeDirection: {
    backgroundColor: '#3498db',
    borderColor: '#2980b9',
  },
  directionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 15,
  },
  moveButton: {
    backgroundColor: '#27ae60',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  moveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  explodeButton: {
    backgroundColor: '#e67e22',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 25,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  explodeButtonDisabled: {
    backgroundColor: '#bdc3c7',
    opacity: 0.6,
  },
  explodeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 20,
    width: '100%',
    alignItems: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  hitOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 0, 0, 0.3)',
    zIndex: 100,
  },
});