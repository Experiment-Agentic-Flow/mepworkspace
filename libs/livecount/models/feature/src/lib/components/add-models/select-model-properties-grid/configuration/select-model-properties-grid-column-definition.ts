import { Injectable } from '@angular/core';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import {
  createColumnOptions,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../../transloco.scope';
import { SelectModelPropertiesRowSelectorCellTemplate } from './select-model-properties-row-selector-cell-template/select-model-properties-row-selector-cell-template';

@Injectable({
  providedIn: 'root',
})
export class SelectModelPropertiesColumnDefinition {

  constructor(
    private translocoService: TranslocoService,
  ) {}

  get selection(): MEPColumnOptions {
    return <Partial<MEPColumnOptions>>{
      type: 'selection',
      width: '10%',
      headerCellTemplate: 'defaultHeaderCell',
      customCellTemplate: {
        templateName: 'rowSelectTemplate',
        component: SelectModelPropertiesRowSelectorCellTemplate
      },
      cssClass: 'large-checkbox'
    };
  }

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate(`${featureScopeName}.newModelList.selectProperties.listHeaders.name`),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: false,
      allowEditing: false,
      allowSearch: true,
      width: '45%',
    });
  }

  get setName(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'setName',
      caption: this.translocoService.translate(`${featureScopeName}.newModelList.selectProperties.listHeaders.propertySet`),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: false,
      allowEditing: false,
      allowSearch: true,
      width: '45%',
    });
  }

  get type(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'type',
      caption: this.translocoService.translate(`${featureScopeName}.newModelList.selectProperties.listHeaders.type`),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: false,
      allowEditing: false,
      allowSearch: false,
      width: '20%',
      calculateCellValue: (rowData: PropertyInfo) => rowData?.type ?? '',
    });
  }

  sortingMethod(value1, value2) {
    if (!value1 && value2) return -1;
    if (!value1 && !value2) return 0;
    if (value1 && !value2) return 1;
    // Determines whether two strings are equivalent in the current locale
    return value1.localeCompare(value2, undefined, { numeric: true, sensitivity: 'base' });
  }
}
