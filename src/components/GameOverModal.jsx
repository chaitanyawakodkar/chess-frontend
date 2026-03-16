import React from 'react';

function GameOverModal({
    winner,
    rematchStatus,
    onRematchRequest,
    onAcceptRematch,
    onDeclineRematch,
    onClose
}) {
    return (
        <div className="game-over-overlay">
            <div className="game-over-card">
                <h2>Game Over</h2>

                {winner === 'Draw' ? (
                    <p>It's a Draw 🤝</p>
                ) : (
                    <p>{winner} Wins ♔</p>
                )}

                {rematchStatus === null && (
                    <button onClick={onRematchRequest}>
                        Request Rematch
                    </button>
                )}

                {rematchStatus === 'requested_by_me' && (
                    <div className="rematch-pending">Waiting for opponent...</div>
                )}

                {rematchStatus === 'requested_by_opponent' && (
                    <div className="rematch-options">
                        <button
                            className="accept-btn"
                            onClick={onAcceptRematch}
                        >
                            Accept Rematch
                        </button>
                        <button
                            className="decline-btn"
                            onClick={onDeclineRematch}
                        >
                            Decline
                        </button>
                    </div>
                )}

                <button
                    className="close-btn"
                    onClick={onClose}
                >
                    Close
                </button>
            </div>
        </div>
    );
}

export default GameOverModal;
