import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { buildDxQueryParams } from '@hcworkspace/hcui/takeoff/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LoadOptions } from 'devextreme/data';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { firstValueFrom, map, tap } from 'rxjs';

@Injectable()
export class BomPartsDataSourceBuilderService {
  private dataSource!: DataSource;
  private readonly httpClient = inject(HttpClient);
  private readonly corsaApiBaseURI = inject(API_SERVICE_BASE_URI);
  private readonly toastService = inject(MepToastService);

  /**
   * Builds a DevExtreme `DataSource` for BOM parts.
   * @returns A new `DataSource` instance. Call this once per grid initialization.
   */
  getDataSource(projectId: string | undefined, modelId: string | undefined): DataSource {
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
    const dxParams = buildDxQueryParams(dxLoadOptions);
    const params = {
      ...dxParams,
      ...(projectId && { projectid: projectId }),
      ...(modelId && { modelid: modelId }),
    };
    const url = `${this.corsaApiBaseURI}/part/search`;
    console.log('\nLoading BOM parts with DevExtreme load options:', dxLoadOptions); //!MW!
    console.log('Translated to API request with URL:', url, 'and params:', params); //!MW!
    return firstValueFrom(
      this.httpClient.get<any>(url, { params }).pipe(
        tap((response) => console.log('API response received for BOM parts:', response)), //!MW!
        map((response) => {
          const isGrouped =
            Array.isArray(response.data) &&
            response.data.length > 0 &&
            'key' in response.data[0] &&
            'items' in response.data[0];

          if (isGrouped) {
            return {
              data: response.data.map((group: any) => ({
                ...group,
                items: this.mapGroupedItems(group.items),
              })),
              totalCount: response.totalCount,
              groupCount: response.totalCount,
            };
          }

          return {
            data: response.data.map((part: any) => this.mapPartToBOMItem(part)),
            totalCount: response.totalCount,
          };
        })
      )
    );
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
    return {
      id: part.id,
      partId: part.partId, //!MW! TODO: Drop this eventually
      productName: part.data.productName,
      domain: part.data.domain,
      category: part.data.category,
      partType: part.data.partType,
      quantity: 1,
      length: part.data.length,
      totalWeight: part.data.weight,
      status: '',
      size: part.data.size,
      weight: part.data.weight,
    };
  }
}
