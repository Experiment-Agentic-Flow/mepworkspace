import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { AltItemsCustomCellTemplateComponent } from '../templates/alt-items-custom-cell-template.component';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  baseTranslationSelector = `${featureScopeName}.jobAnalysisListGrid`;
  constructor(private translocoService: TranslocoService) {}

  getColumns(): Observable<MEPColumnOptions[]> {
    const columns = [
      createColumnOptions({
        dataField: 'resUpc',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.upc`),
      }),
      createColumnOptions({
        dataField: 'resManufacturer',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.manufacturer`),
      }),
      createColumnOptions({
        dataField: 'resManufacturerCatalogCode',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.manufacturerCatalogCode`),
      }),
      createColumnOptions({
        dataField: 'description',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.description`),
      }),
      createColumnOptions({
        dataField: 'size',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.size`),
      }),
      createColumnOptions({
        dataField: 'price',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.price`),
        customCellTemplate: {
          templateName: 'customCellTemplate',
          component: AltItemsCustomCellTemplateComponent,
        },
      }),
    ];

    return of(columns);
  }
}
