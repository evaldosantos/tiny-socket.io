import { createServer, IncomingMessage } from "node:http";
import { createHash } from "node:crypto";
import type { Duplex } from "node:stream";
import { decodeFrame, encodeFrame } from './frame'

const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

export function acceptKey(key: string): string {
  const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
  return createHash('sha1').update(`${key}${GUID}`).digest('base64')
}

const server = createServer((req, res) => res.end("ok"));

server.on("upgrade", (req: IncomingMessage, socket: Duplex) => {
  // TODO 1: conferir se o header upgrade é "websocket" e se tem sec-websocket-key
  const upgrade = req.headers.upgrade?.toLowerCase();
  const key = req.headers["sec-websocket-key"];

  if (upgrade !== "websocket" || !key) {
    // TODO 2: senão, escrever "HTTP/1.1 400 Bad Request\r\n\r\n" e destruir o socket
    socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
    socket.destroy();
    return;
  }
  
  
  // TODO 3: escrever a resposta 101 com Upgrade, Connection e Sec-WebSocket-Accept
  //         (cada linha termina em \r\n, e a resposta termina com uma linha vazia)
  const response = [
    "HTTP/1.1 101 Switching Protocols",
    "Upgrade: websocket",
    "Connection: Upgrade",
    `Sec-WebSocket-Accept: ${acceptKey(key)}`,
  ];
  socket.write(response.join("\r\n") + "\r\n\r\n");

  socket.on("data", (buf) => {
    const frame = decodeFrame(buf);
    const text = frame.payload.toString("utf8");
    console.log("recebi:", text);
    socket.write(encodeFrame(Buffer.from(`eco: ${text}`)));
    });
});

server.listen(3000);