import { computed, inject, Injectable, Signal } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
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
import { TranslocoService } from '@jsverse/transloco';
import { FeatureFlags } from '../../../../../../takeoff-flags';
import { CountLengthCellTemplateComponent } from '../../templates/count-length-cell-template/count-length-cell-template.component';
import { CountLengthEditCellTemplateComponent } from '../../templates/count-length-edit-cell-template/count-length-edit-cell-template.component';
import { SourceCellTemplateComponent } from '../../templates/source-cell-template/source-cell-template.component';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';

@Injectable()
export class TakeoffAuditTrailGridColumnDefinition {
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];
  drawing: MEPColumnOptions;

  private readonly hcuiWbsApi = inject(HcuiWbsApi);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly drawingsApi = inject(DrawingsApi);

  readonly isTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );

  drawings: Drawing[];
  selectedEstimatePhysicalDrawings: PhysicalDrawing[] = this.hcuiEstimatesApi.selectedEstimatePhysicalDrawings();

  constructor(
    private translocoService: TranslocoService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.workBreakdownExtendedColumns = computed(() => {
      const wbsTrees = this.hcuiEstimatesApi.estimateWbsTreeList();

      if (wbsTrees?.length) {
        return wbsTrees.map((tree) => {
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
            allowSorting: false,
            lookup: {
              dataSource: this.getFilterTagsForTree(tree),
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

    this.drawing = computed(() => {
      this.drawings = this.drawingsApi.allActiveDrawings();

      return createColumnOptions({
        dataField: 'drawingId',
        calculateDisplayValue: this.drawingCalculateDisplayValue.bind(this),
        caption: this.translocoService.translate('estimateTakeoffFeature.grid.drawing'),
        allowSorting: false,
        allowFiltering: true,
        lookup: {
          dataSource: this.drawings,
          valueExpr: 'id',
          displayExpr: function (item) {
            return item.numberText ? `${item.numberText} - ${item.name}` : item.name;
          },
        },
      });
    })();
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
    allowSorting: false,
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.priceQuantity'),
  });

  laborUnit = createColumnOptions({
    dataField: 'laborQuantity',
    alignment: 'right',
    allowEditing: false,
    allowSorting: false,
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
  
  createdDate = createColumnOptions({
    caption: 'Created Date',
    dataField: 'metadata.createdDate',
    allowSorting: true,
    visible: false,  
    sortOrder: 'desc',
    sortIndex: 0,
  });

  origin = createColumnOptions({
    dataField: 'origin',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.origin'),
    allowSorting: false,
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
    } else if (value === Catalog.AssemblyLibrary || value === AssemblyCategory.Designation) {
      return [
        ['Catalog', '=', Catalog.AssemblyLibrary],
        'and',
        ['AssemblyCategory', value === AssemblyCategory.Designation ? '=' : '<>', AssemblyCategory.Designation],
      ];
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
        : drawing.numberText
          ? `${drawing.numberText} - ${drawing.name}`
          : drawing.name;
  }

  updateWbsFilterDataSource(treeId: string) {
    const wbsTrees = this.hcuiEstimatesApi.estimateWbsTreeList();
    if (!wbsTrees?.length) {
      return null;
    }

    const matchedTree = wbsTrees.find((tree) => tree.id === treeId);
    if (!matchedTree) {
      return null;
    }

    const dataField = this.formatWbsField(matchedTree.name);
    const dataSource = [...this.getFilterTagsForTree(matchedTree)];

    return { dataField, dataSource };
  }

  private getFilterTagsForTree(tree: WorkBreakdownTree): { nodeKey: string | number; nodeValue: string }[] {
    const wbsTags = this.hcuiWbsApi.wbsNodesList();
    const tags = wbsTags.filter((node) => node.treeId === tree.id);

    const blankTag = {
      nodeKey: -1, //(Blank) value
      nodeValue: this.translocoService.translate('estimateTakeoffFeature.grid.blank'),
    };

    return [
      blankTag,
      ...tags.map((tag) => ({
        nodeKey: tag.nodeName,
        nodeValue: tag.nodeName,
      })),
    ];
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
