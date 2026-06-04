import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { buildDxQueryParams } from '@hcworkspace/hcui/takeoff/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LoadOptions } from 'devextreme/data';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { firstValueFrom, map, Subject, takeUntil } from 'rxjs';

interface PartSearchResponse {
  data?: any[];
  totalCount?: number;
}

@Injectable()
export class BomPartsDataSourceBuilderService {
  private dataSource!: DataSource;
  private activeLoadCancellation$: Subject<void> | null = null;
  private readonly httpClient = inject(HttpClient);
  private readonly corsaApiBaseURI = inject(API_SERVICE_BASE_URI);
  private readonly toastService = inject(MepToastService);
  /**
   * Tracks BOM item IDs seen across virtual-scroll pages to suppress cross-page duplicates
   * that Corsa's paginated grouped-search occasionally returns at page boundaries.
   * Reset whenever a fresh load begins (skip === 0) or a new data source is created.
   */
  private seenBomIds = new Set<string>();

  /**
   * Builds a DevExtreme `DataSource` for BOM parts.
   * @returns A new `DataSource` instance. Call this once per grid initialization.
   */
  getDataSource(projectId: string | undefined, modelId: string | undefined): DataSource {
    this.seenBomIds = new Set<string>();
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
      ...(projectId && { projectid: projectId }),
      ...(modelId && { modelid: modelId }),
    };
    const url = `${this.corsaApiBaseURI}/part/search`;
    const isGroupedRequest = this.isGroupedLoadRequest(dxLoadOptions);

    return firstValueFrom(
      this.httpClient.get<PartSearchResponse>(url, { params }).pipe(
        takeUntil(this.activeLoadCancellation$),
        map((response) => {
          if (isGroupedRequest) {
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
          }

          const parts = Array.isArray(response?.data) ? response.data : [];
          // Reset the cross-page dedup set on the first page of every load
          // (new filter/sort/refresh triggers skip=0 or undefined).
          if (!dxLoadOptions.skip) {
            this.seenBomIds = new Set<string>();
          }
          // Corsa's paginated grouped-search can return the same group at page boundaries.
          // Filter those out here to prevent DevExtreme E1040 duplicate-key errors.
          const uniqueParts = parts.filter((part: any) => {
            if (this.seenBomIds.has(part.id)) return false;
            this.seenBomIds.add(part.id);
            return true;
          });
          return {
            data: uniqueParts.map((part: any) => this.mapPartToBOMItem(part)),
            totalCount: response?.totalCount ?? 0,
          };
        })
      ),
      { defaultValue: this.createCanceledLoadResult(dxLoadOptions) }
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
