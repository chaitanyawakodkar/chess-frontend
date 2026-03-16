import React, { useState } from 'react';
import { pieceImages } from '../constants';
import { getSquareName, parseSquare } from '../utils';
import PromotionModal from './PromotionModal';

function ChessBoard({
    board,
    playerColor,
    selectedSquare,
    setSelectedSquare,
    connected,
    ws
}) {
    const [pendingPromotion, setPendingPromotion] = useState(null);

    const checkPromotion = (from, to) => {
        const [fromRow, fromCol] = parseSquare(from);
        const [toRow, toCol] = parseSquare(to);
        const piece = board[fromRow][fromCol];

        if (piece.toLowerCase() === 'p') {
            if ((piece === 'P' && toRow === 0) || (piece === 'p' && toRow === 7)) {
                return true;
            }
        }
        return false;
    };

    const handlePromotionSelect = (pieceType) => {
        if (pendingPromotion && ws) {
            const move = {
                type: 'move',
                from: pendingPromotion.from,
                to: pendingPromotion.to,
                promotion: pieceType
            };
            ws.send(JSON.stringify(move));
            setPendingPromotion(null);
            setSelectedSquare(null);
        }
    };
    const handleSquareClick = (row, col) => {
        if (!connected) return;

        const squareName = getSquareName(row, col);

        if (selectedSquare) {
            if (selectedSquare === squareName) {
                setSelectedSquare(null);
            } else {
                // Determine if the clicked square has one of my own pieces
                const piece = board[row][col];
                let isMyPiece = false;
                if (piece) {
                    const isWhitePiece = piece === piece.toUpperCase();
                    isMyPiece = (playerColor === 'white' && isWhitePiece) ||
                        (playerColor === 'black' && !isWhitePiece);
                }

                if (isMyPiece) {
                    // Clicked another of my own pieces - switch selection
                    setSelectedSquare(squareName);
                } else {
                    // Try to move to the square
                    if (checkPromotion(selectedSquare, squareName)) {
                        setPendingPromotion({ from: selectedSquare, to: squareName });
                    } else {
                        const move = {
                            type: 'move',
                            from: selectedSquare,
                            to: squareName,
                        };
                        ws.send(JSON.stringify(move));
                        setSelectedSquare(null); // Clear locally to avoid double clicks
                    }
                }
            }
        } else {
            const piece = board[row][col];
            if (piece) {
                const isWhitePiece = piece === piece.toUpperCase();
                const isMyPiece = (playerColor === 'white' && isWhitePiece) ||
                    (playerColor === 'black' && !isWhitePiece);

                if (isMyPiece) {
                    setSelectedSquare(squareName);
                }
            }
        }
    };

    const handleDragStart = (e, row, col) => {
        if (!connected) return;
        const piece = board[row][col];
        if (!piece) return;

        const isWhitePiece = piece === piece.toUpperCase();
        const isMyPiece = (playerColor === 'white' && isWhitePiece) ||
            (playerColor === 'black' && !isWhitePiece);

        if (!isMyPiece) {
            e.preventDefault();
            return;
        }

        const squareName = getSquareName(row, col);
        e.dataTransfer.setData('text/plain', squareName);
        setSelectedSquare(squareName);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e, row, col) => {
        e.preventDefault();
        if (!connected) return;

        const fromSquare = e.dataTransfer.getData('text/plain');
        const toSquare = getSquareName(row, col);

        if (fromSquare && fromSquare !== toSquare) {
            if (checkPromotion(fromSquare, toSquare)) {
                setPendingPromotion({ from: fromSquare, to: toSquare });
            } else {
                const move = {
                    type: 'move',
                    from: fromSquare,
                    to: toSquare,
                };
                ws.send(JSON.stringify(move));
            }
        }
    };

    return (
        <div className="board-wrapper">
            <div className={`board ${playerColor === 'black' ? 'flipped' : ''}`}>
                {board.map((row, rowIndex) => (
                    <div key={rowIndex} className="row">
                        {row.map((piece, colIndex) => {
                            const squareName = getSquareName(rowIndex, colIndex);
                            const isSelected = selectedSquare === squareName;
                            const isBlackSquare = (rowIndex + colIndex) % 2 === 1;

                            return (
                                <div
                                    key={squareName}
                                    className={`square ${isBlackSquare ? 'black' : 'white'} ${isSelected ? 'selected' : ''}`}
                                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                                    onDragOver={handleDragOver}
                                    onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                                >
                                    {piece && (
                                        <img
                                            src={pieceImages[piece]}
                                            alt={piece}
                                            className="piece-img"
                                            draggable="true"
                                            onDragStart={(e) => handleDragStart(e, rowIndex, colIndex)}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>

            {pendingPromotion && (
                <PromotionModal
                    color={playerColor}
                    onSelect={handlePromotionSelect}
                />
            )}
        </div>
    );
}

export default ChessBoard;
