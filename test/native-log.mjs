/* Native session files are JSONL with one zstd frame per record (older files may be plain JSONL). */
import { readFileSync } from 'node:fs';
import { zstdDecompressSync } from 'node:zlib';
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

export function readNativeLog(file) {
  const bytes = readFileSync(file);
  let text = '';
  if (bytes[0] === 0x28) {
    const starts = [];
    for (let i = bytes.indexOf(MAGIC, 0); i !== -1; i = bytes.indexOf(MAGIC, i + 4)) starts.push(i);
    if (!starts.length) throw Error('No zstd frames in session file');
    for (let k = 0; k < starts.length; k++) {
      text += zstdDecompressSync(bytes.subarray(starts[k], k + 1 < starts.length ? starts[k + 1] : bytes.length)).toString('utf8');
      text += '\n';
    }
  } else text = bytes.toString('utf8');
  return text.split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
}
