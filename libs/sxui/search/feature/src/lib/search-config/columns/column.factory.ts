import { Inject, Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content/unified-search/ui';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  private columns = [
    createColumnOptions({
      dataField: 'catalogNumber',
      allowFiltering: false,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'itemDescription',
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'size',
      allowFiltering: false,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'itemType',
      allowFiltering: false,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'manufacturerName',
      allowFiltering: false,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'labor',
      allowFiltering: false,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'priceQuantity',
      allowFiltering: false,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'laborQuantity',
      allowFiltering: false,
      allowSorting: true,
    }),
  ];

  constructor(@Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[], private translocoService: TranslocoService) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(): Observable<GridColumn[]> {
    const captionedColumns = this.columns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as GridColumn)),
        take(1)
      );
    });
    return forkJoin(captionedColumns);
  }
}
