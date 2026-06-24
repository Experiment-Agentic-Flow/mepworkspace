import { Inject, Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { LaborHoursCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/content';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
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
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'itemType',
        customFilterKey: 'productType', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'installationType',
        customFilterKey: 'installType',
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'manufacturerName',
        customFilterKey: 'manufacturerName', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'material',
        customFilterKey: 'material', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'color',
        customFilterKey: 'color', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'finish',
        customFilterKey: 'finish', //Required for custom filtering, this is the filterkey returned from topaz and can be different to the datafield name
        allowFiltering: true,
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
          templateName: 'mepLaborHoursCell',
          component: LaborHoursCellTemplateComponent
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
