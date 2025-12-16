import { Inject, Injectable } from '@angular/core';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { GridColumn } from '@hcworkspace/shared/content/unified-search/ui';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(): Observable<GridColumn[]> {
    const providerColumns = [
      createColumnOptions({
        dataField: 'name',
      }),
      createColumnOptions({
        dataField: 'assemblyType',
        width: '25%',
        visible: true,
        customizeText: (cellInfo) => {
          const assemblyType = cellInfo.value;
          switch (assemblyType) {
            case AssemblyType.Count: // AssemblyType.Count
              return this.translocoService.translate(`${this.translationScope.scope}.assemblyType.count`);
            case AssemblyType.Length: // AssemblyType.Length
              return this.translocoService.translate(`${this.translationScope.scope}.assemblyType.length`);
            case AssemblyType.LengthAndCount: // AssemblyType.LengthAndCount
              return this.translocoService.translate(`${this.translationScope.scope}.assemblyType.lengthAndCount`);
            default:
              return assemblyType?.toString() || '';
          }
        },
      }),
    ];

    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption }) as GridColumn),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }
}
