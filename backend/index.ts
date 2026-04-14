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
    type: "SEND_MESSAGE" | "SET_USERNAME";
    payload: string;
}

const connectedClients: WebSocket[] = [];



app.ws("/chat", (ws, req) => {
  console.log("User connected");

  connectedClients.push(ws);

  let username = 'Anonymous';
  ws.on("message", (message) => {
    const commingMes = JSON.parse(message.toString()) as comingMessage;

    try {
        if (commingMes.type === "SET_USERNAME") {
          username = commingMes.payload;
          console.log(commingMes);
        } else if (commingMes.type === "SEND_MESSAGE") {
          console.log(commingMes);
          connectedClients.forEach((client) => {
            client.send(
              JSON.stringify({
                type: "SEND_MESSAGE",
                payload: `${username} - ${commingMes.payload}`,
              }),
            );
          });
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
