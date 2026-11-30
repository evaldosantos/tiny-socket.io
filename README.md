# tiny-socket.io

A small Socket.IO-like library built on top of a WebSocket server I'm writing by hand, using only Node's built-in modules (`http`, `crypto`). No `ws`, no `socket.io`.

I'm doing this to understand what happens under the hood when we use WebSockets, from the HTTP upgrade to the bytes on the wire.

> This is not compatible with the real Socket.IO. It only borrows the idea of its API.

## Status

Work in progress.

- [x] Handshake (HTTP Upgrade + `Sec-WebSocket-Accept`)
- [x] Decode client frames (masking, 7/16/64-bit lengths)
- [x] Encode server frames
- [x] Echo server
- [ ] Close and ping/pong
- [ ] Handle frames split or merged across TCP chunks
- [ ] Event layer (`emit` / `on`, acks, rooms)
- [ ] Anonymous chat app on top of it

## Running

```bash
npm install
npm run dev
```

Open http://localhost:3000, then in the browser console:

```js
ws = new WebSocket("ws://localhost:3000");
ws.onmessage = (e) => console.log(e.data);
ws.onopen = () => ws.send("hi");
```

You should see `eco: hi`.

## How it works (so far)

1. The browser sends a normal HTTP GET with `Upgrade: websocket` and a random `Sec-WebSocket-Key`.
2. The server hashes the key with a fixed GUID from the spec (SHA-1, base64) and answers `101 Switching Protocols`.
3. From there the same TCP connection carries WebSocket frames instead of HTTP.

Frame layout:

```
client -> server: [FIN+opcode] [MASK=1 + len] [0, 2 or 8 bytes ext. len] [4-byte mask] [masked payload]
server -> client: [FIN+opcode] [MASK=0 + len] [0, 2 or 8 bytes ext. len]               [raw payload]
```

## References

- [RFC 6455 - The WebSocket Protocol](https://datatracker.ietf.org/doc/html/rfc6455)
- [MDN - Writing WebSocket servers](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API/Writing_WebSocket_servers)
- [Building a WebSocket server in pure Node.js (DEV)](https://dev.to/itspedram/building-a-websocket-server-in-pure-nodejs-no-libraries-to-understand-how-it-works-backstage-3n8h)
