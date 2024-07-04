import { Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  createColumnOptions,
  createRangeRule,
  createRequiredRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';
@Injectable()
export class ItemLibraryGridColumnDefinition {
  private columns = [];
  private columnsMultiLabor = [];

  constructor(private translocoService: TranslocoService) {
    this.setupColumns();
  }

  getColumns(): MEPColumnOptions[] {
    return this.columns;
  }

  getMultiLaborColumns(): MEPColumnOptions[] {
    return this.columnsMultiLabor;
  }

  private setupColumns() {
    this.columns = [
      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.catalogNumber`),
        dataField: 'itemProps.catalogNumber',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.description.caption`),
        dataField: 'description',
        sortIndex: 0,
        sortOrder: 'asc',
        validationRules: [
          createRequiredRule({
            message: this.translocoService.translate(`${featureScopeName}.columns.description.requiredError`),
          }),
        ],
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.size`),
        dataField: 'itemProps.size',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.material`),
        dataField: 'itemProps.material',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.itemType`),
        dataField: 'itemProps.itemType',
      }),

      createColumnOptions({
        allowEditing: true,
        dataField: 'itemProps.manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.columns.manufacturer`),
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: `${this.translocoService.translate(`${featureScopeName}.columns.price.caption`)}`,
        dataField: 'itemProps.unitPrice',
        dataType: 'number',
        cellTemplate: 'precisionTwoCell',
        editorOptions: { format: '#0.00', step: 0, showClearButton: false, min: 0 },
        validationRules: [
          createRangeRule({
            min: 0.0,
            max: 99999.0,
            message: `${this.translocoService.translate(`${featureScopeName}.columns.price.maxRangeError`)}`,
          }),
        ],
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.priceQuantity`),
        dataField: 'itemProps.priceQuantity',
        dataType: 'number',
        editorOptions: { step: 0, showClearButton: false, min: 1 },
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.laborHours`),
        cellTemplate: 'precisionThreeCell',
        dataField: 'itemProps.laborHours',
        dataType: 'number',
        editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
      }),

      // if(this.featureMultiLaborColumns) {
      // //TODOMMAR : move under TruEst_DEV_MultipleLaborColumns feature flag 
      // createColumnOptions({
      //     alignment: 'right',
      //     allowEditing: true,
      //     caption: this.translocoService.translate(`${featureScopeName}.columns.labor2Hours`),
      //     cellTemplate: 'precisionThreeCell',
      //     dataField: 'itemProps.labor2Hours',
      //    defaultSetCellValue(newData, value, currentRowData) {
      //       newData.itemProps.labor2Hours = 0.000;
      //    },
      //     dataType: 'number',
      //     editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
      //   }),
      // createColumnOptions({
      //     alignment: 'right',
      //     allowEditing: true,
      //     caption: this.translocoService.translate(`${featureScopeName}.columns.labor3Hours`),
      //     cellTemplate: 'precisionThreeCell',
      //     dataField: 'itemProps.labor3Hours',
      //     dataType: 'number',
      //     defaultSetCellValue(newData, value, currentRowData) {
      //       newData.itemProps.labor3Hours = 0.000;
      //     },
      //     editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
      //   }),
      // }

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.laborQuantity`),
        dataField: 'itemProps.laborQuantity',
        dataType: 'number',
        editorOptions: { step: 0, showClearButton: false, min: 1 },
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.measureType`),
        dataField: 'itemProps.measureType',
        lookup: {
          dataSource: [
            {
              key: 'count',
              text: this.translocoService.translate(`${featureScopeName}.columns.measureTypeLookup.count`),
            },
            {
              key: 'length',
              text: this.translocoService.translate(`${featureScopeName}.columns.measureTypeLookup.length`),
            },
          ],
          displayExpr: 'text',
          valueExpr: 'key',
        },
      }),
    ];

    this.columnsMultiLabor = [
      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.catalogNumber`),
        dataField: 'itemProps.catalogNumber',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.description.caption`),
        dataField: 'description',
        sortIndex: 0,
        sortOrder: 'asc',
        validationRules: [
          createRequiredRule({
            message: this.translocoService.translate(`${featureScopeName}.columns.description.requiredError`),
          }),
        ],
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.size`),
        dataField: 'itemProps.size',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.material`),
        dataField: 'itemProps.material',
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.itemType`),
        dataField: 'itemProps.itemType',
      }),

      createColumnOptions({
        allowEditing: true,
        dataField: 'itemProps.manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.columns.manufacturer`),
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: `${this.translocoService.translate(`${featureScopeName}.columns.price.caption`)}`,
        dataField: 'itemProps.unitPrice',
        dataType: 'number',
        cellTemplate: 'precisionTwoCell',
        editorOptions: { format: '#0.00', step: 0, showClearButton: false, min: 0 },
        validationRules: [
          createRangeRule({
            min: 0.0,
            max: 99999.0,
            message: `${this.translocoService.translate(`${featureScopeName}.columns.price.maxRangeError`)}`,
          }),
        ],
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.priceQuantity`),
        dataField: 'itemProps.priceQuantity',
        dataType: 'number',
        editorOptions: { step: 0, showClearButton: false, min: 1 },
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.laborHours`),
        cellTemplate: 'precisionThreeCell',
        dataField: 'itemProps.laborHours',
        dataType: 'number',
        editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.labor2Hours`),
        cellTemplate: 'precisionThreeCell',
        dataField: 'itemProps.labor2Hours',
        defaultSetCellValue(newData, value, currentRowData) {
          newData.itemProps.labor2Hours = 0.000;
        },
        dataType: 'number',
        editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
      }),
      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.labor3Hours`),
        cellTemplate: 'precisionThreeCell',
        dataField: 'itemProps.labor3Hours',
        dataType: 'number',
        defaultSetCellValue(newData, value, currentRowData) {
          newData.itemProps.labor3Hours = 0.000;
        },
        editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
      }),

      createColumnOptions({
        alignment: 'right',
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.laborQuantity`),
        dataField: 'itemProps.laborQuantity',
        dataType: 'number',
        editorOptions: { step: 0, showClearButton: false, min: 1 },
      }),

      createColumnOptions({
        allowEditing: true,
        caption: this.translocoService.translate(`${featureScopeName}.columns.measureType`),
        dataField: 'itemProps.measureType',
        lookup: {
          dataSource: [
            {
              key: 'count',
              text: this.translocoService.translate(`${featureScopeName}.columns.measureTypeLookup.count`),
            },
            {
              key: 'length',
              text: this.translocoService.translate(`${featureScopeName}.columns.measureTypeLookup.length`),
            },
          ],
          displayExpr: 'text',
          valueExpr: 'key',
        },
      }),
    ];

  }
}
