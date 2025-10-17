import { Injectable } from '@angular/core';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { filter, Subject, takeUntil, takeWhile } from 'rxjs';
import { WbsAuditTrailExtendedCellTemplateComponent } from '@hcworkspace/hcui/wbs/feature';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { CountLengthCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';
import { CountLengthEditCellTemplateComponent } from '../../templates/count-length-edit-cell-template/count-length-edit-cell-template.component';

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
    private drawingsApi: DrawingsApi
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

  length = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.length'),
    dataField: 'length',
    name: 'length',
    width: 95,
    customCellTemplate: {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    customEditCellTemplate: {
      templateName: 'countLengthEditCellTemplate',
      component: CountLengthEditCellTemplateComponent,
    },
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0, showClearButton: false },
    validationRules: [
      createCustomRule({
        message: this.translocoService.translate('estimateTakeoffFeature.assemblyQuantityMessage'),
        ignoreEmptyValue: false,
        reevaluate: true,
        validationCallback: this.validateQuantity,
      }),
      createRangeRule({
        max: 9999999999.999,
        min: -9999999999.999,
        message: this.translocoService.translate('estimateTakeoffFeature.quantityMessage'),
      }),
    ],
    allowSorting: false,
    allowFiltering: false,
    showInColumnChooser: false,
  });

  count = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.count'),
    dataField: 'count',
    name: 'count',
    width: 95,
    customCellTemplate: {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    customEditCellTemplate: {
      templateName: 'countLengthEditCellTemplate',
      component: CountLengthEditCellTemplateComponent,
    },
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0, showClearButton: false },
    validationRules: [
      createCustomRule({
        message: this.translocoService.translate('estimateTakeoffFeature.assemblyQuantityMessage'),
        ignoreEmptyValue: false,
        reevaluate: true,
        validationCallback: this.validateQuantity,
      }),
      createRangeRule({
        max: 9999999999.999,
        min: -9999999999.999,
        message: this.translocoService.translate('estimateTakeoffFeature.quantityMessage'),
      }),
    ],
    allowSorting: false,
    allowFiltering: false,
    showInColumnChooser: false,
  });

  countCalculateDisplayValue(lineItem) {
    if (lineItem.assemblyType === AssemblyType.Count || lineItem.assemblyType === AssemblyType.LengthAndCount) {
      return lineItem.assemblyCount;
    } else if (lineItem.measureType?.toLowerCase() === ItemMeasureType.Count) {
      return lineItem.quantity;
    } else {
      return null;
    }
  }

  lengthCalculateDisplayValue(lineItem) {
    if (lineItem.assemblyType === AssemblyType.Length || lineItem.assemblyType === AssemblyType.LengthAndCount) {
      return lineItem.assemblyLength;
    } else if (lineItem.measureType?.toLowerCase() === ItemMeasureType.Length) {
      return lineItem.quantity;
    } else {
      return null;
    }
  }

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

  validateQuantity(eventArg) {
    if (eventArg.value === 0) {
      return false;
    }
    return true;
  }
}
