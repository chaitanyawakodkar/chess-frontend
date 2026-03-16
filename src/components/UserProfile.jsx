import React from 'react';
import './UserProfile.css';

function UserProfile({ user, isOpponent = false, onLogout, format }) {
    if (!user) return null;

    return (
        <div className={`user-profile ${isOpponent ? 'opponent-profile' : 'player-profile'}`}>
            <div className="avatar">
                {/* Fallback avatar block */}
                <div className="avatar-placeholder">
                    {user.username ? user.username.charAt(0).toUpperCase() : '?'}
                </div>
            </div>
            <div className="user-info">
                <span className="username">{user.username || 'Guest'}</span>
                {format && (
                    <span className="rating" title={`${format} rating`}>
                        ({user[`${format}Rating`] || 600})
                    </span>
                )}
            </div>
            {!isOpponent && onLogout && (
                <button className="logout-btn" onClick={onLogout}>Logout</button>
            )}
        </div>
    );
}

export default UserProfile;
