import React, { useEffect } from 'react';

const ToastAlert = ({ show, message, type = 'success', onClose, duration = 3000 }) => {
    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [show, duration, onClose]);

    if (!show) return null;

    return (
        <div
            className={`toast align-items-center text-bg-${type} border-0 show position-fixed bottom-0 end-0 m-3`}
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            style={{ zIndex: 2000, minWidth: 250 }}
        >
            <div className="d-flex">
                <div className="toast-body">
                    {message}
                </div>
                <button
                    type="button"
                    className="btn-close btn-close-white me-2 m-auto"
                    aria-label="Zamknij"
                    onClick={onClose}
                ></button>
            </div>
        </div>
    );
};

export default ToastAlert;