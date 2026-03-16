import React from 'react';

function TimeControlSelector({ onSelect, currentSelection, disabled }) {
    const options = [
        { id: 'bullet', label: 'Bullet (1m)', icon: '⚡' },
        { id: 'blitz', label: 'Blitz (3m)', icon: '🔥' },
        { id: 'rapid', label: 'Rapid (10m)', icon: '⏲️' },
    ];

    return (
        <div className="time-control-selector">
            <h3>Select Time Control</h3>
            <div className="time-options">
                {options.map((option) => (
                    <button
                        key={option.id}
                        className={`time-option-btn ${currentSelection === option.id ? 'active' : ''}`}
                        onClick={() => onSelect(option.id)}
                        disabled={disabled}
                    >
                        <span className="icon">{option.icon}</span>
                        <span className="label">{option.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

export default TimeControlSelector;
