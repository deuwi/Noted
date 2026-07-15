import { ReactNode, useState, useRef } from 'react';
import './buttonAnimate.css';
import { animated, useSpring, useChain, SpringRef, Lookup, config } from '@react-spring/web';

type config = {
    minWidthImg: number;
    maxWidthImg: number;
    minWidthText: number;
    maxWidthText: number;
    speed?: number;
}

type ButtonTextAnimateProps = {
    content: string | ReactNode;
    img: string;
    handleClick?: () => void;
    className?: string;
    config: config;
};

const ButtonTextAnimate = (props: ButtonTextAnimateProps) => {
    const [isShowing, setShowing] = useState(true);

    const stylesTextRef = useRef<SpringRef<Lookup<any>>[]>([]);
    const stylesImgRef = useRef<SpringRef<Lookup<any>>[]>([]);

    const stylesText = useSpring({
        ref: stylesTextRef.current[0],
        opacity: isShowing ? 0 : 1,
        width: isShowing ? props.config.minWidthText : props.config.maxWidthText,
        config: config.slow,
    });

    const stylesImg = useSpring({
        ref: stylesImgRef.current[0],
        opacity: 1,
        width: isShowing ? props.config.maxWidthImg : props.config.minWidthImg,
        config: config.slow,
    });

    const handleShow = (bool: boolean) => {
        setShowing(bool);
    };
    
    useChain(
        isShowing ? stylesTextRef.current.concat(stylesImgRef.current) : stylesImgRef.current.concat(stylesTextRef.current),
        [0, isShowing ? 0.2 : 0.6]
    );

    return (
        <button 
            onClick={props.handleClick}
            onMouseEnter={() => handleShow(false)} 
            onMouseLeave={() => handleShow(true)} 
            className={props.className ?? 'buttonTextAnimate'}>
            <animated.img 
                style={stylesImg} 
                className='buttonTextAnimate_img'
                src={props.img}/>
            <animated.div style={stylesText} className='buttonTextAnimate__text'>
                {props.content}
            </animated.div>
        </button>
    );
};

export default ButtonTextAnimate;
