import React from 'react';
import { pieceImages } from '../constants';

function PromotionModal({ color, onSelect }) {
    const pieces = ['q', 'r', 'b', 'n']; // queen, rook, bishop, knight

    return (
        <div className="promotion-overlay">
            <div className="promotion-card">
                <h3>Select Promotion Piece</h3>
                <div className="promotion-options">
                    {pieces.map((p) => {
                        const pieceCode = color === 'white' ? p.toUpperCase() : p.toLowerCase();
                        return (
                            <button
                                key={p}
                                className="promotion-option-btn"
                                onClick={() => onSelect(p)}
                            >
                                <img
                                    src={pieceImages[pieceCode]}
                                    alt={p}
                                    className="promotion-piece-img"
                                />
                                <span className="promotion-label">
                                    {p === 'q' ? 'Queen' : p === 'r' ? 'Rook' : p === 'b' ? 'Bishop' : 'Knight'}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default PromotionModal;
