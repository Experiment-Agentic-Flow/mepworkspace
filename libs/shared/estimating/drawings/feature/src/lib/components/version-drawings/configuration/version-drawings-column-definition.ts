import { Injectable } from '@angular/core';
import {
  createColumnOptions,
  MEPColumnOptions,
  getDateFormatter,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';

@Injectable({
  providedIn: 'root',
})
export class VersionDrawingsColumnDefinition {

  constructor(
    private translocoService: TranslocoService,
  ) {}

  get selection(): MEPColumnOptions {
    return <Partial<MEPColumnOptions>>{
      type: 'selection',
      width: '10%',
      headerCellTemplate: 'multiSelection',
      cssClass: 'large-checkbox',
    };
  }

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
      width: '40%',
      customCellTemplate: {
        templateName: 'drawingFullNameCellTemplate',
        component: DrawingFullNameCellTemplateComponent,
      },
      calculateCellValue: (rowData) => (rowData?.name?.length > 250 ? rowData?.name.substr(0, 250) : rowData?.name),
    });
  }

  get versionText(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'versionText',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.versionText'),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: false,
      allowSearch: true,
      width: '20%',
      calculateCellValue: (rowData: Drawing) => {
        // versionNumber may be undefined (old drawings) and versionText might be undefined or blank.  In either case, generate default "V1"
        let versionText = rowData?.versionText;
        if ( ! versionText) {
          versionText = this.formatVersionText(rowData?.versionNumber ?? 1);
        }

        return versionText;
      },
    });
  }

  get uploaded(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'createdDate',
      dataType: 'date',
      format: getDateFormatter(false, this.translocoService.getActiveLang()),
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
      cssClass: 'read-only-cell',
      width: '30%',
      allowSorting: true,
    });
  }

  sortingMethod(value1, value2) {
    if (!value1 && value2) return -1;
    if (!value1 && !value2) return 0;
    if (value1 && !value2) return 1;
    // Determines whether two strings are equivalent in the current locale
    return value1.localeCompare(value2, undefined, { numeric: true, sensitivity: 'base' });
  }

  formatVersionText(versionNumber: number): string {
    return this.translocoService.translate('drawingsFeature.newDrawingList.versionTextFormat', { versionNumber: versionNumber });
  }
}
