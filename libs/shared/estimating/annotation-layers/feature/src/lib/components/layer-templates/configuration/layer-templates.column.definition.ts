import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class LayerTemplatesGridColumnDefinition {
  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      allowSorting: true,
      sortingMethod: this.sortingMethod,
      allowSearch: true,
      width: '300px',
      caption: this.translocoService.translate('layersFeature.layerTemplates.templateName'),
    });
  }

  get industry(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'industry',
      cssClass: 'read-only-cell',
      allowSorting: true,
      sortingMethod: this.sortingMethod,
      allowSearch: true,
      width: '200px',
      caption: this.translocoService.translate('layersFeature.layerTemplates.industry'),
    });
  }

  get description(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'description',
      cssClass: 'read-only-cell',
      allowSorting: true,
      sortingMethod: this.sortingMethod,
      allowSearch: true,
      width: '*',
      caption: this.translocoService.translate('layersFeature.layerTemplates.description'),
    });
  }

  constructor(private translocoService: TranslocoService) {}

  private sortingMethod(value1, value2) {
    if (!value1 && value2) return -1;
    if (!value1 && !value2) return 0;
    if (value1 && !value2) return 1;

    return value1.localeCompare(value2, undefined, { numeric: true, sensitivity: 'base' });
  }
}
