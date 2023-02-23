import { Inject, Injectable } from '@angular/core';
import { LuckinsComponentProvider } from '@hcworkspace/hcui/content-provider/luckins/model';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  static columns = [
    {
      dataField: 'catalogueNumber',
    },
    {
      dataField: 'description',
    },
    {
      dataField: 'size',
    },
    {
      dataField: 'finish',
    },
    {
      dataField: 'manufacturer',
    },
    {
      dataField: 'price',
      cellTextAlign: 'right',
    },
    {
      dataField: 'per',
    },
  ];

  constructor(@Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[], private translocoService: TranslocoService) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(provider: LuckinsComponentProvider): Observable<GridColumn[]> {
    let filteredColumns = [];
    if (provider === LuckinsComponentProvider.LuckinsIGH) {
      filteredColumns.push('size');
    }

    let providerColumns = ColumnFactory.columns.filter(column => !filteredColumns.includes(column.dataField))

    const captionedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as GridColumn)),
        take(1)
      );
    });
    
    return forkJoin(captionedColumns);
  }
}
