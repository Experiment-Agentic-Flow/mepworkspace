import { Injectable, OnDestroy } from '@angular/core';
import { createColumnOptions, createRequiredRule, MEPColumnOptions, createCustomRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ThumbnailCellTemplateComponent, HasAnnotationsCellTemplateComponent } from '@hcworkspace/shared/drawings/ui';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { take, takeWhile } from 'rxjs/operators';
import { ScalesService } from '../../../services/scales.service';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

@Injectable({
  providedIn: 'root'
})

export class DrawingGridColumnDefinition implements OnDestroy {
  
  isAlive = true;
  drawings: Drawing[];
  statusItems = [
    { 'id': 0, 'value': this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none') },
    { 'id': 1, 'value': this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress') },
    { 'id': 2, 'value': this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete') }
  ];
  scalesData: Array<Scale> = [];
  

  constructor(
    private translocoService: TranslocoService,
    private scalesService: ScalesService,
    private drawingsFacade: DrawingsFacade
  ) {
    this.scalesService.scales$.pipe(take(1)).subscribe((scaleData) => {
      this.scalesData = scaleData;
    });

    this.drawingsFacade.allDrawings$.pipe(takeWhile(() => this.isAlive)).subscribe((drawings) => {
      this.drawings = drawings;
    });
  }

  get selection(): MEPColumnOptions{
    return <Partial<MEPColumnOptions>>{
      type: 'selection',
      width: '7%',
      headerCellTemplate: 'multiSelection',
    };
  }


  get thumbnailPath(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'thumbnailPath',
      cssClass: 'read-only-cell',
      width: '13%',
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
        }),
        createCustomRule({
          type: 'custom',
          message: this.translocoService.translate('drawingsFeature.newDrawingList.uniqueNameValidation'),
          ignoreEmptyValue: true,
          reevaluate: true,
          validationCallback: (options: { data?: any; value: string }) => this.validateUniqueName(options)
        })
      ],
      width: '20%'
    });
  }
  
  get hasAnnotations(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'hasAnnotations',
      cssClass: 'read-only-cell',
      width: '10%',
      customCellTemplate: {
        templateName: 'hasAnnotationsCelltemplate',
        component: HasAnnotationsCellTemplateComponent
      },
      allowSorting: false
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.status'),
      allowEditing: true,
      showEditorAlways: true,
      cssClass: 'read-only-cell',
      width: '15%',
      lookup: { dataSource: this.statusItems, displayExpr: 'value', valueExpr: 'id' },
      allowSorting: true
    });
  }

  get scale(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'scaleId',
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.scale'),
      allowEditing: true,
      showEditorAlways: true,
      cssClass: 'read-only-cell',
      width: '15%',
      lookup: { dataSource: this.scalesData, displayExpr: 'name', valueExpr: 'id' },
      allowSorting: true
    });
  }

  get uploaded(): MEPColumnOptions{
    return createColumnOptions({
      dataField: 'createdDate',
      dataType: 'date',
      format: this.translocoService.translate('drawingsFeature.newDrawingList.dateFormat'),
      caption: this.translocoService.translate('drawingsFeature.newDrawingList.uploaded'),
      cssClass: 'read-only-cell',
      width: '10%',
      allowSorting: true
    });
  }

  validateUniqueName(options: { data?: any; value: string }) {
    const drawingName = this.drawings.find(x => x.id === options.data.id).name;
    if (drawingName === options.value) return true;
    return this.drawings.filter(x => x.name === options.value).length >= 1 ? false : true;
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
