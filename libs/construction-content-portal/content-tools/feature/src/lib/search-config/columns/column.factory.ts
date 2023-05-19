import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  baseTranslationSelector = `${featureScopeName}.jobAnalysisListGrid`;
  constructor(private translocoService: TranslocoService) {}

  getColumns(): Observable<MEPColumnOptions[]> {
    const columns = [
      createColumnOptions({
        dataField: 'catalogNumber',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.upc`),
      }),
      createColumnOptions({
        dataField: 'itemDescription',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.manufacturer`),
      }),
      createColumnOptions({
        dataField: 'size',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.size`),
      }),
      createColumnOptions({
        dataField: 'itemType',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.manufacturerCatalogCode`),
      }),
      createColumnOptions({
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.description`),
      })
    ];

    return of(columns);
  }
}
