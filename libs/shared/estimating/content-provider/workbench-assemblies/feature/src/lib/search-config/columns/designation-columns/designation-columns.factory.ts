import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: 'root' })
export class DesignationColumnsFactory {
  private translationScope: ProviderScope | undefined;
  private columns = [
    createColumnOptions({
      dataField: 'key',
      width: '10%',
    }),
    createColumnOptions({
      dataField: 'name',
      width: '70%',
    }),
    createColumnOptions({
      dataField: 'assemblyType',
      width: '20%',
      customizeText: (data) => {
        let translatedValue: string;

        switch (data.value.toLowerCase()) {
          case 'l':
            translatedValue = 'length';
            break;
          case 'lnc':
            translatedValue = 'countAndLength';
            break;
          default:
            translatedValue = 'count';
            break;
        }

        return this.translocoService.translate(`${featureScopeName}.designation.assemblyType.${translatedValue}`);
      },
    }),
  ];

  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(): Observable<MEPColumnOptions[]> {
    const translatedColumns = this.columns.map((column) => {
      return this.translocoService
        .selectTranslate(`designation.columns.${column.dataField}`, {}, this.translationScope)
        .pipe(
          map((translatedCaption) => ({ ...column, caption: translatedCaption }) as MEPColumnOptions),
          take(1)
        );
    });

    return forkJoin(translatedColumns);
  }
}
