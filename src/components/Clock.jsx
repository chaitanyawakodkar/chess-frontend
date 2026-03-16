import React from 'react';
import UserProfile from './UserProfile';
import './Clock.css';

function Clock({ time, user, format, isOpponent, isActive, isLowTime }) {
    const formatTime = (ms) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    return (
        <div className={`clock-container ${isOpponent ? 'opponent-clock' : 'player-clock'}`}>
            <UserProfile user={user} isOpponent={isOpponent} format={format} />
            <div className={`clock ${isActive ? 'active' : ''} ${isLowTime ? 'low-time' : ''}`}>
                <span className="time-display">{formatTime(time)}</span>
            </div>
        </div>
    );
}

export default Clock;
