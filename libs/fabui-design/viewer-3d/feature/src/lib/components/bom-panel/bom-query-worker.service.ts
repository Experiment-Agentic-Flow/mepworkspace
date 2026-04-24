import { Injectable, inject, isDevMode, signal } from '@angular/core';
import type { LoadOptions } from 'devextreme/data';

import type { BOMAssembly, BOMItem, Spool, WorkPackage } from './bom.models';
import { WESTMINSTER_PIPE_DEMO_MODEL_ID } from './bom-westminster.constants';
import type { BomQueryFilterPack, BomWorkerLoadOptions } from './bom-query-filter-pack';
import type { BOMSummary } from './bom.models';
import { bomPerfMark, bomPerfMeasure } from './bom-perf';

export interface WestminsterWorkerInitResult {
  itemCount: number;
  workPackages: WorkPackage[];
  assemblies: BOMAssembly[];
  spools: Spool[];
}

/**
 * Web Worker–backed Westminster BOM query engine: parse + filter + sort + page off the main thread.
 */
@Injectable({ providedIn: 'root' })
export class BomQueryWorkerService {
  /** True after worker successfully parsed the Westminster JSON for this session. */
  readonly workerReady = signal(false);

  private worker: Worker | null = null;
  private reqId = 0;
  private readonly pending = new Map<
    number,
    { resolve: (v: unknown) => void; reject: (e: Error) => void }
  >();

  /** Same model id as BomDataService cache key */
  private activeModelId: string | null = null;

  private createWorker(): Worker {
    return new Worker(new URL('./workers/bom-query.worker.ts', import.meta.url), { type: 'module' });
  }

  private attachHandlers(w: Worker): void {
    w.onmessage = (ev: MessageEvent) => {
      const data = ev.data as { type: string; id: number; error?: string };
      const pending = this.pending.get(data.id);
      if (!pending) {
        return;
      }
      this.pending.delete(data.id);
      if (data.type === 'error') {
        pending.reject(new Error(data.error ?? 'BOM worker error'));
        return;
      }
      pending.resolve(data);
    };
    w.onmessageerror = (e) => {
      if (isDevMode()) {
        // eslint-disable-next-line no-console -- diagnostics
        console.error('[BOM worker] messageerror', e);
      }
    };
  }

  private post<T>(msg: Record<string, unknown>): Promise<T> {
    if (!this.worker) {
      return Promise.reject(new Error('BOM worker not started'));
    }
    const id = ++this.reqId;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, {
        resolve: (v: unknown) => resolve(v as T),
        reject,
      });
      this.worker!.postMessage({ ...msg, id });
    });
  }

  /**
   * Parse + index Westminster JSON in a worker. Safe to call once per session per model.
   */
  async initWestminsterFromJsonText(jsonText: string): Promise<WestminsterWorkerInitResult> {
    this.terminate();
    bomPerfMark('worker-init-start');
    this.worker = this.createWorker();
    this.attachHandlers(this.worker);
    this.activeModelId = WESTMINSTER_PIPE_DEMO_MODEL_ID;

    try {
      const res = (await this.post<Record<string, unknown>>({
        type: 'init',
        jsonText,
      })) as Record<string, unknown>;
      if (res.type !== 'initDone') {
        throw new Error('Unexpected worker response');
      }
      const meta: WestminsterWorkerInitResult = {
        itemCount: res.itemCount as number,
        workPackages: res.workPackages as WorkPackage[],
        assemblies: res.assemblies as BOMAssembly[],
        spools: res.spools as Spool[],
      };
      this.workerReady.set(true);
      bomPerfMark('worker-init-end');
      bomPerfMeasure('worker.init', 'worker-init-start', 'worker-init-end');
      return meta;
    } catch (e) {
      this.terminate();
      throw e;
    }
  }

  isWestminsterActive(): boolean {
    return this.workerReady() && this.activeModelId === WESTMINSTER_PIPE_DEMO_MODEL_ID;
  }

  terminate(): void {
    this.workerReady.set(false);
    this.activeModelId = null;
    for (const [, p] of this.pending) {
      p.reject(new Error('BOM worker terminated'));
    }
    this.pending.clear();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  async queryPage(filter: BomQueryFilterPack, loadOptions: LoadOptions<BOMItem>): Promise<{ data: BOMItem[]; totalCount: number }> {
    bomPerfMark('worker-query-start');
    const load: BomWorkerLoadOptions = {
      skip: loadOptions.skip,
      take: loadOptions.take,
      sort: normalizeSort(loadOptions.sort),
    };
    const raw = (await this.post<Record<string, unknown>>({
      type: 'query',
      filter,
      load,
    })) as { type: string; data: BOMItem[]; totalCount: number };
    bomPerfMark('worker-query-end');
    bomPerfMeasure('worker.query', 'worker-query-start', 'worker-query-end');
    return { data: raw.data, totalCount: raw.totalCount };
  }

  async queryAllFiltered(
    filter: BomQueryFilterPack,
    sort?: Array<{ selector: string; desc?: boolean }>,
  ): Promise<{ data: BOMItem[]; totalCount: number }> {
    bomPerfMark('worker-queryAll-start');
    const raw = (await this.post<Record<string, unknown>>({
      type: 'queryAll',
      filter,
      load: sort ? { sort } : {},
    })) as { type: string; json: string; totalCount: number };
    bomPerfMark('worker-queryAll-transfer');
    bomPerfMeasure('worker.queryAll.transfer', 'worker-queryAll-start', 'worker-queryAll-transfer');
    // #region agent log
    const _parseT0 = performance.now();
    // #endregion
    const data = JSON.parse(raw.json) as BOMItem[];
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b996a4f4-2fb1-4f10-849a-1408a8993f8a',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'25fab8'},body:JSON.stringify({sessionId:'25fab8',location:'bom-query-worker.service.ts:queryAllFiltered',message:'JSON.parse completed',data:{jsonLen:raw.json.length,rowCount:data.length,elapsedMs:performance.now()-_parseT0},timestamp:Date.now(),hypothesisId:'B3'})}).catch(()=>{});
    // #endregion
    bomPerfMark('worker-queryAll-end');
    bomPerfMeasure('worker.queryAll.parse', 'worker-queryAll-transfer', 'worker-queryAll-end');
    return { data, totalCount: raw.totalCount };
  }

  async getSummary(filter: BomQueryFilterPack): Promise<BOMSummary> {
    const raw = (await this.post<Record<string, unknown>>({
      type: 'summary',
      filter,
    })) as { type: string; summary: BOMSummary };
    return raw.summary;
  }

  async resolveItemsByElementIds(elementIds: string[]): Promise<BOMItem[]> {
    if (elementIds.length === 0) return [];
    const raw = (await this.post<Record<string, unknown>>({
      type: 'resolveElements',
      elementIds,
    })) as { type: string; items: BOMItem[] };
    return raw.items ?? [];
  }

  async getByKey(key: string): Promise<BOMItem | undefined> {
    const raw = (await this.post<Record<string, unknown>>({
      type: 'getByKey',
      key,
    })) as { type: string; item: BOMItem | null };
    return raw.item ?? undefined;
  }

  async exportFilteredCsv(filter: BomQueryFilterPack): Promise<string> {
    const raw = (await this.post<Record<string, unknown>>({
      type: 'exportCsv',
      filter,
    })) as { type: string; csv: string };
    return raw.csv;
  }
}

function normalizeSort(sort: LoadOptions<BOMItem>['sort']): BomWorkerLoadOptions['sort'] {
  if (!sort) return undefined;
  const arr = Array.isArray(sort) ? sort : [sort];
  const out: Array<{ selector: string; desc?: boolean }> = [];
  for (const s of arr) {
    if (s == null) continue;
    if (typeof s === 'string') {
      out.push({ selector: s, desc: false });
    } else if (typeof s === 'object' && 'selector' in s) {
      const o = s as { selector: string | ((row: BOMItem) => unknown); desc?: boolean };
      if (typeof o.selector === 'string') {
        out.push({ selector: o.selector, desc: Boolean(o.desc) });
      }
    }
  }
  return out.length ? out : undefined;
}
