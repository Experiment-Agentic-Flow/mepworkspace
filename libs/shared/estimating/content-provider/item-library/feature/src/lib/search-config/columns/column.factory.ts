import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  static columns = [
    createColumnOptions({
      dataField: 'itemProps.catalogNumber',
      caption: 'catalogNumber',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'description',
      caption: 'description',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.size',
      caption: 'size',
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.material',
      caption: 'material',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.itemType',
      caption: 'itemType',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.manufacturer',
      caption: 'manufacturer',
      allowFiltering: true,
      allowSearch: true,
    }),
    createColumnOptions({
      dataField: 'itemProps.unitPrice',
      caption: 'price',
      cellTemplate: 'precisionTwoCell',
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
    }),
    createColumnOptions({
      dataField: 'itemProps.laborHours',
      caption: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    }),
    createColumnOptions({
      dataField: 'itemProps.priceQuantity',
      caption: 'priceQuantity',
    }),
    createColumnOptions({
      dataField: 'itemProps.laborQuantity',
      caption: 'laborQuantity'
    }),
  ];

  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(): Observable<Array<MEPColumnOptions>> {
    const providerColumns = ColumnFactory.columns;

    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.caption}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }
}
