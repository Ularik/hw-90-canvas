import { useRef, useState, useEffect } from "react";
import type { DrawCoordinates } from "./types";


const App = () => {
  const [messageCoordinate, setMessageCoordinate] = useState<DrawCoordinates>({x: 0, y: 0});
  const ws = useRef<WebSocket | null>(null);

  const getMouseLocation = (canvas: HTMLCanvasElement, event: React.MouseEvent) => {
    const rect = canvas.getBoundingClientRect();

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDrawing(true);

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const { x, y } = getMouseLocation(canvas, e);

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const { x, y } = getMouseLocation(canvas, e);
    setMessageCoordinate({x, y});

    if (ws.current) {
      ws.current.send(
        JSON.stringify(
          {...messageCoordinate},
        ),
      );
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8008/chat");
    ws.current.onclose = () => console.log("ws closed");

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    ws.current.onmessage = (event) => {
      const decodedMessage = JSON.parse(event.data) as DrawCoordinates;
      const { x, y } = decodedMessage;
      console.log(decodedMessage);
      ctx.lineTo(x, y);
      ctx.stroke();
    };

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={800}
        height={800}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />
    </div>
  );
};

export default App;
