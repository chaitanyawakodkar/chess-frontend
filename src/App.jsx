import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import './App.css';
import { initialBoard } from './constants';
import Clock from './components/Clock';
import ChessBoard from './components/ChessBoard';
import GameOverModal from './components/GameOverModal';
import StatusPanel from './components/StatusPanel';
import TimeControlSelector from './components/TimeControlSelector';
import Login from './components/Login';
import Signup from './components/Signup';
import UserProfile from './components/UserProfile';

// Protected route wrapper
function ProtectedRoute({ currentUser, children }) {
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function GameApp({ currentUser, onLogout, onRatingUpdate }) {
  const [connected, setConnected] = useState(false);
  const [playerColor, setPlayerColor] = useState(null);
  const [board, setBoard] = useState(initialBoard);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [ws, setWs] = useState(null);
  const [status, setStatus] = useState('Disconnected');
  const [gameState, setGameState] = useState(null);
  const [winner, setWinner] = useState(null);
  const [whiteremtime, setWhiteremtime] = useState(600000);
  const [blackremtime, setBlackremtime] = useState(600000);
  const [turn, setTurn] = useState('w');
  const [rematchStatus, setRematchStatus] = useState(null);
  const [timeControl, setTimeControl] = useState('rapid');
  const [isWaiting, setIsWaiting] = useState(false);
  const [opponentUser, setOpponentUser] = useState(null);

  useEffect(() => {
    return () => {
      if (ws) ws.close();
    };
  }, [ws]);

  const resetLocalRematch = () => setRematchStatus(null);

  const connect = () => {
    setStatus('Connecting...');
    // Use environment variable or fallback to localhost
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    const WS_URL = API_BASE_URL.replace(/^http/, 'ws');
    
    const socket = new WebSocket(WS_URL);

    socket.onopen = () => {
      setStatus('Connected');
      setConnected(true);
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type !== 'time') console.log('data:', data);

      if (data.type === 'init') {
        setPlayerColor(data.color);
        setGameState('IN_PROGRESS');
        setStatus(`Game started - ${data.color}`);
        setIsWaiting(false);
        setBoard(initialBoard);
        setTurn('w');
        if (data.whiteremtime) setWhiteremtime(data.whiteremtime);
        if (data.blackremtime) setBlackremtime(data.blackremtime);
        if (data.turn) setTurn(data.turn);
        if (data.timeControl) setTimeControl(data.timeControl);
        if (data.board) setBoard(data.board);
        if (data.opponent) setOpponentUser(data.opponent);
      } else if (data.type === 'waiting') {
        setIsWaiting(true);
        setStatus(`Searching for ${data.timeControl} opponent...`);
      } else if (data.type === 'opponent_disconnected') {
        setStatus('Opponent disconnected');
        setGameState('DRAW');
        setWinner('Opponent Disconnected');
      } else if (data.type === 'init_game') {
        if (data.whiteremtime) setWhiteremtime(data.whiteremtime);
        if (data.blackremtime) setBlackremtime(data.blackremtime);
        setBoard(initialBoard);
        setGameState('IN_PROGRESS');
        setTurn('w');
        resetLocalRematch();
        if (data.timeControl) setTimeControl(data.timeControl);
        if (data.board) setBoard(data.board);
        if (data.opponent) setOpponentUser(data.opponent);
      } else if (data.type === 'rematch_requested') {
        setRematchStatus(data.by !== playerColor ? 'requested_by_opponent' : 'requested_by_me');
      } else if (data.type === 'rematch_declined') {
        resetLocalRematch();
      } else if (data.type === 'move') {
        if (data.board) setBoard(data.board);
        if (data.turn) setTurn(data.turn);
        setSelectedSquare(null);
        if (data.gameState && data.gameState !== 'IN_PROGRESS') {
          setGameState(data.gameState);
          if (data.gameState === 'WHITE_WON') setWinner('White');
          else if (data.gameState === 'BLACK_WON') setWinner('Black');
          else if (data.gameState === 'DRAW') setWinner('Draw');
        }
      } else if (data.type === 'error') {
        setSelectedSquare(null);
      } else if (data.type === 'time') {
        setWhiteremtime(data.whiteremtime);
        setBlackremtime(data.blackremtime);
      } else if (data.type === 'timeout') {
        setGameState(data.gameState);
        if (data.gameState === 'WHITE_WON') setWinner('White');
        else if (data.gameState === 'BLACK_WON') setWinner('Black');
        else if (data.gameState === 'DRAW') setWinner('Draw');
      } else if (data.type === 'rating_update') {
        // Update the current user's rating displayed on screen
        if (onRatingUpdate) onRatingUpdate(data.newRating, data.format);
      }
    };

    socket.onclose = () => {
      setStatus('Disconnected');
      setConnected(false);
      setPlayerColor(null);
      setIsWaiting(false);
      setOpponentUser(null);
    };

    setWs(socket);
  };

  const handleSelectTimeControl = (selected) => {
    setTimeControl(selected);
    setGameState(null);
    setWinner(null);
    setBoard(initialBoard);
    setTurn('w');
    if (ws && connected) {
      ws.send(JSON.stringify({
        type: 'join_queue',
        timeControl: selected,
        user: currentUser,
      }));
    }
  };

  return (
    <div className="app">
      <h1>Chess WebSocket</h1>
      <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
        <UserProfile user={currentUser} onLogout={onLogout} />
      </div>

      <StatusPanel status={status} connected={connected} onConnect={connect} />

      {!connected && (
        <TimeControlSelector
          onSelect={(selected) => setTimeControl(selected)}
          currentSelection={timeControl}
        />
      )}

      {connected && !isWaiting && !gameState && (
        <div className="lobby">
          <TimeControlSelector
            onSelect={handleSelectTimeControl}
            currentSelection={timeControl}
          />
          <button className="find-match-btn" onClick={() => handleSelectTimeControl(timeControl)}>
            Find {timeControl} Match
          </button>
        </div>
      )}

      {isWaiting && (
        <div className="waiting-overlay">
          <div className="loader"></div>
          <p>{status}</p>
          <button onClick={() => { setIsWaiting(false); setStatus('Connected'); }}>Cancel</button>
        </div>
      )}

      {connected && gameState && (
        <div className="game-container">
          <div className="clocks-wrapper">
            <Clock
              time={playerColor === 'white' ? blackremtime : whiteremtime}
              user={opponentUser || { username: 'Opponent', rating: '?' }}
              format={timeControl}
              isOpponent={true}
              isActive={turn === (playerColor === 'white' ? 'b' : 'w')}
              isLowTime={(playerColor === 'white' ? blackremtime : whiteremtime) < 10000}
            />

            <ChessBoard
              board={board}
              playerColor={playerColor}
              selectedSquare={selectedSquare}
              setSelectedSquare={setSelectedSquare}
              connected={connected}
              ws={ws}
            />

            <Clock
              time={playerColor === 'white' ? whiteremtime : blackremtime}
              user={currentUser || { username: 'You', rating: '?' }}
              format={timeControl}
              isOpponent={false}
              isActive={turn === (playerColor === 'white' ? 'w' : 'b')}
              isLowTime={(playerColor === 'white' ? whiteremtime : blackremtime) < 10000}
            />
          </div>

          {gameState !== 'IN_PROGRESS' && (
            <div className="game-controls">
              <TimeControlSelector
                onSelect={handleSelectTimeControl}
                currentSelection={timeControl}
              />
            </div>
          )}
        </div>
      )}

      {gameState && gameState !== 'IN_PROGRESS' && (
        <GameOverModal
          winner={winner}
          rematchStatus={rematchStatus}
          onRematchRequest={() => handleSelectTimeControl(timeControl)}
          onAcceptRematch={() => handleSelectTimeControl(timeControl)}
          onDeclineRematch={() => ws && ws.send(JSON.stringify({ type: 'rematch_decline' }))}
          onClose={() => {
            setGameState(null);
            setWinner(null);
            setBoard(initialBoard);
            setTurn('w');
            setSelectedSquare(null);
            resetLocalRematch();
          }}
        />
      )}
    </div>
  );
}

function App() {
  // Load user from sessionStorage (clears when tab is closed or page is refreshed)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    setCurrentUser(null);
  };

  const handleRatingUpdate = (newRating, format) => {
    const ratingKey = `${format}Rating`;
    const updatedUser = { ...currentUser, [ratingKey]: newRating };
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={currentUser ? <Navigate to="/" replace /> : <Login onLogin={setCurrentUser} />}
      />
      <Route
        path="/signup"
        element={currentUser ? <Navigate to="/" replace /> : <Signup onSignup={setCurrentUser} />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute currentUser={currentUser}>
            <GameApp currentUser={currentUser} onLogout={handleLogout} onRatingUpdate={handleRatingUpdate} />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
