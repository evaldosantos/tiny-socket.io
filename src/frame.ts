export type Frame = { fin: boolean; opcode: number; payload: Buffer };

export function decodeFrame(buf: Buffer): Frame {
  const byte0 = buf.readUInt8(0);
  const byte1 = buf.readUInt8(1);

  const fin = (byte0 & 0b1000_0000) !== 0;     // 1º bit do byte 0
  const opcode = byte0 & 0b0000_1111;          // 4 últimos bits do byte 0
  const masked = (byte1 & 0b1000_0000) !== 0;  // 1º bit do byte 1
  const length = byte1 & 0b0111_1111;          // 7 últimos bits do byte 1

  if (!masked) throw new Error("client frames must be masked");

  const mask = buf.subarray(2, 6);             // bytes 2,3,4,5
  const data = buf.subarray(6, 6 + length);    // o conteúdo embaralhado

  const payload = Buffer.alloc(length);
  for (let i = 0; i < length; i++) {
    payload[i] = data.readUInt8(i) ^ mask.readUInt8(i % 4);
  }

  return { fin, opcode, payload };
}