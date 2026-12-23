// Reads the sheets of an .xlsx file without any extra packages: { "Sheet name": [[cell, …], …] }.
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

function unzip(buffer) {
  const files = {};
  const end = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0) throw new Error('This is not an .xlsx file.');
  let at = buffer.readUInt32LE(end + 16);
  for (let count = buffer.readUInt16LE(end + 10); count > 0; count--) {
    const method = buffer.readUInt16LE(at + 10), size = buffer.readUInt32LE(at + 20), nameLength = buffer.readUInt16LE(at + 28);
    const name = buffer.toString('utf8', at + 46, at + 46 + nameLength);
    const local = buffer.readUInt32LE(at + 42);
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
    const data = buffer.subarray(start, start + size);
    files[name] = (method === 8 ? inflateRawSync(data) : data).toString('utf8');
    at += 46 + nameLength + buffer.readUInt16LE(at + 30) + buffer.readUInt16LE(at + 32);
  }
  return files;
}

const decode = text => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code))).replace(/&amp;/g, '&');
const texts = xml => [...xml.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(match => decode(match[1])).join('');

export function readXlsx(path) {
  const files = unzip(readFileSync(path));
  const shared = [...(files['xl/sharedStrings.xml'] ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(match => texts(match[1]));
  const targets = Object.fromEntries([...files['xl/_rels/workbook.xml.rels'].matchAll(/<Relationship [^>]*>/g)]
    .map(([tag]) => [tag.match(/Id="([^"]+)"/)[1], tag.match(/Target="([^"]+)"/)[1].replace(/^\/?(xl\/)?/, 'xl/')]));
  const sheets = {};
  for (const [tag] of files['xl/workbook.xml'].matchAll(/<sheet [^>]*>/g)) {
    const xml = files[targets[tag.match(/r:id="([^"]+)"/)[1]]] ?? '';
    sheets[decode(tag.match(/name="([^"]+)"/)[1])] = [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(([, row]) => {
      const cells = [];
      for (const [, attributes, body = ''] of row.matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const column = [...attributes.match(/r="([A-Z]+)\d+"/)[1]].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;
        const type = attributes.match(/t="(\w+)"/)?.[1], value = body.match(/<v>([\s\S]*?)<\/v>/)?.[1];
        cells[column] = type === 's' ? shared[Number(value)] : type === 'inlineStr' ? texts(body) : value === undefined ? '' : type === 'str' ? decode(value) : Number(value);
      }
      return cells;
    });
  }
  return sheets;
}
