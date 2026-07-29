import { Injectable } from '@angular/core';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { featureScopeName } from '../transloco.scope';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class FavoriteItemsGridColumnDefinition {
  private isUkLicense: boolean;
  private columns = [
    createColumnOptions({
      dataField: 'itemProps.catalogNumber',
      caption: this.translocoService.translate(`${featureScopeName}.columns.catalogNumber`),
    }),

    createColumnOptions({
      dataField: 'description',
      caption: this.translocoService.translate(`${featureScopeName}.columns.description`),
    }),

    createColumnOptions({
      dataField: 'itemProps.size',
      caption: this.translocoService.translate(`${featureScopeName}.columns.size`),
    }),

    createColumnOptions({
      dataField: 'itemProps.installationType',
      caption: this.translocoService.translate(`${featureScopeName}.columns.installationType`),
    }),

    createColumnOptions({
      dataField: 'itemProps.itemType',
      caption: this.translocoService.translate(`${featureScopeName}.columns.itemType`),
    }),

    createColumnOptions({
      dataField: 'itemProps.material',
      caption: this.translocoService.translate(`${featureScopeName}.columns.material`),
    }),

    createColumnOptions({
      dataField: 'itemProps.color',
      caption: this.translocoService.translate(`${featureScopeName}.columns.color`),
    }),

    createColumnOptions({
      dataField: 'itemProps.finish',
      caption: this.translocoService.translate(`${featureScopeName}.columns.finish`),
    }),

    createColumnOptions({
      dataField: 'itemProps.manufacturerName',
      caption: this.translocoService.translate(`${featureScopeName}.columns.manufacturer`),
    }),

    createColumnOptions({
      dataField: 'source',
      caption: this.translocoService.translate(`${featureScopeName}.columns.itemSource`),
      calculateCellValue: (rowData) => {
        return rowData.source === Catalog.TopazComponent && this.isUkLicense
          ? this.translocoService.translate(`${featureScopeName}.source.${Catalog.Luckins}`)
          : this.translocoService.translate(`${featureScopeName}.source.${rowData.source}`);
      },
    }),
  ];

  constructor(
    private translocoService: TranslocoService,
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    this.featureFlagsApi.isUkLicenseFlag$.pipe(take(1)).subscribe((isUkLicense) => {
      this.isUkLicense = isUkLicense;
    });
  }

  getColumns(): MEPColumnOptions[] {
    return this.columns;
  }
}
