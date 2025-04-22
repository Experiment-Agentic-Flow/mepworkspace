import { Inject, Injectable, Signal } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../topaz-component-flags';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;

  readonly newTopazResultsFilterEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_FilterTopazResults);

  constructor(
    private translocoService: TranslocoService, 
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(): Observable<MEPColumnOptions[]> {
    const columns = [
      createColumnOptions({
        dataField: 'catalogNumber',
      }),
      createColumnOptions({
        dataField: 'itemDescription',
      }),
      createColumnOptions({
        dataField: 'size',
      }),
      createColumnOptions({
        dataField: 'itemType',
      }),
      createColumnOptions({
        dataField: 'installationType',
        customFilterKey: 'installType',
        allowFiltering: false,
      }),
      createColumnOptions({
        dataField: 'manufacturerName',
        customFilterKey: 'manufacturerName', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: this.newTopazResultsFilterEnabled(),
      }),
      createColumnOptions({
        dataField: 'material',
      }),
      createColumnOptions({
        dataField: 'color',
      }),
      createColumnOptions({
        dataField: 'finish',
      }),
      createColumnOptions({
        dataField: 'unitPrice',
        alignment: 'right',
        cellTemplate: 'precisionTwoCell',
        headerCellTemplate: 'currencyHeaderCell',
      }),
      createColumnOptions({
        dataField: 'laborHours',
        cellTemplate: 'precisionThreeCell',
      }),
      createColumnOptions({
        dataField: 'priceQuantity',
      }),
    ];

    const translatedColumns = columns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }
}
