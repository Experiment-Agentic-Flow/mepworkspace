import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/viewer3D/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { buildDxQueryParams } from '@hcworkspace/hcui/takeoff/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LoadOptions } from 'devextreme/data';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { firstValueFrom, forkJoin, map, Observable, of, Subject, switchMap, takeUntil } from 'rxjs';

interface PartSearchResponse {
  data?: any[];
  totalCount?: number;
}

/**
 * Maps DevExtreme column `dataField` names (camelCase, as used in the template) to the
 * lowercase Corsa field names accepted by the grouped-search endpoint.
 */
const DX_TO_CORSA: Readonly<Record<string, string>> = {
  productName: 'productname',
  domain: 'domain',
  category: 'category',
  partType: 'parttype',
  size: 'size',
};

@Injectable()
export class BomPartsDataSourceBuilderService {
  private dataSource!: DataSource;
  private activeLoadCancellation$: Subject<void> | null = null;
  private readonly httpClient = inject(HttpClient);
  private readonly corsaApiBaseURI = inject(API_SERVICE_BASE_URI);
  private readonly toastService = inject(MepToastService);
  /**
   * Client-side cache of all flat BOM items fetched from Corsa for the current load.
   * Populated on the first DX page request (skip absent or 0) by fetching the full
   * dataset at once (pageSize=500 per Corsa page, additional pages when total > 500)
   * and deduplicating across all pages. Subsequent virtual-scroll pages are served as
   * exact slices of the cache, guaranteeing full-length pages and preventing E1040
   * duplicate-key errors. Reset to null when a new data source is created.
   */
  private flatBomCache: any[] | null = null;

  /**
   * The Corsa field names to pass to the grouped-search `groupBy` for BOM quantity
   * computation. Derived from whichever BOM columns are currently visible or grouped
   * in the DevExtreme grid. `null` means "use the interceptor's built-in default list".
   */
  private activeBomGroupFields: string[] | null = null;
  private activeSearchPattern: string | null = null;

  /**
   * Updates the set of Corsa fields used to group parts for BOM quantity computation,
   * derived from the DevExtreme grid's currently visible and/or DX-grouped columns.
   *
   * Call this whenever column visibility or grouping changes. Pass DX `dataField` names
   * (camelCase); they will be mapped to the lowercase Corsa field names. Unknown DX
   * fields are silently ignored. If the mapped list is empty, the field is reset to
   * `null` so the interceptor falls back to its own default.
   *
   * Calling this method invalidates the flat BOM cache and triggers a datasource reload.
   */
  setBomGroupColumns(dxFields: string[]): void {
    const corsaFields = dxFields.map((f) => DX_TO_CORSA[f]).filter(Boolean);
    this.activeBomGroupFields = corsaFields.length > 0 ? corsaFields : null;
    this.flatBomCache = null;
    this.dataSource?.reload();
  }

  /**
   * Updates the toolbar search pattern used for Corsa keyword search.
   * Empty/whitespace-only values clear the active keyword search.
   */
  setSearchPattern(searchPattern: string | undefined): void {
    const normalized = searchPattern?.trim() ? searchPattern.trim() : null;
    if (this.activeSearchPattern === normalized) return;

    this.activeSearchPattern = normalized;
    this.flatBomCache = null;
    this.dataSource?.reload();
  }

  /**
   * Builds a DevExtreme `DataSource` for BOM parts.
   * @returns A new `DataSource` instance. Call this once per grid initialization.
   */
  getDataSource(projectId: string | undefined, modelId: string | undefined, searchPattern?: string): DataSource {
    this.flatBomCache = null;
    this.activeSearchPattern = searchPattern?.trim() ? searchPattern.trim() : null;
    const customStore = new CustomStore({
      key: 'id',
      load: (dxLoadOptions: LoadOptions) => {
        return this.loadComponents(projectId, modelId, dxLoadOptions).catch((e) => {
          this.toastService.error(e.message);
          throw new Error(e.message);
        });
      },
    });

    this.dataSource = new DataSource({
      store: customStore,
      reshapeOnPush: true,
    });
    return this.dataSource;
  }

  private loadComponents(
    projectId: string | undefined,
    modelId: string | undefined,
    dxLoadOptions: LoadOptions
  ): Promise<any> {
    this.activeLoadCancellation$?.next();
    this.activeLoadCancellation$?.complete();
    this.activeLoadCancellation$ = new Subject<void>();

    const dxParams = buildDxQueryParams(dxLoadOptions);
    const params = {
      ...dxParams,
      bomgrouped: true,
      ...(this.activeSearchPattern && { searchpattern: this.activeSearchPattern }),
      ...(this.activeBomGroupFields && { bomgroupfields: this.activeBomGroupFields.join(',') }),
      ...(projectId && { projectid: projectId }),
      ...(modelId && { modelid: modelId }),
    };
    const url = `${this.corsaApiBaseURI}/part/search`;

    if (this.isGroupedLoadRequest(dxLoadOptions)) {
      return firstValueFrom(
        this.httpClient.get<PartSearchResponse>(url, { params }).pipe(
          takeUntil(this.activeLoadCancellation$),
          map((response) => {
            const groups = Array.isArray(response?.data) ? response.data : [];
            const totalCount = response?.totalCount ?? 0;
            return {
              data: groups.map((group: any) => ({
                ...group,
                items: this.mapGroupedItems(group.items),
              })),
              totalCount,
              groupCount: totalCount,
            };
          })
        ),
        { defaultValue: this.createCanceledLoadResult(dxLoadOptions) }
      );
    }

    // Flat (non-grouped) load.
    // On the first page of every flat load (skip absent or 0), fetch the entire BOM
    // dataset from Corsa at once (pageSize=500, extra requests when total > 500),
    // deduplicate, and cache. Subsequent virtual-scroll pages are served as exact slices
    // of the cache so every DX page is exactly the right length. This eliminates the
    // skeleton-row problem that arose from short pages caused by cross-page duplicate
    // filtering: Corsa occasionally returns the same item at page boundaries, and
    // filtering those duplicates mid-stream shortened the page DX received.
    const skip = dxLoadOptions.skip ?? 0;
    const take = typeof dxLoadOptions.take === 'number' ? dxLoadOptions.take : 20;

    if (!dxLoadOptions.skip) {
      return firstValueFrom(
        this.fetchAllFlatBomItems(url, params, this.activeLoadCancellation$).pipe(
          map((allParts) => {
            this.flatBomCache = allParts;
            return {
              data: allParts.slice(0, take).map((part: any) => this.mapPartToBOMItem(part)),
              totalCount: allParts.length,
            };
          })
        ),
        { defaultValue: this.createCanceledLoadResult(dxLoadOptions) }
      );
    }

    // Subsequent pages: serve exact slices from cache � no network request needed.
    const cache = this.flatBomCache ?? [];
    return Promise.resolve({
      data: cache.slice(skip, skip + take).map((part: any) => this.mapPartToBOMItem(part)),
      totalCount: cache.length,
    });
  }

  /**
   * Fetches the full flat BOM item list from Corsa in one or more requests of up to
   * 500 items each, merges all pages, and deduplicates by composite `part.id`.
   *
   * Using a full-dataset fetch ensures every DX virtual-scroll page receives exactly
   * the right number of items, preventing skeleton rows from short pages.
   */
  private fetchAllFlatBomItems(
    url: string,
    baseParams: Record<string, any>,
    cancellation$: Subject<void>
  ): Observable<any[]> {
    const firstPageParams = { ...baseParams, skip: 0, take: 500 };

    return this.httpClient.get<PartSearchResponse>(url, { params: firstPageParams }).pipe(
      takeUntil(cancellation$),
      switchMap((firstResponse) => {
        const firstPage: any[] = Array.isArray(firstResponse?.data) ? firstResponse.data : [];
        const totalCount = firstResponse?.totalCount ?? 0;

        if (totalCount <= 500) {
          return of(firstPage);
        }

        // Total exceeds one Corsa page: fetch the remaining pages in parallel.
        const additionalPageCount = Math.ceil((totalCount - 500) / 500);
        const additionalRequests = Array.from({ length: additionalPageCount }, (_, i) => {
          const pageParams = { ...baseParams, skip: (i + 1) * 500, take: 500 };
          return this.httpClient.get<PartSearchResponse>(url, { params: pageParams }).pipe(takeUntil(cancellation$));
        });

        return forkJoin(additionalRequests).pipe(
          map((responses) => {
            const allItems = [...firstPage];
            for (const response of responses) {
              allItems.push(...(Array.isArray(response?.data) ? response.data : []));
            }
            return allItems;
          })
        );
      }),
      map((allItems) => {
        // Deduplicate by composite id across all fetched pages.
        const seen = new Set<string>();
        return allItems.filter((part: any) => {
          if (seen.has(part.id)) return false;
          seen.add(part.id);
          return true;
        });
      })
    );
  }

  private isGroupedLoadRequest(dxLoadOptions: LoadOptions): boolean {
    return Array.isArray(dxLoadOptions.group) && dxLoadOptions.group.length > 0;
  }

  private createCanceledLoadResult(dxLoadOptions: LoadOptions): {
    data: any[];
    totalCount: number;
    groupCount?: number;
  } {
    if (this.isGroupedLoadRequest(dxLoadOptions)) {
      return {
        data: [],
        totalCount: 0,
        groupCount: 0,
      };
    }

    return {
      data: [],
      totalCount: 0,
    };
  }

  private mapGroupedItems(items: any[] | null | undefined): any[] | null {
    if (items == null) return null;
    if (items.length === 0) return [];
    if ('key' in items[0]) {
      return items.map((group: any) => ({
        ...group,
        items: this.mapGroupedItems(group.items),
      }));
    }
    return items.map((part: any) => this.mapPartToBOMItem(part));
  }

  private mapPartToBOMItem(part: any): BOMItem {
    const qty = part.quantity ?? 0;
    const wgt = part.data.weight ?? 0;
    return {
      id: part.id,
      partId: part.partId,
      productName: part.data.productName,
      domain: part.data.domain,
      category: part.data.category,
      partType: part.data.partType,
      size: part.data.size,
      quantity: qty,
      length: part.data.length,
      weight: wgt,
      totalWeight: wgt * qty,
      status: '',
    };
  }
}
