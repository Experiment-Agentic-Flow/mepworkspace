import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  baseTranslationSelector = `${featureScopeName}`;
  constructor(private translocoService: TranslocoService) {}

  getColumns(): Observable<MEPColumnOptions[]> {
    const columns = [
      createColumnOptions({
        dataField: 'productName',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.productName`),
      }),
      createColumnOptions({
        dataField: 'class',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.class`),
      }),
      createColumnOptions({
        dataField: 'type',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.type`),
      }),
      createColumnOptions({
        dataField: 'manufactureName',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.manufactureName`),
      }),
      createColumnOptions({
        dataField: 'description',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.description`),
      }),
      createColumnOptions({
        dataField: 'componentGroup',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.componentGroup`),
      }),
      createColumnOptions({
        dataField: 'continentCode',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.continentCode`),
      }),
      createColumnOptions({
        dataField: 'countryCode',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.countryCode`),
      }),
      createColumnOptions({
        dataField: 'tradeDiscipline',
        caption: this.translocoService.translate(`${this.baseTranslationSelector}.tradeDiscipline`),
      })
    ];

    return of(columns);
  }
}
