import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  constructor(private translocoService: TranslocoService, @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]) {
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
      }),
      createColumnOptions({
        dataField: 'manufacturerName',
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
