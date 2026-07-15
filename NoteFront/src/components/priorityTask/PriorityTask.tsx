import { useState } from 'react';
import priorityMediumImg from '../../assets/black/priority.png';
import priorityImg from '../../assets/black/chevron.png';
import EPriorityTask from '../../enums/EPriorityTask.ts';
import { animated, config, useSpring } from '@react-spring/web';
import "./priorityTask.css";

type PriorityTaskProps = {
    priorityTask?: EPriorityTask;
    updateTask: (e: number) => void;
}

const PriorityTask = (props: PriorityTaskProps) => {
    const [buttonVisible, setButtonVisible] = useState(false);
    const { priorityTask = EPriorityTask.Low, updateTask } = props;

    const handleMouse = {
        onMouseEnter: () => {
            setButtonVisible(true);
        },
        onMouseLeave: () => {
            setButtonVisible(false);
        },
        onClick: (e: number) => {
            updateTask(e);
        }
    }

    const stylesTaskPriorityActual = useSpring({
        width: buttonVisible ? '10px' : '15px',
        margin: 0,
    });

    const stylesTaskPriorityHide = useSpring({
        height: buttonVisible ? '10px' : '0',
        margin: buttonVisible ? '0 auto' : '0px 0px',
        config: config.slow,
    });

    return (
        <div
            className="priorityTask"
            onMouseEnter={handleMouse.onMouseEnter}
            onMouseLeave={handleMouse.onMouseLeave}>
            <animated.img
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    updateTask(EPriorityTask.High);
                }}
                style={priorityTask === EPriorityTask.High ? stylesTaskPriorityActual : stylesTaskPriorityHide}
                src={priorityImg}
                className={`priorityImg priorityImg_high`} />
            <animated.img
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleMouse.onClick(EPriorityTask.Medium)
                }}
                style={priorityTask === EPriorityTask.Medium ? stylesTaskPriorityActual : stylesTaskPriorityHide}
                src={priorityMediumImg}
                className={`priorityImg priorityImg_medium`} />
            <animated.img
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleMouse.onClick(EPriorityTask.Low)
                }}
                style={priorityTask === EPriorityTask.Low ? stylesTaskPriorityActual : stylesTaskPriorityHide}
                src={priorityImg}
                className={`priorityImg priorityImg_low`} />            
        </div>
    )
}
export default PriorityTask;
