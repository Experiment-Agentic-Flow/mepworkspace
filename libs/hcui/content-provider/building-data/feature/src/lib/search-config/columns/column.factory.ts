import { Inject, Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content/unified-search/ui';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  private columns = [
    createColumnOptions({
      dataField: 'catalogueNumber',
      allowFiltering: true,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'longDescription',
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'materialName',
      allowFiltering: true,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'installType',
      allowFiltering: true,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'product',
      allowFiltering: true,
      allowSorting: true,
    }),
    createColumnOptions({
      dataField: 'manufacturerName',
      allowFiltering: true,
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
