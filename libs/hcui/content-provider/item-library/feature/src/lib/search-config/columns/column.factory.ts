import { Inject, Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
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
      dataField: 'catalogNumber',
    },
    {
      dataField: 'description',
    },
    {
      dataField: 'sizeString',
    },
    {
      dataField: 'material',
      allowFiltering: true,
    },
    {
      dataField: 'itemType',
      allowFiltering: true,
    },
    {
      dataField: 'manufacturer',
      allowFiltering: true,
    },
    {
      dataField: 'price',
      precision: 2,
      cellTextAlign: 'right',
    },
    {
      dataField: 'labor',
      cellTextAlign: 'right',
      precision: 3,
    },
    {
      dataField: 'priceQuantity',
      cellTextAlign: 'left',
    },
    {
      dataField: 'laborQuantity',
      cellTextAlign: 'left',
    },
  ];

  constructor(private translocoService: TranslocoService, @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getColumns(isUK: boolean, isCH: boolean, industry: string): Observable<GridColumn[]> {
    let providerColumns = [];
    if (isCH) {
      providerColumns = ColumnFactory.columns.filter(
        (col: any) => !['material', 'itemType', 'sizeString'].includes(col.dataField)
      );
    } else if (isUK) {
      providerColumns = ColumnFactory.columns.filter((col: any) => !['material', 'itemType'].includes(col.dataField));
    } else if (industry === DiscriminatorIndustry.Electrical) {
      providerColumns = ColumnFactory.columns.filter((col: any) => col.dataField !== 'material');
    } else {
      providerColumns = ColumnFactory.columns;
    }

    const translatedColumns = providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as GridColumn)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }
}
