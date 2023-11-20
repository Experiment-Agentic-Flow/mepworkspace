import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  private columns = [
    createColumnOptions({
      dataField: 'itemProps.catalogNumber',
      caption: 'catalogNumber',
    }),
    createColumnOptions({
      dataField: 'description',
      caption: 'description',
    }),
    createColumnOptions({
      dataField: 'itemProps.size',
      caption: 'size',
    }),
    createColumnOptions({
      dataField: 'itemProps.itemType',
      caption: 'itemType',
    }),
    createColumnOptions({
      dataField: 'itemProps.manufacturerName',
      caption: 'manufacturerName',
    }),
    createColumnOptions({
      dataField: 'source',
      caption: 'source',
      calculateDisplayValue: (rowData) => {
        return this.getTranslatedSource(rowData.source);
      },
    }),
  ];

  constructor(private translocoService: TranslocoService, @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(): Observable<MEPColumnOptions[]> {
    let providerColumns = [];
    providerColumns = this.columns;

    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.caption}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }

  private getTranslatedSource = (cellText: string) => {
    if (cellText in Catalog) {
      return this.translocoService.translate(`${featureScopeName}.source.${cellText}`);
    }
    return cellText;
  };
}
