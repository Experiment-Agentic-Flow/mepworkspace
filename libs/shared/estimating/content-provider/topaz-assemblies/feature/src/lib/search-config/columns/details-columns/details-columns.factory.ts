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
      dataField: 'frequency',
    }),

    createColumnOptions({
      dataField: 'quantity',
    }),

    createColumnOptions({
      dataField: 'catalogNumber',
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
      dataField: 'isQuotedItem',
    }),
  ];

  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(): Observable<MEPColumnOptions[]> {
    const translatedColumns = this.providerColumns.map((column) => {
      return this.translocoService
        .selectTranslate(`detailsColumns.${column.dataField}`, {}, this.translationScope)
        .pipe(
          map((translatedCaption) => ({ ...column, caption: translatedCaption }) as MEPColumnOptions),
          take(1)
        );
    });

    return forkJoin(translatedColumns);
  }

  get providerColumns(): MEPColumnOptions[] {
    return [...DetailsColumnsFactory.columns];
  }
}
