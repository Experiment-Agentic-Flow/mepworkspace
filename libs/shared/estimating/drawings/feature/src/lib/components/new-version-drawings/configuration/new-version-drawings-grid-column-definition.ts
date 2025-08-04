import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { LinkDrawingsCellTemplateComponent } from '../templates/link-drawings-cell-template/link-drawings-cell-template.component';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';

@Injectable({
  providedIn: 'root',
})
export class NewVersionDrawingsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.name'),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: false,
      allowSearch: true,
      width: '70%',
      customCellTemplate: {
        templateName: 'drawingFullNameCellTemplate',
        component: DrawingFullNameCellTemplateComponent,
      },
      calculateCellValue: (rowData) => (rowData?.name?.length > 250 ? rowData?.name.substr(0, 250) : rowData?.name),
    });
  }

  get uploaded(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'createdDate',
      dataType: 'date',
      format: getDateFormatter(false, this.translocoService.getActiveLang()),
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
      cssClass: 'read-only-cell',
      width: '19%',
    });
  }

  get link(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'showLinkButton',
      cssClass: 'read-only-cell',
      minWidth: 70,
      width: '11%',
      allowEditing: false,
      customCellTemplate: {
        templateName: 'linkDrawingsCellTemplate',
        component: LinkDrawingsCellTemplateComponent,
      },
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
