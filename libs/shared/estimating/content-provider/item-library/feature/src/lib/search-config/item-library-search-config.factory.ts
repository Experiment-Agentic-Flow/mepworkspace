import { Inject, Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, switchMap, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ListManagementSearchAdapterFactory } from '@hcworkspace/shared/content/list-management/data-access';
import { ITEM_LIBRARY_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/item-library/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { FeatureFlags } from '../utils/flags';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchConfigFactory {
  private translationScope: ProviderScope | undefined;
  private readonly ITEM_LIBRARY_CATEGORY = 'Estimating:ItemLibrary';
  private featureFlagMultipleLaborColumns = false;
  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private listManagementSearchAdapterFactory: ListManagementSearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private estimateApi: EstimatesApi,
    private licenseApi: LicenseApi,
    private regionService: RegionService
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
    this.licenseApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns).pipe(take(1)).subscribe(featureFlagMultipleLabor => {
      this.featureFlagMultipleLaborColumns = featureFlagMultipleLabor;
    })
  }

  getSearchConfig(region:string = '', sourceFilters: string[] = []): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.estimateApi.selectedEstimate$.pipe(switchMap(selectedEstimate => {
        if (this.featureFlagMultipleLaborColumns) {
          //TODO HON-27772 - After the FF is removed move this method will be called and renamed  
          return this.columnFactory.getColumns(selectedEstimate.laborUnits)
        } else {
          return this.columnFactory.getColumns(LaborUnits.TrimbleLabor);
        }
      }), take(1)),
    ]).pipe(
      map(([providerName, columns]) => {
        const listCategories = [this.ITEM_LIBRARY_CATEGORY];
        const searchFields = columns.filter((x) => x.allowSearch).map((x) => x.dataField);
        const searchAdapter = this.listManagementSearchAdapterFactory.createAdapter(
          listCategories,
          sourceFilters,
          searchFields
        );
        searchAdapter.keywordSearchSupported = true;
        const currencySymbol = this.regionService.getCurrencySymbolBasedOnRegion(region);

        const config = {
          searchAdapter: searchAdapter,
          providerName,
          providerKey: ITEM_LIBRARY_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns, currencySymbol }),
              },
            },
          },
        } as ContentSearchProviderConfig;

        return config;
      }),
      take(1)
    );
    return config$;
  }
}
