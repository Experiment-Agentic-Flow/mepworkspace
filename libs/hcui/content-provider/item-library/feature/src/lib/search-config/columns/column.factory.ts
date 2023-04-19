import { Inject, Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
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

  constructor(private translocoService: TranslocoService, @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(isUK: boolean, isCH: boolean, industry: string): Observable<Array<MEPColumnOptions>> {
    let providerColumns = [];
    if (isCH) {
      providerColumns = ColumnFactory.columns.filter(
        (col: any) => !['material', 'itemType', 'sizeString'].includes(col.dataField)
      );
    } else if (isUK) {
      providerColumns = ColumnFactory.columns.filter((col: any) => !['material', 'itemType'].includes(col.dataField));
    } else if (industry === DiscriminatorIndustry.Electrical) {
      providerColumns = ColumnFactory.columns.filter((col: any) => col.dataField !== 'material');
    } else {
      providerColumns = ColumnFactory.columns;
    }

    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }
}
