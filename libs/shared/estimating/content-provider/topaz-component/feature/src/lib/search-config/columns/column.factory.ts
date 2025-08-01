import { Inject, Injectable, Signal } from '@angular/core';
import { TimeFormattedTooltipCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/directives';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../topaz-component-flags';
import { featureScopeName } from '../../transloco.scope';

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
        customFilterKey: 'componentName', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: this.newTopazResultsFilterEnabled(),
      }),
      createColumnOptions({
        dataField: 'itemType',
        customFilterKey: 'productType', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: this.newTopazResultsFilterEnabled(),
      }),
      createColumnOptions({
        dataField: 'installationType',
        customFilterKey: 'installType',
        allowFiltering: this.newTopazResultsFilterEnabled(),
      }),
      createColumnOptions({
        dataField: 'manufacturerName',
        customFilterKey: 'manufacturerName', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: this.newTopazResultsFilterEnabled(),
      }),
      createColumnOptions({
        dataField: 'material',
        customFilterKey: 'material', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: this.newTopazResultsFilterEnabled(),
      }),
      createColumnOptions({
        dataField: 'color',
        customFilterKey: 'color', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: this.newTopazResultsFilterEnabled(),
      }),
      createColumnOptions({
        dataField: 'finish',
        customFilterKey: 'finish', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: this.newTopazResultsFilterEnabled(),
      }),
      createColumnOptions({
        dataField: 'unitPrice',
        dataType: 'number',
        alignment: 'right',
        cellTemplate: 'precisionTwoCell',
        headerCellTemplate: 'currencyHeaderCell',
      }),
      createColumnOptions({
        dataField: 'laborHours',
        dataType: 'number',
        customCellTemplate: {
          templateName: 'mepTimeFormattedTooltip',
          component: TimeFormattedTooltipCellTemplateComponent
        },
      }),
      createColumnOptions({
        dataField: 'priceQuantity',
        dataType: 'number',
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
