/**
 * Gravação das capturas no disco via File System Access API (Chrome/Edge),
 * direto na pasta captures/ do repositório. O modo Recon é exclusivo de Chrome/Edge.
 */
import type { QueueItem } from './types';

export interface Writer {
  readonly label: string;
  write(path: string, content: string): Promise<void>;
  append(path: string, line: string): Promise<void>;
}

// Tipos mínimos que ainda não estão no lib.dom.
type PermissionMode = { mode: 'read' | 'readwrite' };
export interface FsDirHandle extends FileSystemDirectoryHandle {
  queryPermission(d: PermissionMode): Promise<PermissionState>;
  requestPermission(d: PermissionMode): Promise<PermissionState>;
}

async function resolveFile(root: FileSystemDirectoryHandle, path: string) {
  const parts = path.split('/');
  const fileName = parts.pop()!;
  let dir = root;
  for (const p of parts) dir = await dir.getDirectoryHandle(p, { create: true });
  return dir.getFileHandle(fileName, { create: true });
}

export class FsWriter implements Writer {
  constructor(private root: FileSystemDirectoryHandle) {}
  get label() {
    return `pasta "${this.root.name}"`;
  }
  async write(path: string, content: string) {
    const fh = await resolveFile(this.root, path);
    const w = await fh.createWritable();
    await w.write(content);
    await w.close();
  }
  async append(path: string, line: string) {
    const fh = await resolveFile(this.root, path);
    const size = (await fh.getFile()).size;
    const w = await fh.createWritable({ keepExistingData: true });
    await w.seek(size);
    await w.write(line);
    await w.close();
  }
}

/** Grava um item da fila e devolve uma descrição curta para o log. */
export async function writeItem(writer: Writer, item: QueueItem): Promise<string> {
  if (item.type === 'capture') {
    const { meta, html } = item.payload;
    const base = `screens/${meta.fingerprint.slug}/${meta.id}`;
    await writer.write(`${base}.html`, html);
    await writer.write(`${base}.meta.json`, `${JSON.stringify(meta, null, 2)}\n`);
    const indexLine = {
      id: meta.id,
      screen: meta.fingerprint.slug,
      title: meta.fingerprint.title,
      hash: meta.fingerprint.hash,
      kind: meta.kind,
      path: `${base}.html`,
      url: meta.url,
      at: meta.capturedAt,
      ratio: meta.stats.ratio,
    };
    await writer.append('index.jsonl', `${JSON.stringify(indexLine)}\n`);
    return `📄 ${base}.html (${(meta.stats.cleanBytes / 1024).toFixed(1)} KB, ${(meta.stats.ratio * 100).toFixed(1)}% do original)`;
  }
  const e = item.payload;
  await writer.append(`flows/${e.session}.jsonl`, `${JSON.stringify(e)}\n`);
  return `🔀 ${e.from?.screen ?? '?'} —[${e.action.text || e.action.tag}]→ ${e.to.screen}`;
}
