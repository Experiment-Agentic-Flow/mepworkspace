import { Injectable, OnDestroy } from '@angular/core';
import {
  createColumnOptions,
  createRequiredRule,
  MEPColumnOptions,
  createAsyncRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import {
  ThumbnailCellTemplateComponent,
} from '@hcworkspace/shared/estimating/drawings/ui';

@Injectable({
  providedIn: 'root',
})
export class ModelGridColumnDefinition implements OnDestroy {
  isAlive = true;
  statusItems = [
    { id: 0, value: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none') },
    { id: 1, value: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress') },
    { id: 2, value: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete') },
  ];

  constructor(private translocoService: TranslocoService) {}

  get selection(): MEPColumnOptions {
    return <Partial<MEPColumnOptions>>{
      type: 'selection',
      width: '7%',
      headerCellTemplate: 'multiSelection',
      cssClass: 'large-checkbox',
    };
  }

  get thumbnailPath(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'thumbnailPath',
      cssClass: 'read-only-cell',
      width: '13%',
      customCellTemplate: {
        templateName: 'drawingThumbnailTemplate',
        component: ThumbnailCellTemplateComponent,
      },
      allowSorting: false,
    });
  }

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.name'),
      cssClass: 'read-only-cell',
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      allowEditing: true,
      allowSearch: true,
      width: '20%',
      calculateCellValue: (rowData) => (rowData?.name?.length > 250 ? rowData?.name.substr(0, 250) : rowData?.name),
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.status'),
      allowEditing: true,
      showEditorAlways: false,
      cssClass: 'editable-dropdown-cell',
      width: '15%',
      lookup: { dataSource: this.statusItems, displayExpr: 'value', valueExpr: 'id' },
      allowSorting: true,
    });
  }

  get uploaded(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'createdDate',
      dataType: 'date',
      format: this.translocoService.translate('drawingsFeature.newDrawingList.dateFormat'),
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
      cssClass: 'read-only-cell',
      width: '10%',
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
  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
