import { useCallback, useRef, useEffect } from "react";

type MeasureResizeProps = {
  width: number;
  setWidth: React.Dispatch<React.SetStateAction<number>>;
  className: string;
  maxWidth?: number;
  minWidth?: number;
  reverse?: boolean; // Pour inverser le sens de resize (droite vers gauche)
};

const MeasureResize = (props: MeasureResizeProps) => {
  const resizeRef = useRef<HTMLDivElement>(null);
  const initialWidthRef = useRef<number>(0);
  const initialMouseXRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDraggingRef.current) return;

      e.preventDefault();
      e.stopPropagation();

      // Calcule la différence entre la position actuelle de la souris et la position initiale
      const dx = e.clientX - initialMouseXRef.current;
      // Si reverse est true, on inverse le dx (pour resize de droite à gauche)
      const adjustedDx = props.reverse ? -dx : dx;
      const newWidth = Math.max(
        props.minWidth || 0,
        Math.min(
          props.maxWidth || Infinity,
          initialWidthRef.current + adjustedDx
        )
      );
      props.setWidth(newWidth);
    },
    [props.minWidth, props.maxWidth, props.setWidth, props.reverse]
  );

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
  }, [handleMouseMove]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    isDraggingRef.current = true;
    initialMouseXRef.current = e.clientX;
    initialWidthRef.current = props.width;

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // Cleanup des event listeners au démontage
  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div
      ref={resizeRef}
      className={props.className}
      onMouseDown={handleMouseDown}
      style={{ width: "100%", height: "100%" }}
    ></div>
  );
};

export default MeasureResize;
