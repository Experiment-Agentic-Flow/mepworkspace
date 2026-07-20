/// <reference lib="webworker" />

import type { BOMAssembly, BOMItem, ModelReference, Spool, WorkPackage } from '../bom.models';
import {
  buildCsvFromItems,
  computeSummaryFromItems,
  filterBomItemsForPack,
  sortBomItemsForGrid,
} from '../bom-query-logic';
import type { BomQueryFilterPack } from '../bom-query-filter-pack';
import type { BomWorkerLoadOptions } from '../bom-query-filter-pack';

type WestminsterBomAssetJson = {
  modelId: string;
  generatedAt?: string;
  items: BOMItem[];
  workPackages: WorkPackage[];
  spools: Spool[];
  assemblies: BOMAssembly[];
};

let items: BOMItem[] = [];
const idToItem = new Map<string, BOMItem>();
/** Revit element id -> BOM item ids (multiple rows can share an element in edge cases) */
const elementIdToItemIds = new Map<string, Set<string>>();

function toDate(value: Date | string | undefined): Date {
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'string') {
    return new Date(value);
  }
  return new Date();
}

function normalizeBomItemDatesInPlace(item: BOMItem): void {
  if (item.lastModified !== undefined) {
    item.lastModified = toDate(item.lastModified);
  }
  const sms = item.sourceModels;
  if (!sms?.length) {
    return;
  }
  for (const sm of sms as ModelReference[]) {
    sm.importDate = toDate(sm.importDate);
  }
}

function rebuildIndexes(): void {
  idToItem.clear();
  elementIdToItemIds.clear();
  for (const item of items) {
    idToItem.set(item.id, item);
    const eids = item.revitElementIds;
    if (!eids?.length) continue;
    for (const eid of eids) {
      let set = elementIdToItemIds.get(eid);
      if (!set) {
        set = new Set();
        elementIdToItemIds.set(eid, set);
      }
      set.add(item.id);
    }
  }
}

function handleInit(jsonText: string): {
  itemCount: number;
  workPackages: WorkPackage[];
  assemblies: BOMAssembly[];
  spools: Spool[];
} {
  const raw = JSON.parse(jsonText) as WestminsterBomAssetJson;
  items = raw.items;
  for (const item of items) {
    normalizeBomItemDatesInPlace(item);
    // Strip legacy Revit-schedule assignments — WPs, assemblies, and status are managed in Corsa, not baked into the BOM asset.
    delete (item as Record<string, unknown>)['workPackageId'];
    delete (item as Record<string, unknown>)['workPackageName'];
    delete (item as Record<string, unknown>)['spoolId'];
    delete (item as Record<string, unknown>)['spoolName'];
    delete (item as Record<string, unknown>)['assemblyId'];
    delete (item as Record<string, unknown>)['assemblyName'];
    delete (item as Record<string, unknown>)['status'];
  }
  rebuildIndexes();
  return {
    itemCount: items.length,
    workPackages: raw.workPackages,
    assemblies: raw.assemblies,
    spools: raw.spools,
  };
}

function runQuery(filter: BomQueryFilterPack, load: BomWorkerLoadOptions): { data: BOMItem[]; totalCount: number } {
  const filtered = filterBomItemsForPack(items, filter);
  const sorted =
    load.sort && load.sort.length > 0
      ? sortBomItemsForGrid(filtered, load.sort as Parameters<typeof sortBomItemsForGrid>[1])
      : filtered;
  const skip = load.skip ?? 0;
  const take = load.take ?? 50;
  return {
    data: sorted.slice(skip, skip + take),
    totalCount: sorted.length,
  };
}

function runSummary(filter: BomQueryFilterPack): ReturnType<typeof computeSummaryFromItems> {
  const filtered = filterBomItemsForPack(items, filter);
  return computeSummaryFromItems(filtered);
}

function resolveElements(elementIds: string[]): BOMItem[] {
  const seen = new Set<string>();
  const out: BOMItem[] = [];
  for (const eid of elementIds) {
    const idSet = elementIdToItemIds.get(eid);
    if (!idSet) continue;
    for (const itemId of idSet) {
      if (seen.has(itemId)) continue;
      seen.add(itemId);
      const row = idToItem.get(itemId);
      if (row) out.push(row);
    }
  }
  return out;
}

function getByKey(key: string): BOMItem | undefined {
  return idToItem.get(key);
}

function runQueryAllAsJson(
  filter: BomQueryFilterPack,
  sort?: BomWorkerLoadOptions['sort']
): { json: string; totalCount: number } {
  const filtered = filterBomItemsForPack(items, filter);
  const sorted =
    sort && sort.length > 0
      ? sortBomItemsForGrid(filtered, sort as Parameters<typeof sortBomItemsForGrid>[1])
      : filtered;
  return { json: JSON.stringify(sorted), totalCount: sorted.length };
}

function runExportCsv(filter: BomQueryFilterPack): string {
  const filtered = filterBomItemsForPack(items, filter);
  return buildCsvFromItems(filtered);
}

addEventListener('message', (event: MessageEvent) => {
  const msg = event.data as {
    type: string;
    id: number;
    jsonText?: string;
    filter?: BomQueryFilterPack;
    load?: BomWorkerLoadOptions;
    elementIds?: string[];
    key?: string;
  };

  try {
    switch (msg.type) {
      case 'init': {
        if (!msg.jsonText) {
          postMessage({ type: 'error', id: msg.id, error: 'init: missing jsonText' });
          return;
        }
        const meta = handleInit(msg.jsonText);
        postMessage({ type: 'initDone', id: msg.id, ...meta });
        break;
      }
      case 'query': {
        if (!msg.filter || !msg.load) {
          postMessage({ type: 'error', id: msg.id, error: 'query: missing filter/load' });
          return;
        }
        const result = runQuery(msg.filter, msg.load);
        postMessage({ type: 'queryResult', id: msg.id, ...result });
        break;
      }
      case 'summary': {
        if (!msg.filter) {
          postMessage({ type: 'error', id: msg.id, error: 'summary: missing filter' });
          return;
        }
        const summary = runSummary(msg.filter);
        postMessage({ type: 'summaryResult', id: msg.id, summary });
        break;
      }
      case 'resolveElements': {
        const elementIds = msg.elementIds ?? [];
        const resolved = resolveElements(elementIds);
        postMessage({ type: 'resolveResult', id: msg.id, items: resolved });
        break;
      }
      case 'getByKey': {
        if (!msg.key) {
          postMessage({ type: 'error', id: msg.id, error: 'getByKey: missing key' });
          return;
        }
        const row = getByKey(msg.key);
        postMessage({ type: 'byKeyResult', id: msg.id, item: row ?? null });
        break;
      }
      case 'queryAll': {
        if (!msg.filter) {
          postMessage({ type: 'error', id: msg.id, error: 'queryAll: missing filter' });
          return;
        }
        const allResult = runQueryAllAsJson(msg.filter, msg.load?.sort);
        postMessage({ type: 'queryAllResult', id: msg.id, json: allResult.json, totalCount: allResult.totalCount });
        break;
      }
      case 'exportCsv': {
        if (!msg.filter) {
          postMessage({ type: 'error', id: msg.id, error: 'exportCsv: missing filter' });
          return;
        }
        const csv = runExportCsv(msg.filter);
        postMessage({ type: 'exportCsvResult', id: msg.id, csv });
        break;
      }
      default:
        postMessage({ type: 'error', id: msg.id, error: `unknown type ${msg.type}` });
    }
  } catch (e) {
    const err = e instanceof Error ? e.message : String(e);
    postMessage({ type: 'error', id: msg.id, error: err });
  }
});
