import { BOMItem } from './bom.models';

const VIEWER_SELECTION_METHODS = ['select', 'selectObjects', 'setSelection', 'highlight', 'highlightObjects'] as const;

export function getElementIdsFromBomItems(items: BOMItem[]): string[] {
  const elementIds: string[] = [];
  for (const item of items) {
    if (item.revitElementIds?.length) {
      elementIds.push(...item.revitElementIds);
    }
  }
  return elementIds;
}

export function tryInvokeViewerSelectionHost(
  host: (Element & Record<string, unknown>) | null,
  elementIds: string[]
): boolean {
  if (!host || elementIds.length === 0) return false;

  for (const method of VIEWER_SELECTION_METHODS) {
    const candidate = host[method];
    if (typeof candidate === 'function') {
      try {
        (candidate as (ids: string[]) => void)(elementIds);
        return true;
      } catch {
        // try next candidate method
      }
    }
  }
  return false;
}

export function buildBomCsv(items: BOMItem[]): string {
  const headers = [
    'Part Number',
    'Name',
    'Category',
    'Family',
    'Size',
    'Length',
    'Quantity',
    'Unit Weight',
    'Total Weight',
    'Work Package',
    'Assembly',
    'Status',
    'Material',
  ];

  const rows = items.map((item) => [
    item.partNumber,
    item.name,
    item.category,
    item.familyName,
    item.size || '-',
    item.length ? `${item.length}'` : '-',
    item.quantity.toString(),
    item.weight ? `${item.weight.toFixed(2)} lb` : '-',
    item.totalWeight ? `${item.totalWeight.toFixed(2)} lb` : '-',
    item.workPackageName || '-',
    item.spoolName || '-',
    item.status,
    (item.properties['material'] as string) || '-',
  ]);

  return [headers.join(','), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(','))].join('\n');
}

export function downloadTextFile(content: string, mimeType: string, fileName: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  window.URL.revokeObjectURL(url);
}

export function buildDetachedWindowConfig(
  origin: string,
  screen: Screen,
  options?: { fabricationBom: boolean },
): { detachedUrl: string; features: string } {
  const width = Math.min(1400, screen.availWidth * 0.7);
  const height = Math.min(900, screen.availHeight * 0.8);
  const left = Math.max(0, (screen.availWidth - width) / 2);
  const top = Math.max(0, (screen.availHeight - height) / 2);

  const fab = options ? `&fabricationBom=${options.fabricationBom ? '1' : '0'}` : '';
  const detachedUrl = `${origin}/bom-detached?detached=true&panel=bom${fab}`;
  const features = [
    `width=${width}`,
    `height=${height}`,
    `left=${left}`,
    `top=${top}`,
    'menubar=no',
    'toolbar=no',
    'location=no',
    'status=yes',
    'resizable=yes',
    'scrollbars=yes',
  ].join(',');

  return { detachedUrl, features };
}
