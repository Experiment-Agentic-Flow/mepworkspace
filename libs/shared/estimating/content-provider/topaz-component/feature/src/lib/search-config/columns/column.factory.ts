import { Inject, Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  constructor(private translocoService: TranslocoService, @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(): Observable<GridColumn[]> {
    const columns = [
      {
        dataField: 'catalogNumber',
      },
      {
        dataField: 'itemDescription',
      },
      {
        dataField: 'size',
      },
      {
        dataField: 'itemType',
      },
      {
        dataField: 'manufacturerName',
      },
      {
        dataField: 'unitPrice',
        cellTextAlign: 'right',
        precision: 2,
      },
      {
        dataField: 'laborHours',
        precision: 3,
      },
      {
        dataField: 'priceQuantity',
      },
    ];

    const translatedColumns = columns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as GridColumn)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }
}
