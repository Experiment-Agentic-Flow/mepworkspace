import { computed, inject, Injectable, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import {
  WbsAuditTrailExtendedCellTemplateComponent,
  WbsExtendedEditCellTemplateComponent,
  WbsTagSelectCellTemplateComponent,
} from '@hcworkspace/hcui/wbs/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { DiscountMultiplierCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoService } from '@ngneat/transloco';
import { FeatureFlags } from '../../../../../../takeoff-flags';
import { StateService } from '../../../application-services/state.service';
import { CountLengthCellTemplateComponent } from '../../templates/count-length-cell-template/count-length-cell-template.component';
import { CountLengthEditCellTemplateComponent } from '../../templates/count-length-edit-cell-template/count-length-edit-cell-template.component';
import { SourceCellTemplateComponent } from '../../templates/source-cell-template/source-cell-template.component';

@Injectable()
export class TakeoffAuditTrailGridColumnDefinition {
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];

  private readonly hcuiWbsApi = inject(HcuiWbsApi);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  readonly isTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );

  drawings: Drawing[];
  selectedEstimatePhysicalDrawings: PhysicalDrawing[];

  constructor(
    private translocoService: TranslocoService,
    private stateService: StateService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.workBreakdownExtendedColumns = computed(() => {
      const wbsTrees = this.hcuiEstimatesApi.estimateWbsTreeList();
      const wbsTags = this.hcuiWbsApi.wbsNodesList();
      if (wbsTrees?.length) {
        return wbsTrees.map((tree) => {
          const tags = wbsTags.filter((node) => node.treeId === tree.id);

          const blankTag = {
            nodeKey: -1, //(Blank) value
            nodeValue: this.translocoService.translate('estimateTakeoffFeature.grid.blank'),
          };

          const filtersTags = [
            blankTag,
            ...tags.map((tag) => ({
              nodeKey: tag.nodeName,
              nodeValue: tag.nodeName,
            })),
          ];

          return createColumnOptions({
            dataField: this.formatWbsField(tree.name),
            caption: this.translocoService.translate('workBreakdownStructure.treeNames.' + tree.name),
            customCellTemplate: {
              templateName: 'wbsAuditTrailExtendedCellTemplate',
              component: WbsAuditTrailExtendedCellTemplateComponent,
            },
            customEditCellTemplate: this.isTruEst_DEV_ImproveWBS_TakeoffPanel()
              ? {
                templateName: 'wbsTagSelectCellTemplate',
                component: WbsTagSelectCellTemplateComponent,
              }
              : {
                templateName: 'wbsExtendedEditCellTemplate',
                component: WbsExtendedEditCellTemplateComponent,
              },
            allowEditing: true,
            minWidth: 100,
            allowFiltering: true,
            lookup: {
              dataSource: filtersTags,
              valueExpr: 'nodeKey',
              displayExpr: 'nodeValue',
            },
            calculateFilterExpression: (filterValue) => {
              return [this.formatWbsField(tree.name), '=', filterValue === -1 ? null : filterValue];
            },
          });
        });
      }
      return [];
    })();

    this.stateService.allActiveDrawings$
      .pipe(takeUntilDestroyed())
      .subscribe((allActiveDrawings: Drawing[]) => (this.drawings = allActiveDrawings));

    this.stateService.selectedEstimatePhysicalDrawings$
      .pipe(takeUntilDestroyed())
      .subscribe(
        (selectedEstimatePhysicalDrawings) => (this.selectedEstimatePhysicalDrawings = selectedEstimatePhysicalDrawings)
      );
  }

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.source'),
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
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.catalogueNumber'),
    allowSorting: false,
    allowFiltering: true,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemDescription'),
    width: 300,
    allowSorting: false,
    allowFiltering: true,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.size'),
    allowSorting: false,
    allowFiltering: true,
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.installationType'),
    allowSorting: false,
    allowFiltering: true,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.material'),
    allowSorting: false,
    allowFiltering: true,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.color'),
    allowSorting: false,
    allowFiltering: true,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.finish'),
    allowSorting: false,
    allowFiltering: true,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.manufacturer'),
    allowSorting: false,
    allowFiltering: true,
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
    allowFiltering: true,
    showInColumnChooser: false,
    calculateFilterExpression: this.lengthFilterExpression,
    filterOperations: ['=', '<>', '<', '>', '<=', '>=', 'between'],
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
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.quantity'),
    columns: [this.length, this.count],
    allowEditing: true,
    allowFiltering: true,
    allowSorting: false,
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    allowFiltering: true,
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.discountMultiplier'),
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
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: true,
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoffFeature.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoffFeature.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowSorting: false,
    allowFiltering: true,
  });

  priceUnit = createColumnOptions({
    dataField: 'priceQuantity',
    alignment: 'right',
    allowEditing: false,
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.priceQuantity'),
  });

  laborUnit = createColumnOptions({
    dataField: 'laborQuantity',
    alignment: 'right',
    allowEditing: false,
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.laborQuantity'),
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: true,
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('estimateTakeoffFeature.grid.totalLabor')} (${this.translocoService.translate(
      'estimateTakeoffFeature.grid.hrs'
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
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.drawing'),
    allowSorting: true,
    allowFiltering: true,
  });

  origin = createColumnOptions({
    dataField: 'origin',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.origin'),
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
    if (value === Catalog.CustomAssembly || value === Catalog.Custom) {
      return [['Catalog', '=', Catalog.Custom], 'and', ['IsAssembly', '=', value === Catalog.CustomAssembly]];
    } else if (value === Catalog.Luckins) {
      return [['Catalog', '=', Catalog.Luckins], 'or', ['Catalog', '=', Catalog.TopazComponent]];
    } else if (value === Catalog.TopazNaElectrical) {
      return [['Catalog', '=', Catalog.TopazNaElectrical], 'or', ['Catalog', '=', Catalog.TopazComponent]];
    } else {
      return ['Catalog', '=', value];
    }
  }

  //returns the WorkBreakdown field with first letter lowercase: workBreakdownx
  formatWbsField(defaultTreeName: string) {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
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
        ? this.translocoService.translate('estimateTakeoffFeature.grid.noDrawing')
        : drawing.name;
  }

  drawingFilterExpression(value) {
    const matchingDrawingIds = this.drawings
      .filter((drawing) => drawing.name.toLowerCase().includes(value.toLowerCase()))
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

  countFilterExpression(filterValue, selectedFilterOperation) {
    if (selectedFilterOperation == null) {
      selectedFilterOperation = '=';
    }

    if (selectedFilterOperation === 'between') {
      return [
        [
          ['quantity', '>=', filterValue[0]],
          'and',
          ['quantity', '<=', filterValue[1]],
          'and',
          ['measureType', '=', 'count'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyCount', '>=', filterValue[0]],
          'and',
          ['assemblyCount', '<=', filterValue[1]],
          'and',
          [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ];
    }

    return [
      [
        ['quantity', selectedFilterOperation, filterValue],
        'and',
        ['measureType', '=', 'count'],
        'and',
        ['assemblyType', '<>', 'C'],
        'and',
        ['assemblyType', '<>', 'L'],
        'and',
        ['assemblyType', '<>', 'LnC'],
      ],
      'or',
      [
        ['assemblyCount', selectedFilterOperation, filterValue],
        'and',
        [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
      ],
    ];
  }

  lengthFilterExpression(filterValue, selectedFilterOperation) {
    if (selectedFilterOperation == null) {
      selectedFilterOperation = '=';
    }

    if (selectedFilterOperation === 'between') {
      return [
        [
          ['quantity', '>=', filterValue[0]],
          'and',
          ['quantity', '<=', filterValue[1]],
          'and',
          ['measureType', '=', 'length'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyLength', '>=', filterValue[0]],
          'and',
          ['assemblyLength', '<=', filterValue[1]],
          'and',
          [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ];
    }

    return [
      [
        ['quantity', selectedFilterOperation, filterValue],
        'and',
        ['measureType', '=', 'length'],
        'and',
        ['assemblyType', '<>', 'C'],
        'and',
        ['assemblyType', '<>', 'L'],
        'and',
        ['assemblyType', '<>', 'LnC'],
      ],
      'or',
      [
        ['assemblyLength', selectedFilterOperation, filterValue],
        'and',
        [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
      ],
    ];
  }
}
