async function readAll(stream: ReadableStream<Uint8Array>, maxBytes: number): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error(`Payload larger than ${maxBytes} bytes`);
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

const pipe = (bytes: Uint8Array, transform: CompressionStream | DecompressionStream) =>
  new Blob([bytes as BlobPart]).stream().pipeThrough(transform);

export const deflate = (bytes: Uint8Array) =>
  readAll(pipe(bytes, new CompressionStream('deflate-raw')), Number.POSITIVE_INFINITY);

/** Inflates at most maxBytes, against crafted links that expand to a huge payload. */
export const inflate = (bytes: Uint8Array, maxBytes: number) =>
  readAll(pipe(bytes, new DecompressionStream('deflate-raw')), maxBytes);
