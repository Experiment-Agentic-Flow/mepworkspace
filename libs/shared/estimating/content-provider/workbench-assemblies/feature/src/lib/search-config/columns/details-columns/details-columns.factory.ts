import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { featureScopeName } from '../../../transloco.scope';

@Injectable({ providedIn: 'root' })
export class DetailsColumnsFactory {
  private translationScope: ProviderScope | undefined;
  static columns = [
    createColumnOptions({
      dataField: 'productName',
    }),

    createColumnOptions({
      dataField: 'componentName',
    }),

    createColumnOptions({
      dataField: 'calculationType',
    }),

    createColumnOptions({
      dataField: 'quantity',
    }),

    createColumnOptions({
      dataField: 'frequency',
    }),

    createColumnOptions({
      dataField: 'catalogNumber',
    }),

    createColumnOptions({
      dataField: 'manufacturerName',
    }),

    createColumnOptions({
      dataField: 'installationType',
    }),

    createColumnOptions({
      dataField: 'color',
    }),

    createColumnOptions({
      dataField: 'material',
    }),

    createColumnOptions({
      dataField: 'finish',
    }),
  ];

  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getAssemblyColumns(): Observable<MEPColumnOptions[]> {
    return this.getColumns([...DetailsColumnsFactory.columns]);
  }

  getDesignationColumns(): Observable<MEPColumnOptions[]> {
    return this.getColumns([
      createColumnOptions({
        dataField: 'isQuotedItem',
        dataType: 'boolean',
        showEditorAlways: true,
      }),
      ...DetailsColumnsFactory.columns,
    ]);
  }

  private getColumns(providerColumns: MEPColumnOptions[]): Observable<MEPColumnOptions[]> {
    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService
        .selectTranslate(`detailsColumns.${column.dataField}`, {}, this.translationScope)
        .pipe(
          map((translatedCaption) => ({ ...column, caption: translatedCaption }) as MEPColumnOptions),
          take(1)
        );
    });

    return forkJoin(translatedColumns);
  }
}
