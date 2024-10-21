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

  constructor(
    private translocoService: TranslocoService,
  ) {
    this.setupColumns();
  }

  getColumns(isMultipleLaborEnabled, isAdditionalPricingColumnsEnabled, isUkLicense): MEPColumnOptions[] {
    if (isAdditionalPricingColumnsEnabled) {
      this.columns.splice(
        7,
        0,
        createColumnOptions({
          alignment: 'right',
          allowEditing: true,
          caption: `${this.translocoService.translate(`${featureScopeName}.columns.discountMultiplier.caption`)}`,
          dataField: 'itemProps.discountMultiplier',
          dataType: 'number',
          cellTemplate: 'precisionThreeCell',
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
          validationRules: [
            createRangeRule({
              min: 0.0,
              max: 99999.0,
              message: `${this.translocoService.translate(`${featureScopeName}.columns.discountMultiplier.minRangeError`)}`,
            }),
          ],
          setCellValue: (newData, value, currentRowData) => {
            newData.itemProps = { discountMultiplier: value };
            // Math.floor is used to avoid floating point arithmetic errors
            newData.itemProps.netPrice = Math.floor(value * currentRowData.itemProps.unitPrice * 100) / 100;
          },
        })
      );

      this.columns.splice(
        8,
        0,
        createColumnOptions({
          alignment: 'right',
          allowEditing: true,
          caption: `${this.translocoService.translate(`${featureScopeName}.columns.netPrice.caption`)}`,
          dataField: 'itemProps.netPrice',
          dataType: 'number',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          editorOptions: { format: '#0.00', step: 0, showClearButton: false, min: 0 },
          validationRules: [
            createRangeRule({
              min: 0.0,
              max: 99999.0,
              message: `${this.translocoService.translate(`${featureScopeName}.columns.netPrice.maxRangeError`)}`,
            }),
          ],
          setCellValue: (newData, value, currentRowData) => {
            newData.itemProps = { netPrice: value };

            if (!!currentRowData.itemProps.unitPrice) {
              // Math.floor is used to avoid floating point arithmetic errors
              newData.itemProps.discountMultiplier = Math.floor(value / currentRowData.itemProps.unitPrice * 1000) / 1000;
            } else {
              newData.itemProps.discountMultiplier = 1;
              newData.itemProps.unitPrice = value;
            }
          },
        })
      );

      this.columns.find((column) => column.dataField === 'itemProps.unitPrice').setCellValue = (
        newData,
        value,
        currentRowData
      ) => {
        newData.itemProps = { unitPrice: value };
        // Math.floor is used to avoid floating point arithmetic errors
        newData.itemProps.netPrice = Math.floor(value * currentRowData.itemProps.discountMultiplier * 100) / 100;
      };
    }

    //If the multiple labor FF is enabled add labor2 and labor3 columns
    //TODO HON-27772 - TruEst_DEV_MultipleLaborColumns - After the FF is removed move the columns declaration in setup
    let insertionIndex = isAdditionalPricingColumnsEnabled ? 11 : 9;
    if (isMultipleLaborEnabled) {
      this.columns.splice(
        insertionIndex++,
        0,
        createColumnOptions({
          alignment: 'right',
          allowEditing: true,
          caption: this.translocoService.translate(`${featureScopeName}.columns.labor2Hours.caption`),
          cellTemplate: 'precisionThreeCell',
          dataField: 'itemProps.labor2Hours',
          dataType: 'number',
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
          validationRules: [
            createRangeRule({
              min: 0.0,
              max: 99999.0,
              message: `${this.translocoService.translate(`${featureScopeName}.columns.labor2Hours.maxRangeError`)}`,
            }),
          ],
        })
      );

      this.columns.splice(
        insertionIndex++,
        0,
        createColumnOptions({
          alignment: 'right',
          allowEditing: true,
          caption: this.translocoService.translate(`${featureScopeName}.columns.labor3Hours.caption`),
          cellTemplate: 'precisionThreeCell',
          dataField: 'itemProps.labor3Hours',
          dataType: 'number',
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
          validationRules: [
            createRangeRule({
              min: 0.0,
              max: 99999.0,
              message: `${this.translocoService.translate(`${featureScopeName}.columns.labor3Hours.maxRangeError`)}`,
            }),
          ],
        })
      );

      //NECA columns are not available for UK license
      if (!isUkLicense) {
        this.columns.splice(
          insertionIndex++,
          0,
          createColumnOptions({
            alignment: 'right',
            allowEditing: true,
            caption: this.translocoService.translate(`${featureScopeName}.columns.necaNormal.caption`),
            cellTemplate: 'precisionThreeCell',
            dataField: 'itemProps.necaNormal',
            dataType: 'number',
            editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
            validationRules: [
              createRangeRule({
                min: 0.0,
                max: 99999.0,
                message: `${this.translocoService.translate(`${featureScopeName}.columns.necaNormal.maxRangeError`)}`,
              }),
            ],
          })
        );

        this.columns.splice(
          insertionIndex++,
          0,
          createColumnOptions({
            alignment: 'right',
            allowEditing: true,
            caption: this.translocoService.translate(`${featureScopeName}.columns.necaDifficult.caption`),
            cellTemplate: 'precisionThreeCell',
            dataField: 'itemProps.necaDifficult',
            dataType: 'number',
            editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
            validationRules: [
              createRangeRule({
                min: 0.0,
                max: 99999.0,
                message: `${this.translocoService.translate(`${featureScopeName}.columns.necaDifficult.maxRangeError`)}`,
              }),
            ],
          })
        );

        this.columns.splice(
          insertionIndex++,
          0,
          createColumnOptions({
            alignment: 'right',
            allowEditing: true,
            caption: this.translocoService.translate(`${featureScopeName}.columns.necaVeryDifficult.caption`),
            cellTemplate: 'precisionThreeCell',
            dataField: 'itemProps.necaVeryDifficult',
            dataType: 'number',
            editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
            validationRules: [
              createRangeRule({
                min: 0.0,
                max: 99999.0,
                message: `${this.translocoService.translate(`${featureScopeName}.columns.necaVeryDifficult.maxRangeError`)}`,
              }),
            ],
          })
        );
      }
    }

    return this.columns;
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
        headerCellTemplate: 'currencyHeaderCell',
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
        caption: this.translocoService.translate(`${featureScopeName}.columns.laborHours.caption`),
        cellTemplate: 'precisionThreeCell',
        dataField: 'itemProps.laborHours',
        dataType: 'number',
        editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
        validationRules: [
          createRangeRule({
            min: 0.0,
            max: 99999.0,
            message: `${this.translocoService.translate(`${featureScopeName}.columns.laborHours.maxRangeError`)}`,
          }),
        ],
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
