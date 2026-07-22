import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';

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
      dataField: 'itemProps.installationType',
      caption: 'installType',
    }),
    createColumnOptions({
      dataField: 'itemProps.itemType',
      caption: 'itemType',
    }),
    createColumnOptions({
      dataField: 'itemProps.material',
      caption: 'material',
    }),
    createColumnOptions({
      dataField: 'itemProps.color',
      caption: 'color',
    }),
    createColumnOptions({
      dataField: 'itemProps.finish',
      caption: 'finish',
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
  private isUKLicense: boolean;

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
    this.stateService.isUKLicense$.pipe(take(1)).subscribe((isUKLicense) => (this.isUKLicense = isUKLicense));
  }

  getColumns(): Observable<MEPColumnOptions[]> {
    let providerColumns = [];
    providerColumns = this.columns;

    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.caption}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption }) as MEPColumnOptions),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }

  private getTranslatedSource = (cellText: string) => {
    if (cellText in Catalog) {
      return this.translocoService.translate(
        `${featureScopeName}.source.${
          cellText === Catalog.TopazComponent && this.isUKLicense ? Catalog.Luckins : cellText
        }`
      );
    }
    return cellText;
  };
}
