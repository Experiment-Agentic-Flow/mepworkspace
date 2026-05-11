import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import { buildDxQueryParams } from '@hcworkspace/hcui/takeoff/shared/util';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { LoadOptions } from 'devextreme/data';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { firstValueFrom } from 'rxjs';
import { featureScopeName } from '../transloco.scope';

@Injectable()
export class CustomItemDataSourceBuilderService {
  private dataSource!: DataSource;
  private readonly httpClient = inject(HttpClient);
  private readonly estimatesApi = inject(EstimatesApi);
  private estimateLineItemBaseURI = inject(ESTIMATE_LINE_ITEM_BASE_URI);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
  /**
   * Builds a DevExtreme `DataSource` for custom estimate line items.
   *
   * - Loads from `/v1/{estimateId}/components`, filtered to `ContentCatalog.Custom`
   * - Updates via `/v1/{estimateId}/components`, with dynamic endpoint resolution based on the updated field
   *
   * @returns A new `DataSource` instance. Call this once per grid initialisation.
   */
  getDataSource() {
    const customStore = new CustomStore({
      key: 'id',
      load: (dxLoadOptions: LoadOptions) => {
        return this.loadComponents(this.estimatesApi.selectedEstimateId(), dxLoadOptions).catch((e) => {
          this.toastService.error(e.message);
          throw new Error(e.message);
        });
      },
      update: (key: { itemId: string; sizeString: string }, values: Record<string, any>) => {
        const updateField = Object.keys(values)[0];
        const updateValue = values[updateField];
        return this.updateComponent(this.estimatesApi.selectedEstimateId(), key.itemId, updateField, updateValue).catch(
          (e) => {
            this.toastService.error(this.translocoService.translate(`${featureScopeName}.changeNotSavedMessage`));
            throw new Error(e.message);
          }
        );
      },
    });

    this.dataSource = new DataSource({
      store: customStore,
      filter: ['catalog', '=', ContentCatalog.Custom],
      reshapeOnPush: true,
    });
    return this.dataSource;
  }

  private updateComponent(estimateId: string, itemId: string, field: string, value: any): Promise<any> {
    const endpoint = this.resolveUpdateEndpoint(field);
    const url = `${this.estimateLineItemBaseURI}/v1/${estimateId}/components/${endpoint}`;
    const payload = { itemId, [field]: value };

    return firstValueFrom(this.httpClient.put(url, payload));
  }

  private loadComponents(estimateId: string, dxLoadOptions: LoadOptions): Promise<any> {
    const dxParams = buildDxQueryParams(dxLoadOptions);
    const url = `${this.estimateLineItemBaseURI}/v1/${estimateId}/components`;
    return firstValueFrom(this.httpClient.get<any>(url, { params: dxParams }));
  }

  private resolveUpdateEndpoint(field: string): string {
    switch (field) {
      case 'unitPrice':
      case 'priceQuantity':
        return 'pricing';
      case 'labor':
      case 'laborQuantity':
        return 'labor';
      default:
        return 'properties';
    }
  }
}
