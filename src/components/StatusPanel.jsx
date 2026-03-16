import React from 'react';

function StatusPanel({ status, connected, onConnect }) {
    return (
        <div className="controls">
            <div className="status">{status}</div>
            {!connected && (
                <button onClick={onConnect} className="connect-btn">
                    Connect
                </button>
            )}
        </div>
    );
}

export default StatusPanel;
