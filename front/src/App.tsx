import { useRef, useState, useEffect } from "react";
import type { DrawCoordinates, IncomingMessage } from "./types";


const App = () => {
  const [coordinates, setCoordinates] = useState<DrawCoordinates[]>([]);
  const [messageText, setMessageText] = useState("");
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
    setCoordinates(prevState => ([...prevState, {x, y}]));

    if (!ws.current) return;

    ws.current.send(
      JSON.stringify({
        type: "SEND_MESSAGE",
        payload: messageText,
      }),
    );

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!ws.current) return;

    ws.current.send(
      JSON.stringify({
        type: "SEND_MESSAGE",
        payload: messageText,
      }),
    );
  };

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8008/chat");
    ws.current.onclose = () => console.log("ws closed");

    ws.current.onmessage = (event) => {
      const decodedMessage = JSON.parse(event.data) as IncomingMessage;

      if (decodedMessage.type === "NEW_MESSAGE") {
        setCoordinates((messages) => [...messages, decodedMessage.payload]);
      }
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
