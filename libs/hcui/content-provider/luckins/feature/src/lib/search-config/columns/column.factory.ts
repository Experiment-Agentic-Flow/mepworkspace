import { Inject, Injectable } from '@angular/core';
import { LuckinsComponentProvider } from '@hcworkspace/hcui/content-provider/luckins/model';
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
      dataField: 'catalogueNumber',
    }),
    createColumnOptions({
      dataField: 'description',
    }),
    createColumnOptions({
      dataField: 'size',
    }),
    createColumnOptions({
      dataField: 'finish',
    }),
    createColumnOptions({
      dataField: 'manufacturer',
    }),
    createColumnOptions({
      dataField: 'price',
      alignment: 'right',
    }),
    createColumnOptions({
      dataField: 'per',
    }),
  ];

  constructor(@Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[], private translocoService: TranslocoService) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(provider: LuckinsComponentProvider): Observable<MEPColumnOptions[]> {
    let filteredColumns = [];
    if (provider === LuckinsComponentProvider.LuckinsIGH) {
      filteredColumns.push('size');
    }

    let providerColumns = ColumnFactory.columns.filter((column) => !filteredColumns.includes(column.dataField));

    const captionedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(captionedColumns);
  }
}
