import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  private isUKLicense: boolean;
  static columns = [
    createColumnOptions({
      dataField: 'catalogNumber',
    }),
    createColumnOptions({
      dataField: 'description',
    }),
    createColumnOptions({
      dataField: 'sizeString',
    }),
    createColumnOptions({
      dataField: 'material',
      allowFiltering: true,
    }),
    createColumnOptions({
      dataField: 'itemType',
      allowFiltering: true,
    }),
    createColumnOptions({
      dataField: 'manufacturer',
      allowFiltering: true,
    }),
    createColumnOptions({
      dataField: 'price',
      cellTemplate: 'precisionTwoCell',
      alignment: 'right',
    }),
    createColumnOptions({
      dataField: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
    }),
    createColumnOptions({
      dataField: 'priceQuantity',
    }),
    createColumnOptions({
      dataField: 'laborQuantity',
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
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }
}
