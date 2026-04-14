import express from "express";
import expressWs from "express-ws";
import cors from "cors";
import WebSocket from "ws";

const port = 8008;
const baseApp = express();

const wsInstance = expressWs(baseApp);
const { app } = wsInstance;

app.use(cors());

interface comingMessage {
    type: "MOUSE_DOWN" | "DROW" | "UP"
    payload: {x: string, y: string}
}

const connectedClients: WebSocket[] = [];
const drowings: comingMessage[] = [];


app.ws("/chat", (ws, req) => {
  console.log("User connected");

  connectedClients.push(ws);

  drowings.forEach(drowMess => {
    ws.send(JSON.stringify(drowMess))
  });

  ws.on("message", (message) => {
    const commingMes = JSON.parse(message.toString()) as comingMessage;

    try {
      if (commingMes) {
        connectedClients.forEach((client) => {
          client.send(JSON.stringify(commingMes));
        });
        drowings.push(commingMes);
      }
    } catch(err) {
        ws.send(JSON.stringify({'error': 'Invalid message'}));
    }

  });

  ws.on("close", () => {
    const user = connectedClients.indexOf(ws);
    connectedClients.splice(user, 1);
    console.log("User disconnected");
  });
});




app.listen(port, () => {
  console.log(`Server started on http://localhost:${port}`);
  console.log(`WebSocket endpoint: ws://localhost:${port}/chat`);
});
