import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { filter, takeWhile } from 'rxjs';
import { CountLengthCellTemplateComponent } from '../templates/count-length-cell-template/count-length-cell-template.component';

@Injectable()
export class TypicalItemsGridColumnDefinition {
  isAlive = true;
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];
  constructor(
    private translocoService: TranslocoService,
    private hcuiEstimatesApi: HcuiEstimatesApi
  ) {
    this.hcuiEstimatesApi.estimateWbsTreeList$
      .pipe(
        filter((wbsTrees) => wbsTrees && wbsTrees.length > 0),
        takeWhile(() => this.isAlive)
      )
      .subscribe((wbsTrees) => {
        this.workBreakdownExtendedColumns = wbsTrees.map((tree) => {
          return createColumnOptions({
            dataField: this.formatWbsField(tree.name),
            caption: this.translocoService.translate('workBreakdownStructure.treeNames.' + tree.name),
            // customCellTemplate: {
            //   templateName: 'wbsAuditTrailExtendedCellTemplate',
            //   component: WbsAuditTrailExtendedCellTemplateComponent,
            // },
            // customEditCellTemplate: {
            //   templateName: 'wbsExtendedEditCellTemplate',
            //   component: WbsExtendedEditCellTemplateComponent,
            // },
            allowEditing: true,
            minWidth: 100,
            allowFiltering: true,
          });
        });
      });
  }

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('typicals.typicalItems.grid.catalogueNumber'),
    allowSorting: false,
    allowFiltering: true,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('typicals.typicalItems.grid.itemDescription'),
    width: 300,
    allowSorting: false,
    allowFiltering: true,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('typicals.typicalItems.grid.size'),
    allowSorting: false,
    allowFiltering: true,
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('typicals.typicalItems.grid.installationType'),
    allowSorting: false,
    allowFiltering: true,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('typicals.typicalItems.grid.manufacturer'),
    allowSorting: false,
    allowFiltering: true,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('typicals.typicalItems.grid.material'),
    allowSorting: false,
    allowFiltering: true,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('typicals.typicalItems.grid.color'),
    allowSorting: false,
    allowFiltering: true,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('typicals.typicalItems.grid.finish'),
    allowSorting: false,
    allowFiltering: true,
  });

  length = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('typicals.typicalItems.grid.length'),
    dataField: 'length',
    name: 'length',
    width: 95,
    customCellTemplate: {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    allowEditing: false,
    allowSorting: false,
    allowFiltering: true,
    showInColumnChooser: false,
    calculateFilterExpression: this.lengthFilterExpression,
    filterOperations: ['=', '<>', '<', '>', '<=', '>=', 'between'],
  });

  count = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('typicals.typicalItems.grid.count'),
    dataField: 'count',
    name: 'count',
    width: 95,
    customCellTemplate: {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    allowEditing: false,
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
    caption: this.translocoService.translate('typicals.typicalItems.grid.quantity'),
    columns: [this.length, this.count],
    allowEditing: true,
    allowFiltering: true,
    allowSorting: false,
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    allowFiltering: true,
    caption: this.translocoService.translate('typicals.typicalItems.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('typicals.typicalItems.grid.discountMultiplier'),
    // customCellTemplate: {
    //   templateName: 'discountMultiplierTemplate',
    //   component: DiscountMultiplierCellTemplateComponent,
    // },
    allowFiltering: true,
    allowSorting: false,
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('typicals.typicalItems.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: true,
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('typicals.typicalItems.grid.labor')} (${this.translocoService.translate(
      'typicals.typicalItems.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowSorting: false,
    allowFiltering: true,
  });

  priceUnit = createColumnOptions({
    dataField: 'priceQuantity',
    alignment: 'right',
    allowEditing: false,
    caption: this.translocoService.translate('typicals.typicalItems.grid.priceQuantity'),
  });

  laborUnit = createColumnOptions({
    dataField: 'laborQuantity',
    alignment: 'right',
    allowEditing: false,
    caption: this.translocoService.translate('typicals.typicalItems.grid.laborQuantity'),
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('typicals.typicalItems.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: true,
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('typicals.typicalItems.grid.totalLabor')} (${this.translocoService.translate(
      'typicals.typicalItems.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowSorting: false,
    allowFiltering: true,
  });

  drawing = createColumnOptions({
    dataField: 'drawingId',
    filterOperations: ['contains'],
    // calculateDisplayValue: this.drawingCalculateDisplayValue.bind(this),
    // calculateFilterExpression: this.drawingFilterExpression.bind(this),
    caption: this.translocoService.translate('typicals.typicalItems.grid.drawing'),
    allowSorting: true,
    allowFiltering: true,
  });

  origin = createColumnOptions({
    dataField: 'origin',
    caption: this.translocoService.translate('typicals.typicalItems.grid.origin'),
    allowSorting: true,
    allowFiltering: true,
    //   calculateFilterExpression: this.originFilterExpression,
  });

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('typicals.typicalItems.grid.source'),
    //     customCellTemplate: {
    //       templateName: 'sourceTemplate',
    // //      component: SourceCellTemplateComponent,
    //     },
    allowSorting: false,
    allowFiltering: true,
    calculateFilterExpression: this.catalogFilterExpression,
  });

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
