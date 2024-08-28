import { Inject, Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ListManagementSearchAdapterFactory } from '@hcworkspace/shared/content/list-management/data-access';
import { ITEM_LIBRARY_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/item-library/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../utils/flags';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchConfigFactory {
  private translationScope: ProviderScope | undefined;
  private featureMultipleLaborColumns = false;
  private readonly ITEM_LIBRARY_CATEGORY = 'Estimating:ItemLibrary';
  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private listManagementSearchAdapterFactory: ListManagementSearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private featureFlagsApi: FeatureFlagsApi,
    private regionService: RegionService
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
    this.featureFlagsApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_MultipleLaborColumns)
      .subscribe((featureMultiLaborColumns) => {
        this.featureMultipleLaborColumns = featureMultiLaborColumns;
      });
  }

  getSearchConfig(region: string = '', laborUnit: LaborUnits = LaborUnits.TrimbleLabor, sourceFilters: string[] = []): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      //TODO HON-27772 - After the FF is removed move this method will be called with selectedEstimate.laborUnits
      this.columnFactory.getColumns(this.featureMultipleLaborColumns ? laborUnit : LaborUnits.TrimbleLabor)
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