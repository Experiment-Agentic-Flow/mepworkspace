import { Injectable } from '@angular/core';
import { createColumnOptions, createRequiredRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ThumbnailCellTemplateComponent } from '@hcworkspace/shared/drawings/ui';
import { Scale } from '@hcworkspace/shared/drawings/data-access';
import { ScalesService } from '../../../services/scales.service';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})

export class NewDrawingListGridColumnDefinition {
  scalesData: Array<Scale> = [];
  constructor(private translocoService: TranslocoService,
    private scalesService: ScalesService,
  ) {
    this.scalesService.scales$.pipe(take(1)).subscribe((scaleData) => {
      this.scalesData = scaleData;
    })
  }
  get thumbnailPath(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'thumbnailPath',
      cssClass: 'read-only-cell',
      width: '20%',
      customCellTemplate: {
        templateName: 'drawingThumbnailTemplate',
        component: ThumbnailCellTemplateComponent
      },
      allowSorting: false
    });
  }

  get name(): MEPColumnOptions {
    return createColumnOptions({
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
  }

  get hasAnnotation(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'hasAnnotation',
      cssClass: 'read-only-cell',
      width: '10%',
      allowSorting: false
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.status'),
      cssClass: 'read-only-cell',
      width: '15%',
      allowSorting: true
    });
  }

  get scale(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'scaleId',
      showEditorAlways: true,
      allowEditing: true,
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.scale'),
      cssClass: 'read-only-cell',
      width: '15%',
      allowSorting: true,
      customizeText: (cellInfo: { value: number }) => this.setScaleValue(cellInfo.value),
      lookup: { dataSource: this.scalesData, displayExpr: 'name', valueExpr: 'id' }
    });
  }

  get uploaded(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'createdDate',
      dataType: 'date',
      format: this.translocoService.translate('drawingsFeature.newDrawingList.dateFormat'),
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
      cssClass: 'read-only-cell',
      width: '15%',
      allowSorting: true
    });
  }

  setScaleValue(cellInfo) {
    if (!cellInfo) {
      cellInfo = this.translocoService.translate('drawingsFeature.newDrawingList.noScaleSelected')
    }
    return cellInfo
  }
}
