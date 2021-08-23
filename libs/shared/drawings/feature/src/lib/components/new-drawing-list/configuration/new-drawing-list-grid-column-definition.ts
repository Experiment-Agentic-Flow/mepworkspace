import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class NewDrawingListGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {
  }
  drawingThumbnail = createColumnOptions({
    dataField: 'drawingThumbnail',
    cssClass: 'read-only-cell',
    width: '10%',
    allowSorting: false
  });

  name = createColumnOptions({
    dataField: 'originalFileName',
    caption: this.translocoService.translate('drawingsFeature.newDrawingList.name'),
    cssClass: 'read-only-cell',
    sortOrder: 'asc',
    allowSorting: true,
    allowEditing: true,
    allowSearch: true,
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
    cssClass: 'read-only-cell',
    width: '15%',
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
    width: '30%',
    allowSorting: true
  });

}
