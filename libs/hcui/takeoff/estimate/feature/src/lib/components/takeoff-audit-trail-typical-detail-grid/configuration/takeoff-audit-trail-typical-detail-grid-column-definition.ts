import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { filter, Subject, takeUntil, takeWhile } from 'rxjs';
import { WbsAuditTrailExtendedCellTemplateComponent } from '@hcworkspace/hcui/wbs/feature';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { QuantityColumnFactory } from '../../../services/quantity-column.factory';

@Injectable()
export class TakeoffAuditTrailTypicalDetailGridColumnDefinition {
  isAlive = true;
  wbsColumns: MEPColumnOptions[] = [];
  private readonly unsubscribe$ = new Subject<void>();
  drawings: Drawing[];
  physicalDrawings: PhysicalDrawing[];

  constructor(
    private translocoService: TranslocoService,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private drawingsApi: DrawingsApi,
    private quantityColumnFactory: QuantityColumnFactory
  ) {
    this.hcuiEstimatesApi.estimateWbsTreeList$
      .pipe(
        filter((wbsTrees) => wbsTrees && wbsTrees.length > 0),
        takeWhile(() => this.isAlive)
      )
      .subscribe((wbsTrees) => {
        this.wbsColumns = wbsTrees.map((tree) => {
          return createColumnOptions({
            name: this.formatWbsField(tree.name),
            dataField: this.formatWbsField(tree.name),
            caption: this.translocoService.translate('workBreakdownStructure.treeNames.' + tree.name),
            customCellTemplate: {
              templateName: 'wbsAuditTrailExtendedCellTemplate',
              component: WbsAuditTrailExtendedCellTemplateComponent,
            },
            allowEditing: false,
            width: 100,
            allowFiltering: true,
          });
        });
      });

    this.drawingsApi.allActiveDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((allActiveDrawings: Drawing[]) => (this.drawings = allActiveDrawings));

    this.hcuiEstimatesApi.selectedEstimatePhysicalDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((physicalDrawings) => (this.physicalDrawings = physicalDrawings));
  }

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.catalogueNumber'),
    allowSorting: false,
    allowFiltering: false,
    width: 150,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemDescription'),
    width: 300,
    allowSorting: false,
    allowFiltering: false,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.size'),
    allowSorting: false,
    allowFiltering: false,
    width: 135,
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.installationType'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.manufacturer'),
    allowSorting: false,
    allowFiltering: false,
    width: 150,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.material'),
    allowSorting: false,
    allowFiltering: false,
    width: 100,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.color'),
    allowSorting: false,
    allowFiltering: false,
    width: 75,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.finish'),
    allowSorting: false,
    allowFiltering: false,
    width: 75,
  });

  drawing = createColumnOptions({
    dataField: 'drawingId',
    calculateDisplayValue: this.drawingCalculateDisplayValue.bind(this),
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.drawing'),
    allowSorting: false,
    width: 150,
  });

  length = this.quantityColumnFactory.createQuantityColumn('length', this.quantityColumnFactory.validateQuantity, {
    allowFiltering: false,
    calculateDisplayValueFn: this.quantityColumnFactory.lengthCalculateDisplayValue,
  });

  count = this.quantityColumnFactory.createQuantityColumn('count', this.quantityColumnFactory.validateQuantity, {
    allowFiltering: false,
    calculateDisplayValueFn: this.quantityColumnFactory.countCalculateDisplayValue,
  });

  drawingCalculateDisplayValue(lineItem) {
    const drawing: Drawing = this.drawings.find((drawing) => drawing.id === lineItem.drawingId);
    return lineItem.origin === Origin.Model3D
      ? this.physicalDrawings.find((physicalDrawing) => physicalDrawing.id === lineItem.drawingId)?.name
      : drawing == null
        ? this.translocoService.translate('typicals.typicalItems.grid.noDrawing')
        : drawing.name;
  }

  //returns the WorkBreakdown field with first letter lowercase: workBreakdownx
  formatWbsField(defaultTreeName: string) {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }
}
