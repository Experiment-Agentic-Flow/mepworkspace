import { Injectable, OnDestroy } from '@angular/core';
import { AssemblyType, Catalog, Origin, PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';
import {
  DiscountMultiplierCellTemplateComponent,
  PriceLaborUnitCellTemplateComponent,
  QuantityCellTemplateComponent,
  SourceCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { filter, take, takeUntil, takeWhile } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import {
  WbsAuditTrailExtendedCellTemplateComponent,
  WbsExtendedEditCellTemplateComponent,
} from '@hcworkspace/hcui/wbs/feature';
import { Subject } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { CountLengthCellTemplateComponent } from '../../templates/count-length-cell-template/count-length-cell-template.component';
import { CountLengthEditCellTemplateComponent } from '../../templates/count-length-edit-cell-template/count-length-edit-cell-template.component';

@Injectable()
export class TakeoffAuditTrailGridColumnDefinition implements OnDestroy {
  isAlive = true;
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];

  private readonly unsubscribe$ = new Subject<void>();

  drawings: Drawing[];
  selectedEstimatePhysicalDrawings: PhysicalDrawing[];

  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    this.stateService.estimateWbsTrees$
      .pipe(
        filter((wbsTrees) => wbsTrees && wbsTrees.length > 0),
        takeWhile(() => this.isAlive)
      )
      .subscribe((wbsTrees) => {
        this.workBreakdownExtendedColumns = wbsTrees.map((tree) => {
          return createColumnOptions({
            dataField: this.formatWbsField(tree.name),
            caption: this.translocoService.translate('workBreakdownStructure.treeNames.' + tree.name),
            customCellTemplate: {
              templateName: 'wbsAuditTrailExtendedCellTemplate',
              component: WbsAuditTrailExtendedCellTemplateComponent,
            },
            customEditCellTemplate: {
              templateName: 'wbsExtendedEditCellTemplate',
              component: WbsExtendedEditCellTemplateComponent,
            },
            allowEditing: true,
            minWidth: 100,
            allowFiltering: true,
          });
        });
      });

    this.stateService.featureLineItemAttachments$.subscribe((isAttachmentsEnabled) => {
      this.attachments.visible = isAttachmentsEnabled;
    });

    this.stateService.allDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((allDrawings: Drawing[]) => (this.drawings = allDrawings));

    this.stateService.selectedEstimatePhysicalDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(
        (selectedEstimatePhysicalDrawings) => (this.selectedEstimatePhysicalDrawings = selectedEstimatePhysicalDrawings)
      );

    this.stateService.splitPriceAndLaborUnitEnabled$.pipe(take(1)).subscribe((enabled) => {
      this.pricePerUnit.visible = !enabled;
      this.priceUnit.visible = enabled;
      this.laborUnit.visible = enabled;
    });
    this.stateService.isQuantityColumnEnabled$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isQuantityColumnEnabled) => {
        if (isQuantityColumnEnabled) {
          this.quantity.visible = false;
        } else {
          this.quantityCountLength.visible = false;
        }
      });
  }

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('estimateTakeoff.grid.source'),
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: SourceCellTemplateComponent,
    },
    allowSorting: false,
    allowFiltering: true,
    calculateFilterExpression: this.catalogFilterExpression,
  });

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
    allowSorting: false,
    allowFiltering: true,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    width: 300,
    allowSorting: false,
    allowFiltering: true,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
    allowSorting: false,
    allowFiltering: true,
  });

  length = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoff.grid.length'),
    dataField: 'length',
    name: 'length',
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
        message: this.translocoService.translate('estimateTakeoff.assemblyQuantityMessage'),
        ignoreEmptyValue: false,
        reevaluate: true,
        validationCallback: this.validateQuantity,
      }),
      createRangeRule({
        max: 9999999999.999,
        min: -9999999999.999,
        message: this.translocoService.translate('estimateTakeoff.quantityMessage'),
      }),
    ],
    allowSorting: false,
    allowFiltering: true,
    showInColumnChooser: false,
    calculateFilterExpression: this.lengthFilterExpression,
    filterOperations: ['=', '<>', '<', '>', '<=', '>=', 'between'],
  });

  count = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoff.grid.count'),
    dataField: 'count',
    name: 'count',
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
        message: this.translocoService.translate('estimateTakeoff.assemblyQuantityMessage'),
        ignoreEmptyValue: false,
        reevaluate: true,
        validationCallback: this.validateQuantity,
      }),
      createRangeRule({
        max: 9999999999.999,
        min: -9999999999.999,
        message: this.translocoService.translate('estimateTakeoff.quantityMessage'),
      }),
    ],
    allowSorting: false,
    allowFiltering: true,
    showInColumnChooser: false,
    calculateFilterExpression: this.countFilterExpression,
    filterOperations: ['=', '<>', '<', '>', '<=', '>=', 'between'],
  });

  quantityCountLength = createColumnOptions({
    alignment: 'center',
    dataField: undefined,
    name: 'countlength',
    isBand: true,
    caption: this.translocoService.translate('estimateTakeoff.grid.quantity'),
    columns: [this.length, this.count],
    allowEditing: true,
    allowFiltering: true,
    allowSorting: false,
  });

  quantity = createColumnOptions({
    alignment: 'right',
    dataField: 'quantity',
    caption: this.translocoService.translate('estimateTakeoff.grid.quantity'),
    customCellTemplate: {
      templateName: 'quantityTemplate',
      component: QuantityCellTemplateComponent,
    },
    allowEditing: true,
    allowFiltering: true,
    editorOptions: { format: '#0.00', step: 0, showClearButton: true },
    validationRules: [
      createCustomRule({
        message: this.translocoService.translate('estimateTakeoff.assemblyQuantityMessage'),
        ignoreEmptyValue: false,
        reevaluate: true,
        validationCallback: this.validateAssemblyQuantity,
      }),
      createRangeRule({
        max: 9999999999.999,
        min: -9999999999.999,
        message: this.translocoService.translate('estimateTakeoff.quantityMessage'),
      }),
    ],
    allowSorting: false,
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    allowFiltering: true,
    caption: this.translocoService.translate('estimateTakeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('estimateTakeoff.grid.discountMultiplier'),
    customCellTemplate: {
      templateName: 'discountMultiplierTemplate',
      component: DiscountMultiplierCellTemplateComponent,
    },
    allowFiltering: true,
    allowSorting: false,
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: true,
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowSorting: false,
    allowFiltering: true,
  });

  pricePerUnit = createColumnOptions({
    dataField: 'priceLaborUnit',
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
    customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
    allowSorting: false,
    allowFiltering: true,
  });

  priceUnit = createColumnOptions({
    dataField: 'priceQuantity',
    alignment: 'right',
    allowEditing: false,
    caption: this.translocoService.translate('estimateTakeoff.grid.priceQuantity'),
  });

  laborUnit = createColumnOptions({
    dataField: 'laborQuantity',
    alignment: 'right',
    allowEditing: false,
    caption: this.translocoService.translate('estimateTakeoff.grid.laborQuantity'),
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('estimateTakeoff.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: true,
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.totalLabor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowSorting: false,
    allowFiltering: true,
  });

  drawing = createColumnOptions({
    dataField: 'drawingId',
    filterOperations: ['contains'],
    calculateDisplayValue: this.drawingCalculateDisplayValue.bind(this),
    calculateFilterExpression: this.drawingFilterExpression.bind(this),
    caption: this.translocoService.translate('estimateTakeoff.grid.drawing'),
    allowSorting: true,
    allowFiltering: true,
  });

  attachments = createColumnOptions({
    dataField: 'attachments',
    caption: this.translocoService.translate('estimateTakeoff.grid.attachments'),
    allowSorting: true,
    allowFiltering: false,
  });

  origin = createColumnOptions({
    dataField: 'origin',
    caption: this.translocoService.translate('estimateTakeoff.grid.origin'),
    allowSorting: true,
    allowFiltering: true,
    calculateFilterExpression: this.originFilterExpression,
  });

  validateAssemblyQuantity(eventArg) {
    if (eventArg.data.isAssembly && eventArg.value === 0 && !eventArg.data.assemblyType) {
      return false;
    }
    return true;
  }
  validateQuantity(eventArg) {
    if (eventArg.value === 0) {
      return false;
    }
    return true;
  }

  catalogFilterExpression(value) {
    return value === Catalog.CustomAssembly || value === Catalog.Custom
      ? [['Catalog', '=', Catalog.Custom], 'and', ['IsAssembly', '=', value === Catalog.CustomAssembly]]
      : ['Catalog', '=', value];
  }

  //returns the WorkBreakdown field with first letter lowercase: workBreakdownx
  formatWbsField(defaultTreeName: string) {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
    this.unsubscribe$.next();
  }

  originFilterExpression(value) {
    return value === Origin.Manual
      ? [['Origin', '=', Origin.Manual], 'or', ['Origin', '=', null]]
      : ['Origin', '=', value];
  }

  drawingCalculateDisplayValue(lineItem) {
    const drawing: Drawing = this.drawings.find((drawing) => drawing.id === lineItem.drawingId);
    return lineItem.origin === Origin.Model3D
      ? this.selectedEstimatePhysicalDrawings.find((physicalDrawing) => physicalDrawing.id === lineItem.drawingId)?.name
      : drawing == null
      ? this.translocoService.translate('estimateTakeoff.grid.noDrawing')
      : drawing.name;
  }

  drawingFilterExpression(value) {
    const matchingDrawingIds = this.drawings
      .filter((drawing) => drawing.name.includes(value))
      .map((drawing) => drawing.id);
    const noDrawingId = this.drawings.find((drawing) => drawing.id === drawing.estimateId)?.id;
    const query = [];
    const queryNoDrawing = [];
    // if No Drawing fits in the search, the line items for which the drawing was deleted should be displayed
    if (matchingDrawingIds.includes(noDrawingId)) {
      const noDrawings = this.drawings.length;
      // if a drawing was deleted, we need to include the items with ids different from what it is in drawing state
      for (let index = 0; index < noDrawings - 1; index++) {
        queryNoDrawing.push(['!', ['drawingId', '=', this.drawings[index].id]]);
        queryNoDrawing.push('and');
      }
      queryNoDrawing.push(['!', ['drawingId', '=', this.drawings[noDrawings - 1].id]]);
      query.push(queryNoDrawing);
      query.push('or');
    }
    // get the id for the drawings which include the searched value in name
    for (let index = 0; index < matchingDrawingIds.length - 1; index++) {
      query.push(['drawingId', '=', matchingDrawingIds[index]]);
      query.push('or');
    }
    query.push(['drawingId', '=', matchingDrawingIds[matchingDrawingIds.length - 1]]);
    return query;
  }

  countFilterExpression() {
    // 'this' keyword refers to the field's configuration
    // const field = this as any;

    // field.dataField = 'quantity';

    // const field2 = this as any;

    // field2.dataField = 'assemblyCount';

    // if (arguments[1] == null) {
    //   arguments[1] = '=';
    // }

    // // Append the the measureType=length condition to the default filter
    // return [
    //   [field.defaultCalculateFilterExpression.apply(field, arguments), 'and', ['measureType', '=', 'count']],
    //   'or',
    //   field2.defaultCalculateFilterExpression.apply(field2, arguments),
    // ];

    const value = arguments[0];
    let operator = arguments[1];

    if (operator == null) {
      operator = '=';
    }

    if (operator === 'between') {
      return [
        [
          ['quantity', '>=', value[0]],
          'and',
          ['quantity', '<=', value[1]],
          'and',
          ['measureType', '=', 'count'],
          'and',
          ['isAssembly', '=', 'false'],
        ],
        'or',
        [['assemblyCount', '>=', value[0]], 'and', ['assemblyCount', '<=', value[1]]],
      ];
    }

    return [
      [['quantity', operator, value], 'and', ['measureType', '=', 'count'], 'and', ['isAssembly', '=', 'false']],
      'or',
      ['assemblyCount', operator, value],
    ];
  }

  // lengthFilterExpression() {
  //   // 'this' keyword refers to the field's configuration
  //   const field = this as any;

  //   field.dataField = 'quantity';

  //   const field2 = this as any;

  //   field2.dataField = 'assemblyLength';

  //   if (arguments[1] == null) {
  //     arguments[1] = '=';
  //   }

  //   // Append the the measureType=length condition to the default filter
  //   return [
  //     [field.defaultCalculateFilterExpression.apply(field, arguments), 'and', ['measureType', '=', 'length']],
  //     'or',
  //     field2.defaultCalculateFilterExpression.apply(field2, arguments),
  //   ];
  // }

  lengthFilterExpression() {
    // 'this' keyword refers to the field's configuration
    const field = this as any;
    const value = arguments[0];
    let operator = arguments[1];

    if (operator == null) {
      operator = '=';
    }

    if (operator === 'between') {
      return [
        [
          ['quantity', '>=', value[0]],
          'and',
          ['quantity', '<=', value[1]],
          'and',
          ['measureType', '=', 'length'],
          'and',
          ['isAssembly', '=', 'false'],
        ],
        'or',
        [['assemblyLength', '>=', value[0]], 'and', ['assemblyLength', '<=', value[1]]],
      ];
    }

    return [
      [['quantity', operator, value], 'and', ['measureType', '=', 'length'], 'and', ['isAssembly', '=', 'false']],
      'or',
      ['assemblyLength', operator, value],
    ];
  }
}
