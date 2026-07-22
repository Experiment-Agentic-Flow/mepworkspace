import { HttpClient } from '@angular/common/http';
import { Injectable, inject, isDevMode } from '@angular/core';
import { Observable, of, take } from 'rxjs';
import { catchError, finalize, map, shareReplay, switchMap, tap } from 'rxjs/operators';
import { ModelClassificationService } from '@hcworkspace/fabui-design/shared/data-access';

import { BOMAssembly, BOMItem, Spool, WorkPackage } from './bom.models';
import { getMockBOMData } from './bom-mock-database';
import { BomQueryWorkerService } from './bom-query-worker.service';
import { WESTMINSTER_PIPE_DEMO_MODEL_ID } from './bom-westminster.constants';

export { WESTMINSTER_PIPE_DEMO_MODEL_ID } from './bom-westminster.constants';

export interface BomDataPayload {
  items: BOMItem[];
  workPackages: WorkPackage[];
  assemblies: BOMAssembly[];
  spools: Spool[];
  /** When true, rows live only in `BomQueryWorkerService`; `items` is empty. */
  workerBacked?: boolean;
  totalItemCount?: number;
}

/** Options for {@link BomDataService.loadBomPayload}. */
export interface LoadBomPayloadOptions {
  /**
   * When true (e.g. detached BOM window), load the full Westminster schedule from `/assets`
   * even if `ViewerModelLoadingService` has no models — the popup has its own Angular instance
   * and never sees the main window's loaded models.
   */
  preferFullWestminsterAsset?: boolean;
}

/**
 * Loads full Westminster Pipe Demo BOM from `/assets/bom/{modelId}-bom.json` when the viewer has
 * that model loaded; otherwise returns the static 40-row mock from `getMockBOMData()`.
 */
@Injectable({ providedIn: 'root' })
export class BomDataService {
  private readonly http = inject(HttpClient);
  private readonly bomWorker = inject(BomQueryWorkerService);
  private readonly modelClassification = inject(ModelClassificationService);
  private readonly cache = new Map<string, BomDataPayload>();

  /** In-flight Westminster fetch so prefetch + BOM panel do not double-download. */
  private westminsterLoad$: Observable<BomDataPayload> | null = null;

  /** Returns the normalized Westminster BOM if it was already loaded this session. */
  getCachedWestminsterPayload(): BomDataPayload | undefined {
    return this.cache.get(WESTMINSTER_PIPE_DEMO_MODEL_ID);
  }

  /** True when the full Westminster asset is in memory (same tab session). */
  isWestminsterBomCached(): boolean {
    return this.cache.has(WESTMINSTER_PIPE_DEMO_MODEL_ID);
  }

  /** Clears the in-memory Westminster payload so the next load re-fetches from `/assets`. */
  clearWestminsterCache(): void {
    this.cache.delete(WESTMINSTER_PIPE_DEMO_MODEL_ID);
    this.westminsterLoad$ = null;
    this.bomWorker.terminate();
  }

  /**
   * Warm the cache in the background after a model is loaded (BOM panel may open later).
   * No-op if already cached or no models registered.
   */
  prefetchWestminsterBomIfNeeded(loadedModels: { modelId: string; modelName: string }[]): void {
    const projectId = this.modelClassification.getProjectId();
    const corsaWestminster = loadedModels.some((m) =>
      this.modelClassification.isWestminsterCorsaModel(projectId, m.modelId, m.modelName)
    );
    if (!corsaWestminster) {
      return;
    }
    if (this.cache.has(WESTMINSTER_PIPE_DEMO_MODEL_ID)) {
      return;
    }
    this.loadBomPayload(loadedModels)
      .pipe(take(1))
      .subscribe({ error: () => undefined });
  }

  /**
   * @param loadedModels Models currently registered in `ViewerModelLoadingService`.
   * Loads the full Westminster JSON when a matching model is loaded, or when
   * `preferFullWestminsterAsset` is set (detached BOM window). Falls back to the
   * 40-row mock when the HTTP fetch 404s or when no model is loaded and full asset is not requested.
   */
  loadBomPayload(
    loadedModels: { modelId: string; modelName: string }[],
    options?: LoadBomPayloadOptions
  ): Observable<BomDataPayload> {
    const preferFull = options?.preferFullWestminsterAsset === true;
    const projectId = this.modelClassification.getProjectId();
    const hasCorsaWestminsterLoaded = loadedModels.some((m) =>
      this.modelClassification.isWestminsterCorsaModel(projectId, m.modelId, m.modelName)
    );
    const cached = this.cache.get(WESTMINSTER_PIPE_DEMO_MODEL_ID);
    if (cached) {
      return of(cached);
    }
    if (!preferFull && !hasCorsaWestminsterLoaded) {
      return of(getMockBOMData());
    }
    if (this.westminsterLoad$) {
      return this.westminsterLoad$;
    }
    const url = `assets/bom/${WESTMINSTER_PIPE_DEMO_MODEL_ID}-bom.json`;
    const t0 = performance.now();
    this.westminsterLoad$ = this.http.get(url, { responseType: 'text' }).pipe(
      switchMap((text) =>
        this.initWestminsterInWorkerAfterPaint(text).pipe(
          tap(() => {
            if (isDevMode()) {
              // eslint-disable-next-line no-console -- perf diagnostics (dev only)
              console.debug(`[BOM] Westminster worker ready: ${Math.round(performance.now() - t0)}ms`);
            }
          })
        )
      ),
      map((payload) => {
        this.cache.set(WESTMINSTER_PIPE_DEMO_MODEL_ID, payload);
        return payload;
      }),
      catchError(() => of(getMockBOMData())),
      finalize(() => {
        this.westminsterLoad$ = null;
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    return this.westminsterLoad$;
  }

  /**
   * Defers worker init to the next macrotask so the loading placeholder can paint; parse + index run off the main thread.
   */
  private initWestminsterInWorkerAfterPaint(text: string): Observable<BomDataPayload> {
    return new Observable<BomDataPayload>((subscriber) => {
      const timerId = window.setTimeout(() => {
        void this.bomWorker.initWestminsterFromJsonText(text).then(
          (meta) => {
            subscriber.next({
              items: [],
              workPackages: meta.workPackages,
              assemblies: meta.assemblies,
              spools: meta.spools,
              workerBacked: true,
              totalItemCount: meta.itemCount,
            });
            subscriber.complete();
          },
          (err: unknown) => {
            subscriber.error(err);
          }
        );
      }, 0);
      return () => clearTimeout(timerId);
    });
  }
}
