import React, { useState, useEffect, useRef, useCallback } from 'react';
import './scrollbar.css';

const Scrollbar = ({
    children,
    className,
    ...props
}: React.ComponentPropsWithoutRef<'div'>) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const scrollTrackRef = useRef<HTMLDivElement>(null);
    const scrollThumbRef = useRef<HTMLDivElement>(null);
    const [scrollStartPosition, setScrollStartPosition] = useState<number | null>(
        null
    );
    const [initialScrollTop, setInitialScrollTop] = useState<number>(0);
    const [isDragging, setIsDragging] = useState(false);

    const handleTrackClick = useCallback(
        (e: any) => {
            e.preventDefault();
            e.stopPropagation();
            const { current: trackCurrent } = scrollTrackRef;
            const { current: contentCurrent } = contentRef;
            if (trackCurrent && contentCurrent) {
                const { clientY } = e;
                const target = e.target as HTMLDivElement;
                const rect = target.getBoundingClientRect();
                const trackTop = rect.top;
                const thumbOffset = -(20 / 2);
                const clickRatio =
                    (clientY - trackTop + thumbOffset) / trackCurrent.clientHeight;
                const scrollAmount = Math.floor(
                    clickRatio * contentCurrent.scrollHeight
                );
                contentCurrent.scrollTo({
                    top: scrollAmount,
                    behavior: 'smooth',
                });
            }
        },
        []
    );

    const handleThumbPosition = useCallback(() => {
        if (
            !contentRef.current ||
            !scrollTrackRef.current ||
            !scrollThumbRef.current
        ) {
            return;
        }
        const { scrollTop: contentTop, scrollHeight: contentHeight, clientHeight: contentClientHeight } =
            contentRef.current;
        const { clientHeight: trackHeight } = scrollTrackRef.current;
        const visibleRatio = contentClientHeight / contentHeight;
        const thumbHeight = visibleRatio * trackHeight;
        let newTopT = (contentTop / (contentHeight - contentClientHeight)) * (trackHeight - thumbHeight);
        newTopT = Math.min(newTopT, trackHeight - thumbHeight);
        const thumb = scrollThumbRef.current;
        thumb.style.height = `${thumbHeight}px`;
        thumb.style.top = `${newTopT}px`;
    }, []);

    const handleThumbMousedown = useCallback((e: any) => {
        e.preventDefault();
        e.stopPropagation();
        setScrollStartPosition(e.clientY);
        if
            (contentRef.current) setInitialScrollTop(contentRef.current.scrollTop);
        setIsDragging(true);
    }, []);

    const handleThumbMouseup = useCallback(
        (e: any) => {
            e.preventDefault();
            e.stopPropagation();
            if (isDragging) {
                setIsDragging(false);
            }
        },
        [isDragging]
    );

    const handleThumbMousemove = useCallback(
        (e: any) => {
            e.preventDefault();
            e.stopPropagation();
            if (isDragging && contentRef.current instanceof HTMLDivElement) {
                const {
                    scrollHeight: contentScrollHeight,
                    offsetHeight: contentOffsetHeight,
                } = contentRef.current;

                const deltaY =
                    (e.clientY - scrollStartPosition!) *
                    (contentOffsetHeight / 20);
                const newScrollTop = Math.min(
                    initialScrollTop + deltaY,
                    contentScrollHeight - contentOffsetHeight
                );

                contentRef.current.scrollTop = newScrollTop;
                handleThumbPosition();
            }
        },
        [isDragging, scrollStartPosition]
    );

    // Listen for scroll event to move the thumb
    useEffect(() => {
        if (contentRef.current) {
            const ref = contentRef.current;
            ref.addEventListener('scroll', handleThumbPosition);
            return () => {
                ref.removeEventListener('scroll', handleThumbPosition);
            };
        }
    }, [handleThumbPosition]);

    // Listen for mouse events to handle scrolling by dragging the thumb
    useEffect(() => {
        document.addEventListener('mousemove', handleThumbMousemove);
        document.addEventListener('mouseup', handleThumbMouseup);
        document.addEventListener('mouseleave', handleThumbMouseup);
        return () => {
            document.removeEventListener('mousemove', handleThumbMousemove);
            document.removeEventListener('mouseup', handleThumbMouseup);
            document.removeEventListener('mouseleave', handleThumbMouseup);
        };
    }, [handleThumbMousemove, handleThumbMouseup]);

    useEffect(() => {
        // Call handleThumbPosition to initially position the scrollbar thumb
        handleThumbPosition();
    }, [handleThumbPosition]);

    return (
        <div className="custom-scrollbars__container">
            <div className="custom-scrollbars__content" ref={contentRef} {...props}>
                {children}
            </div>
            <div className="custom-scrollbars__scrollbar ">
                <div className="custom-scrollbars__track-and-thumb">
                    <div
                        className="custom-scrollbars__track"
                        ref={scrollTrackRef}
                        onClick={handleTrackClick}
                        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                    ></div>
                    <div
                        className="custom-scrollbars__thumb"
                        ref={scrollThumbRef}
                        onMouseDown={handleThumbMousedown}
                        style={{
                            cursor: isDragging ? 'grabbing' : 'grab',
                        }}
                    ></div>
                </div>
            </div>
        </div>
    );
};
export default Scrollbar;