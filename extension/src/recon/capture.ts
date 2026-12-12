/** Orquestra uma captura: clone → sanitize → fingerprint → serialize → payload. */
import { fingerprint } from './fingerprint';
import { SANITIZER_VERSION, sanitizeDocument } from './sanitizer';
import { serializeDocument } from './serializer';
import type { ActionDescriptor, CaptureMeta, CapturePayload, FlowEdge, ReconSettings } from './types';
import { fnv1a, randomId } from './util';

export function buildCapture(
  source: Document,
  url: string,
  kind: CaptureMeta['kind'],
  settings: ReconSettings,
  session: string,
  cameFrom?: ActionDescriptor,
): { payload: CapturePayload; edge?: FlowEdge } {
  const originalBytes = source.documentElement.outerHTML.length;
  const clone = source.cloneNode(true) as Document;
  const report = sanitizeDocument(clone, settings);
  const fp = fingerprint(clone, url);

  const now = new Date();
  const id = `${now.toISOString().replace(/[:.]/g, '-').slice(0, 19)}_${randomId(4)}`;
  const cleanUrl = url.replace(/;jsessionid=[^?#]*/i, '');
  const header = `sigaa-recon v${SANITIZER_VERSION} | id: ${id} | screen: ${fp.slug} | kind: ${kind} | url: ${cleanUrl}`;
  const html = serializeDocument(clone, header);

  const meta: CaptureMeta = {
    id,
    session,
    kind,
    capturedAt: now.toISOString(),
    url: cleanUrl,
    documentTitle: clone.title,
    fingerprint: fp,
    cameFrom,
    stats: {
      originalBytes,
      cleanBytes: html.length,
      ratio: Number((html.length / Math.max(originalBytes, 1)).toFixed(4)),
      removed: { ...report.removed, ...Object.fromEntries(Object.entries(report.redactions).map(([k, v]) => [`redacted:${k}`, v])) },
    },
    // Hash sem o cabeçalho (que contém id/timestamp) para dedupe real.
    contentHash: fnv1a(html.slice(html.indexOf('<html'))),
    sanitizerVersion: SANITIZER_VERSION,
  };

  const edge: FlowEdge | undefined = cameFrom
    ? {
        session,
        at: now.toISOString(),
        from: { captureId: cameFrom.fromCaptureId, screen: cameFrom.fromScreen },
        action: cameFrom,
        to: { captureId: id, screen: fp.slug, kind },
      }
    : undefined;

  return { payload: { meta, html }, edge };
}
