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
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class EstimateAssembliesDataSourceBuilderService {
  private dataSource!: DataSource;
  private readonly httpClient = inject(HttpClient);
  private readonly estimatesApi = inject(EstimatesApi);
  private estimateLineItemBaseURI = inject(ESTIMATE_LINE_ITEM_BASE_URI);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
  /**
   * Builds a DevExtreme `DataSource` for custom assemblies scoped to an estimate.
   *
   * - Loads from `/v1/{estimateId}/assemblies`, filtered to `Catalog.EstimateAssembly`
   * - Updates via `/v1/{estimateId}/assemblies`
   *
   * @returns A new `DataSource` instance. Call this once per grid initialisation.
   */
  getDataSource() {
    const customStore = new CustomStore({
      key: 'id',
      load: (dxLoadOptions: LoadOptions) => {
        return this.loadAssemblies(this.estimatesApi.selectedEstimateId(), dxLoadOptions).catch((e) => {
          this.toastService.error(e.message);
          throw new Error(e.message);
        });
      },
      update: (key: { itemId: string; sizeString: string }, values: Record<string, any>) => {
        const updateField = Object.keys(values)[0];
        const updateValue = values[updateField];
        return this.updateAssembly(this.estimatesApi.selectedEstimateId(), key.itemId, updateField, updateValue).catch(
          (e) => {
            this.toastService.error(this.translocoService.translate(`${featureScopeName}.changeNotSavedMessage`));
            throw new Error(e.message);
          }
        );
      },
    });

    this.dataSource = new DataSource({
      store: customStore,
      filter: ['catalog', '=', Catalog.EstimateAssembly],
    });
    return this.dataSource;
  }

  private updateAssembly(estimateId: string, itemId: string, field: string, value: any): Promise<any> {
    const url = `${this.estimateLineItemBaseURI}/v1/${estimateId}/assemblies/properties`;
    const payload = { itemId, [field]: value };
    return firstValueFrom(this.httpClient.put(url, payload));
  }

  private loadAssemblies(estimateId: string, dxLoadOptions: LoadOptions): Promise<any> {
    const dxParams = buildDxQueryParams(dxLoadOptions);
    const url = `${this.estimateLineItemBaseURI}/v1/${estimateId}/assemblies`;
    return firstValueFrom(this.httpClient.get<any>(url, { params: dxParams }));
  }
}
