export type Frame = { fin: boolean; opcode: number; payload: Buffer };

// decode: [FIN+opcode] [MASK=1 + tamanho] [0, 2 ou 8 bytes] [máscara 4 bytes] [conteúdo mascarado]
export function decodeFrame(buf: Buffer): Frame {
  const byte0 = buf.readUInt8(0);
  const byte1 = buf.readUInt8(1);

  const fin = (byte0 & 0b1000_0000) !== 0;
  const opcode = byte0 & 0b0000_1111;
  const masked = (byte1 & 0b1000_0000) !== 0;
  if (!masked) throw new Error("client frames must be masked");

  // tamanho: 0-125 direto, 126 = próximos 2 bytes, 127 = próximos 8 bytes
  let length = byte1 & 0b0111_1111;
  let offset = 2;

  if (length === 126) {
    length = buf.readUInt16BE(offset);
    offset += 2;
  } else if (length === 127) {
    length = Number(buf.readBigUInt64BE(offset));
    offset += 8;
  }

  // máscara: 4 bytes logo depois do tamanho
  const mask = buf.subarray(offset, offset + 4);
  offset += 4;

  // conteúdo: o resto
  const data = buf.subarray(offset, offset + length);
  const payload = Buffer.alloc(length);
  for (let i = 0; i < length; i++) {
    payload[i] = data.readUInt8(i) ^ mask.readUInt8(i % 4);
  }

  return { fin, opcode, payload };
}

// server -> client: [FIN+opcode] [MASK=0 + len] [0, 2 or 8 bytes ext. len] [raw payload]
export function encodeFrame(payload: Buffer, opcode = 0x1): Buffer {
  const length = payload.length;
  let header: Buffer;

  if (length < 126) {
    header = Buffer.alloc(2);
    header.writeUInt8(length, 1);
  } else if (length < 65536) {
    header = Buffer.alloc(4);
    header.writeUInt8(126, 1);
    header.writeUInt16BE(length, 2);
  } else {
    header = Buffer.alloc(10);
    header.writeUInt8(127, 1);
    header.writeBigUInt64BE(BigInt(length), 2);
  }

  header.writeUInt8(0b1000_0000 | opcode, 0);
  return Buffer.concat([header, payload]);
}