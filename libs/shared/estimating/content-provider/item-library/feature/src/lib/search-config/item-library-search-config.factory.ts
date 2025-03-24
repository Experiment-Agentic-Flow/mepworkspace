import { Inject, Injectable, Signal } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  amberCellNotificationOption,
  createExtensionMethods,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ListManagementSearchAdapterFactory } from '@hcworkspace/shared/content/list-management/data-access';
import { ITEM_LIBRARY_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/item-library/model';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Column } from 'devextreme/ui/data_grid';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../item-library-flags';

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchConfigFactory {
  private translationScope: ProviderScope | undefined;
  private readonly ITEM_LIBRARY_CATEGORY = 'Estimating:ItemLibrary';
  private readonly featureMigrateLegacyItems: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_MigrateLegacyItems
  );
  private readonly featureUserDefinedOrder: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_UserDefinedOrder
  );

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private listManagementSearchAdapterFactory: ListManagementSearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private regionService: RegionService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(
    region: string = '',
    laborUnit: LaborUnits = LaborUnits.TrimbleLabor,
    sourceFilters: string[] = []
  ): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(laborUnit),
    ]).pipe(
      map(([providerName, columns]) => {
        const listCategories = [this.ITEM_LIBRARY_CATEGORY];
        const searchFields = columns.filter((x) => x.allowSearch).map((x) => x.dataField);
        const searchAdapter = this.listManagementSearchAdapterFactory.createAdapter(
          listCategories,
          sourceFilters,
          searchFields,
          this.featureUserDefinedOrder() ? 'orderKey' : null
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
                gridOptions: createGridOptions({
                  columns,
                  currencySymbol,
                  extensionMethods: createExtensionMethods({
                    showCellNotification: this.showSanitizedDataCellNotification,
                  }),
                }),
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

  private showSanitizedDataCellNotification = (cell: { data?: any; column?: Column }) => {
    if (!this.featureMigrateLegacyItems()) {
      return;
    }

    if (Object.keys(cell.data.sanitizedProps || {}).length > 0) {
      const propertyName = cell.column.dataField.replace('itemProps.', '');

      if (cell.data.sanitizedProps.hasOwnProperty(propertyName) && cell.data.sanitizedProps[propertyName]) {
        var notification = amberCellNotificationOption();
        notification.visible = true;
        cell.column.cellTemplate = 'sanitizedDataCell';
        notification.tooltip = this.translocoService.translate(`${featureScopeName}.columns.sanitizedDataTooltip`);
        return notification;
      }
    }
  };
}
