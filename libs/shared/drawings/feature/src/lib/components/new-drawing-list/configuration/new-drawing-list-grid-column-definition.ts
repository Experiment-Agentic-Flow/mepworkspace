import { Injectable } from '@angular/core';
import { createColumnOptions, createRequiredRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ThumbnailCellTemplateComponent } from '@hcworkspace/shared/drawings/ui';

@Injectable({
  providedIn: 'root'
})

export class NewDrawingListGridColumnDefinition {
  statusItems = [
    { 'id': 0, 'value': this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none') },
    { 'id': 1, 'value': this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress') },
    { 'id': 2, 'value': this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete') }
  ];

  constructor(private translocoService: TranslocoService) {
  }

  selection =  <Partial<MEPColumnOptions>> {
    type: 'selection',
    width: '5%',
    headerCellTemplate: 'multiSelection',
  };

  thumbnailPath = createColumnOptions({
    dataField: 'thumbnailPath',
    cssClass: 'read-only-cell',
    width: '20%',
    customCellTemplate: {
      templateName: 'drawingThumbnailTemplate',
      component: ThumbnailCellTemplateComponent
    },
    allowSorting: false
  });

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('drawingsFeature.newDrawingList.name'),
    cssClass: 'read-only-cell',
    sortOrder: 'asc',
    allowSorting: true,
    allowEditing: true,
    allowSearch: true,
    validationRules: [
      createRequiredRule({
        type: 'required',
        trim: true,
        message: this.translocoService.translate('drawingsFeature.newDrawingList.drawingNameRequired'),
      })
    ],
    width: '25%'
  });

  hasAnnotation = createColumnOptions({
    dataField: 'hasAnnotation',
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: false
  });

  status = createColumnOptions({
    dataField: 'status',
    caption: this.translocoService.translate('drawingsFeature.newDrawingList.status'),
    allowEditing: true,
    showEditorAlways: true,
    cssClass: 'read-only-cell',
    width: '10%',
    lookup: { dataSource: this.statusItems, displayExpr: 'value', valueExpr: 'id' },
    allowSorting: true
  });

  scale = createColumnOptions({
    dataField: 'scale',
    caption: this.translocoService.translate('drawingsFeature.newDrawingList.scale'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true
  });

  uploaded = createColumnOptions({
    dataField: 'createdDate',
    dataType: 'date',
    format: this.translocoService.translate('drawingsFeature.newDrawingList.dateFormat'),
    caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: true
  });
}
