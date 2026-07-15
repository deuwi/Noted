import { useState, useEffect } from 'react'; 

export const useTransitionState = (initialState: boolean, delay: number): UseTransitionStateResult => {
    const [state, setState] = useState(initialState);
    const [isTransitioning, setTransitioning] = useState(false);

    const toggleShow = (bool:boolean) => {
        if (!isTransitioning) {
            setTransitioning(bool);
            setState(!state);
        }
    };

    useEffect(() => {
        if (isTransitioning) {
            const timer = setTimeout(() => {
                setTransitioning(false);
            }, delay);
            return () => clearTimeout(timer);
        }
    }, [isTransitioning, delay]);

    return [state, toggleShow];
}
export default useTransitionState;