import React, { useState, useEffect } from 'react';

const Alert: React.FC<TAlertProps> = (alertProps:TAlertProps) => {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setVisible(false);
        }, alertProps?.timeout);

        return () => clearTimeout(timer); 
    }, [alertProps?.timeout]);

    if (!visible) {
        return null;
    }

    let className = 'alert';
    if (alertProps?.type) {
        className += ` alert-${alertProps?.type}`;
    }
    
    return (
        <div className={className}>
            {alertProps?.message}
        </div>
    );
};

export default Alert;