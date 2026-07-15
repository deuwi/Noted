import { animated, useSpring } from '@react-spring/web';
import './task.css';
import React, { useEffect, useRef, useState } from 'react';
import deleteImg from '/src/assets/white/delete.png';
import TextareaAutosize from 'react-textarea-autosize';
import ReactResizeDetector from 'react-resize-detector';
import PriorityTask from '../priorityTask/PriorityTask';
type TPropsTask = {
    task: TTask;
    draggable: boolean;
    durationOpen?: number;
    handleDelete: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
    handleUpdate: (task: TTask) => void;
};

const Task = (props: TPropsTask) => {
    const taskcontentref = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState(0);
    const [isOpened, setOpened] = useState(false);
    const [isHovered, setHovered] = useState(false);
    const [isEditingTitle, setEditingTitle] = useState(false);
    const [title, setTitle] = useState(props.task.title);
    const [isEditingContent, setEditingContent] = useState(false);
    const [content, setContent] = useState(props.task.content);
    const taskRef = useRef(null);
    useEffect(() => {
        if (taskcontentref.current) {
            setHeight(isOpened ? taskcontentref.current.scrollHeight : 0);
        }
    }, [props.task.content, title, content, isOpened]);

    const stylesTask = useSpring({
        height: isOpened ? height : 0
    });

    const deleteButtonStyles = useSpring({
        opacity: isHovered ? 1 : 0,
        config: { duration: 400 }
    });

    const handleResize = () => {
        if (taskcontentref.current) {
            setHeight(taskcontentref.current.scrollHeight);
        }
    };

    const handleHover = (bool: boolean) => {
        setHovered(bool);
    };

    const handleShowContent = (e: React.MouseEvent<HTMLHeadingElement, MouseEvent>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isEditingContent) {
            if (taskcontentref.current) {
                setHeight(taskcontentref.current.scrollHeight);
            }
            setOpened(!isOpened);
        }
    };

    const handleClickContent = (e: React.MouseEvent<HTMLHeadingElement, MouseEvent>) => {
        e.preventDefault();
        e.stopPropagation();
        setEditingContent(!isEditingContent);
    };

    const handleChangeTitle = (e: React.MouseEvent<HTMLHeadingElement, MouseEvent> | null, bool: boolean) => {
        e?.preventDefault();
        e?.stopPropagation();
        const newValue = title;
        setEditingTitle(bool);
        if (!bool) props.handleUpdate({ ...props.task, title: newValue } as TTask);
    }

    const handleBlurContent = (e: React.MouseEvent<HTMLDivElement, MouseEvent> | null, bool: boolean) => {
        e?.stopPropagation();
        setEditingContent(bool);
        const newValue = content;
        props.handleUpdate({ ...props.task, content: newValue } as TTask);
    }
    const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setContent(e.target.value);

        if (taskcontentref.current) {
            setHeight(taskcontentref.current.scrollHeight);
        }
    };
    const handleUpdatePriority = (priority: number) => {
        props.handleUpdate({ ...props.task, priority: priority } as TTask);
    }
    return (
        <div
            draggable={props.draggable}
            className="task"
            onMouseEnter={() => handleHover(true)}
            onMouseLeave={() => handleHover(false)}
            onClick={handleShowContent}
        >
            <ReactResizeDetector handleHeight onResize={handleResize} ref={taskRef}>
                <div className='task__header'>
                    <div className='task__header__container'>
                        <PriorityTask
                            key={props.task.taskId + "priorityTask"}
                            updateTask={handleUpdatePriority}
                            priorityTask={props.task.priority} />
                        <animated.button
                            onClick={props.handleDelete}
                            className='task__header__delete_button'
                            style={deleteButtonStyles}>
                            <img src={deleteImg} alt='delete' />
                        </animated.button>
                    </div>
                    {
                        isEditingTitle
                            ? <input
                                autoFocus
                                placeholder={title}
                                value={title}
                                onBlur={() => handleChangeTitle(null, false)}
                                onChange={(e) => {
                                    setTitle(e.target.value);
                                }}
                                type='text' className='task__header__input' />
                            : <h2
                                onClick={(e) => handleChangeTitle(e, true)}
                                className='task__header__h2'>{props.task.title}</h2>
                    }
                </div>
                <animated.div
                    style={stylesTask}
                    ref={taskcontentref} className="task__content">
                    {isEditingContent
                        ? <TextareaAutosize
                            key={props.task.taskId}
                            autoFocus
                            placeholder={content}
                            value={content}
                            onBlur={() => handleBlurContent(null, false)}
                            onChange={handleTextareaChange} // use the new function here
                            className='task__content__textarea task__content__textarea_input' />
                        : <div 
                            className='task__content__textarea task__content__textarea_pre' 
                            onClick={handleClickContent}>
                            <pre>
                                {props.task.content ? `${props.task.content}` : 'Pas de details... Ajoutez-en !'}
                            </pre>
                        </div>
                    }
                </animated.div>
            </ReactResizeDetector>
        </div>
    );
};

export default Task;
