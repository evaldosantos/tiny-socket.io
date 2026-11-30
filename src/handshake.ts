import { createServer, IncomingMessage } from "node:http";
import { createHash } from "node:crypto";
import type { Duplex } from "node:stream";

const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

export function acceptKey(key: string): string {
  const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
  return createHash('sha1').update(`${key}${GUID}`).digest('base64')
}

const server = createServer((req, res) => res.end("ok"));

server.on("upgrade", (req: IncomingMessage, socket: Duplex) => {
  // TODO 1: conferir se o header upgrade é "websocket" e se tem sec-websocket-key
  // TODO 2: senão, escrever "HTTP/1.1 400 Bad Request\r\n\r\n" e destruir o socket
  // TODO 3: escrever a resposta 101 com Upgrade, Connection e Sec-WebSocket-Accept
  //         (cada linha termina em \r\n, e a resposta termina com uma linha vazia)
  socket.on("data", (buf) => console.log("chegou frame:", buf));
});

console.log(acceptKey("dGhlIHNhbXBsZSBub25jZQ=="));

server.listen(3000);