import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type JsonValue = null | boolean | number | string | JsonValue[] | JsonObject;
type JsonObject = { [key: string]: JsonValue };

function csvField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

function convert(input: string): string {
  const data: unknown = JSON.parse(input);
  if (!Array.isArray(data)) throw new TypeError('Input must be a JSON array');
  if (data.length === 0) return '';

  const columns = new Set<string>();
  const rows = new Array<Map<string, string>>(data.length);

  function flatten(object: JsonObject, prefix: string, row: Map<string, string>): void {
    for (const key of Object.keys(object)) {
      const name = prefix ? `${prefix}.${key}` : key;
      const value = object[key];

      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        flatten(value, name, row);
      } else {
        let text: string;
        if (value === null || value === undefined) text = '';
        else if (typeof value === 'string') text = value;
        else text = JSON.stringify(value);
        row.set(name, text);
        columns.add(name);
      }
    }
  }

  for (let i = 0; i < data.length; i++) {
    const object: unknown = data[i];
    if (object === null || typeof object !== 'object' || Array.isArray(object)) {
      throw new TypeError('Each input array element must be an object');
    }
    const row = new Map<string, string>();
    flatten(object as JsonObject, '', row);
    rows[i] = row;
  }

  const headers = [...columns].sort();
  const lines = new Array<string>(rows.length + 1);
  lines[0] = headers.map(csvField).join(',');

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const fields = new Array<string>(headers.length);
    for (let j = 0; j < headers.length; j++) {
      fields[j] = csvField(row.get(headers[j]) ?? '');
    }
    lines[i + 1] = fields.join(',');
  }

  return `${lines.join('\n')}\n`;
}

if (existsSync('/input')) {
  mkdirSync('/output', { recursive: true });
  for (const name of readdirSync('/input')) {
    if (!name.endsWith('.in')) continue;
    const result = convert(readFileSync(join('/input', name), 'utf8'));
    writeFileSync(join('/output', `${name.slice(0, -3)}.out`), result);
  }
} else {
  process.stdout.write(convert(readFileSync(0, 'utf8')));
}
