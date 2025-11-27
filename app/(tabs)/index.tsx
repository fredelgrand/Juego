import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

// Constantes del juego
const GRID_SIZE = 20;
const CELL_SIZE = 15;

const SPEEDS = {
  facil: 200,
  medio: 120,
  dificil: 70,
};

const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export default function SnakeGame() {
  // Estados del juego
  const [gameStarted, setGameStarted] = useState(false);
  const [difficulty, setDifficulty] = useState('medio');
  const [isChristmas, setIsChristmas] = useState(false);
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [direction, setDirection] = useState(DIRECTIONS.RIGHT);
  const [nextDirection, setNextDirection] = useState(DIRECTIONS.RIGHT);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [highScore, setHighScore] = useState(0);

  // Generar comida en posición aleatoria
  const generateFood = useCallback(() => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (
      snake.some(
        segment => segment.x === newFood.x && segment.y === newFood.y
      )
    );
    return newFood;
  }, [snake]);

  // Reiniciar el juego
  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection(DIRECTIONS.RIGHT);
    setNextDirection(DIRECTIONS.RIGHT);
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  };

  // Iniciar juego con dificultad y modo seleccionado
  const startGame = (diff, christmas = false) => {
    setDifficulty(diff);
    setIsChristmas(christmas);
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection(DIRECTIONS.RIGHT);
    setNextDirection(DIRECTIONS.RIGHT);
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  };

  // Manejar cambio de dirección
  const handleDirectionChange = (newDirection) => {
    // Evitar dirección opuesta (lógica ya implementada para fluidez)
    const isOppositeDirection =
      (direction.x === 1 && newDirection.x === -1) ||
      (direction.x === -1 && newDirection.x === 1) ||
      (direction.y === 1 && newDirection.y === -1) ||
      (direction.y === -1 && newDirection.y === 1);

    if (isOppositeDirection) {
      return;
    }

    setNextDirection(newDirection);
  };

  // Loop principal del juego
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const gameLoop = setInterval(() => {
      setDirection(nextDirection); // 1. Actualiza la dirección real

      // 2. Lógica de movimiento y colisión usando el estado anterior (MEJORA DE FLUIDEZ)
      setSnake(prevSnake => {
        const newHead = {
          x: prevSnake[0].x + nextDirection.x,
          y: prevSnake[0].y + nextDirection.y,
        };

        // Verificar colisión con paredes
        const hitWall =
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE;

        if (hitWall) {
          setGameOver(true);
          if (score > highScore) {
            setHighScore(score);
          }
          return prevSnake;
        }

        // Verificar colisión consigo mismo
        const hitSelf = prevSnake.some(
          segment => segment.x === newHead.x && segment.y === newHead.y
        );

        if (hitSelf) {
          setGameOver(true);
          if (score > highScore) {
            setHighScore(score);
          }
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Verificar si comió la comida
        const ateFood = newHead.x === food.x && newHead.y === food.y;

        if (ateFood) {
          setScore(prev => prev + 10);
          setFood(generateFood());
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, SPEEDS[difficulty]);

    return () => clearInterval(gameLoop);
  }, [
    gameStarted,
    gameOver,
    nextDirection,
    food,
    difficulty,
    score,
    highScore,
    generateFood,
  ]);

  // Funciones de tema
  const getBackgroundColor = () => {
    // Más vibrante para el modo navideño
    return isChristmas ? '#166a33' : '#667eea';
  };

  const getSnakeColor = () => {
    // Alto contraste para la serpiente navideña
    return isChristmas ? '#ffe500' : '#00ff88';
  };

  const getFoodEmoji = () => {
    // Emoji más festivo
    return isChristmas ? '🎄' : '🍎';
  };

  const getSnakeHeadEmoji = () => {
    return isChristmas ? '🎅' : '🐍';
  };

  // Pantalla de menú principal
  if (!gameStarted) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: '#667eea' }]}>
        <View style={styles.menuContainer}>
          <Text style={styles.title}>🐍 SNAKE GAME</Text>
          <Text style={styles.subtitle}>
            Toca los botones para mover la serpiente
          </Text>

          {/* Modo Clásico */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Modo Clásico</Text>
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.buttonEasy]}
                onPress={() => startGame('facil', false)}
              >
                <Text style={styles.buttonText}>Fácil 😊 </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.buttonMedium]}
                onPress={() => startGame('medio', false)}
              >
                <Text style={styles.buttonText}> Medio😎</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.buttonHard]}
                onPress={() => startGame('dificil', false)}
              >
                <Text style={styles.buttonText}>Dificil 😈</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Modo Navideño */}
          <View style={[styles.section, styles.christmasSection]}>
            <Text style={styles.christmasTitle}>
              🎄 Modo Navideño 🎅
            </Text>
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.buttonChristmas]}
                onPress={() => startGame('facil', true)}
              >
                <Text style={styles.buttonChristmasText}>⛄ Fácil</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.buttonChristmas]}
                onPress={() => startGame('medio', true)}
              >
                <Text style={styles.buttonChristmasText}>🎁 Medio</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.buttonChristmas]}
                onPress={() => startGame('dificil', true)}
              >
                <Text style={styles.buttonChristmasText}>🔥 Difícil</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Récord actual */}
          {highScore > 0 && (
            <View style={styles.highScoreContainer}>
              <Text style={styles.highScoreText}>
                🏆 Récord: {highScore} puntos
              </Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }

  // Pantalla de juego
  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: getBackgroundColor() }
      ]}
    >
      {/* Encabezado navideño */}
      {isChristmas && (
        <Text style={styles.christmasHeader}>
          🎄 ¡FELIZ NAVIDAD! 🎄
        </Text>
      )}

      {/* Panel de estadísticas */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Puntuación</Text>
          <Text style={styles.statValue}>{score}</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Dificultad</Text>
          <Text style={styles.statValue}>
            {difficulty === 'facil' && '😊'}
            {difficulty === 'medio' && '😎'}
            {difficulty === 'dificil' && '🔥'}
          </Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Récord</Text>
          <Text style={styles.statValue}>🏆 {highScore}</Text>
        </View>
      </View>

      {/* Tablero de juego */}
      <View
        style={[
          styles.gameBoard,
          {
            backgroundColor: isChristmas ? '#1a1a1a' : '#1a1a2e',
            // Borde más elegante
            borderColor: isChristmas ? '#ffe500' : '#764ba2',
          },
        ]}
      >
        {/* Serpiente */}
        {snake.map((segment, index) => (
          <View
            key={index}
            style={[
              styles.snakeSegment,
              {
                left: segment.x * CELL_SIZE,
                top: segment.y * CELL_SIZE,
                backgroundColor: getSnakeColor(),
              }, 
            ]}
          >
            {index === 0 && (
              // Head emoji más grande
              <Text style={styles.snakeHead}>
                {getSnakeHeadEmoji()}
              </Text>
            )}
          </View>
        ))}

        {/* Comida */}
        <View
          style={[
            styles.food,
            {
              left: food.x * CELL_SIZE,
              top: food.y * CELL_SIZE,
            },
          ]}
        >
          {/* Food emoji más grande */}
          <Text style={styles.foodEmoji}>
            {getFoodEmoji()}
          </Text>
        </View>
      </View>

      {/* Controles direccionales */}
      <View style={styles.controlsContainer}>
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleDirectionChange(DIRECTIONS.UP)}
          >
            <Text style={styles.controlText}>↑</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleDirectionChange(DIRECTIONS.LEFT)}
          >
            <Text style={styles.controlText}>←</Text>
          </TouchableOpacity>

          <View style={styles.controlSpacer} />

          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleDirectionChange(DIRECTIONS.RIGHT)}
          >
            <Text style={styles.controlText}>→</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleDirectionChange(DIRECTIONS.DOWN)}
          >
            <Text style={styles.controlText}>↓</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Botón de menú */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => setGameStarted(false)}
      >
        <Text style={styles.menuButtonText}>
          🏠 Menú Principal
        </Text>
      </TouchableOpacity>

      {/* Modal de Game Over */}
      {gameOver && (
        <View style={styles.gameOverContainer}>
          <View
            style={[
              styles.gameOverModal,
              {
                borderColor: isChristmas ? '#c41e3a' : '#ff4757',
              },
            ]}
          >
            <Text
              style={[
                styles.gameOverTitle,
                {
                  color: isChristmas ? '#c41e3a' : '#ff4757',
                },
              ]}
            >
              {isChristmas ? '🎅 ¡OH NO!' : 'GAME OVER'}
            </Text>

            <Text style={styles.gameOverScore}>
              Puntuación Final: {score}
            </Text>

            {score > highScore && (
              <Text style={styles.newRecord}>
                🎉 ¡NUEVO RÉCORD! 🎉
              </Text>
            )}

            <View style={styles.gameOverButtons}>
              <TouchableOpacity
                style={[
                  styles.gameOverButton,
                  {
                    backgroundColor: isChristmas ? '#c41e3a' : '#667eea',
                  },
                ]}
                onPress={resetGame}
              >
                <Text style={styles.gameOverButtonText}>
                  Reintentar 🔄 
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.gameOverButton,
                  styles.gameOverButtonSecondary,
                ]}
                onPress={() => setGameStarted(false)}
              >
                <Text style={styles.gameOverButtonText}>
                  🏠 Menú
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Estilos del menú (sin cambios importantes, ya lucen bien)
  menuContainer: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 20,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#1c0c0cff',
    marginBottom: 30,
    textAlign: 'center',
  },
  section: {
    width: '100%',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonEasy: {
    backgroundColor: '#84fab0',
  },
  buttonMedium: {
    backgroundColor: '#ffd89b',
  },
  buttonHard: {
    backgroundColor: '#813434ff',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffffff',
  },
  christmasSection: {
    backgroundColor: '#c41e3a',
    padding: 15,
    borderRadius: 15,
  },
  christmasTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 15,
    textAlign: 'center',
  },
  buttonChristmas: {
    backgroundColor: 'white',
  },
  buttonChristmasText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#c41e3a',
  },
  highScoreContainer: {
    backgroundColor: '#fff3cd',
    padding: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ffc107',
    marginTop: 10,
  },
  highScoreText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#856404',
  },

  // Estilos del juego
  christmasHeader: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
    gap: 15,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  // MEJORA VISUAL: Borde más sutil
  gameBoard: { 
    width: GRID_SIZE * CELL_SIZE,
    height: GRID_SIZE * CELL_SIZE,
    borderWidth: 3, // Más delgado y elegante
    borderRadius: 8, // Ligeramente más suave
    position: 'relative',
  },
  // MEJORA VISUAL: Segmentos más suaves
  snakeSegment: {
    position: 'absolute',
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 5, // Más suave
    alignItems: 'center',
    justifyContent: 'center',
  },
  // MEJORA VISUAL: Head emoji más grande
  snakeHead: {
    fontSize: 14, 
    fontWeight: 'bold',
  },
  food: {
    position: 'absolute',
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // MEJORA VISUAL: Food emoji más grande
  foodEmoji: {
    fontSize: 16,
  },

  // Estilos de controles
  controlsContainer: {
    marginTop: 20,
    alignItems: 'center',
    paddingHorizontal: 20, // Mejor espaciado
  },
  controlRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 5,
  },
  // MEJORA VISUAL: Botones más grandes y con sombra
  controlButton: {
    width: 70, 
    height: 70, 
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6, // Android
  },
  // MEJORA VISUAL: Texto de control más grande
  controlText: {
    fontSize: 36, 
    fontWeight: 'bold',
    color: '#333',
  },
  controlSpacer: {
    width: 70, // Ajuste al nuevo tamaño de botón
  },
  menuButton: {
    marginTop: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  menuButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  // Estilos de Game Over (sin cambios importantes)
  gameOverContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameOverModal: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    padding: 40,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    width: '80%',
  },
  gameOverTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  gameOverScore: {
    fontSize: 20,
    color: 'white',
    marginBottom: 10,
  },
  newRecord: {
    fontSize: 18,
    color: '#ffc107',
    marginBottom: 20,
  },
  gameOverButtons: {
    flexDirection: 'row',
    gap: 15,
  },
  gameOverButton: {
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 10,
  },
  gameOverButtonSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'white',
  },
  gameOverButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});