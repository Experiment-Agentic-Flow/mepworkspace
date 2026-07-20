import { inject, Injectable, Signal } from '@angular/core';
import {
  MEPColumnOptions,
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  createRequiredRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../item-library-flags';
import { LaborHoursCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { createNetPriceRangeValidator } from '@hcworkspace/hcui/takeoff/shared/util';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

@Injectable()
export class ItemLibraryGridColumnDefinition {
  private readonly translocoService = inject(TranslocoService);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly translocoLocaleService = inject(TranslocoLocaleService);

  private readonly isSupplierPricingEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_SupplierPricing_CustomItems
  );

  getNAColumns(): MEPColumnOptions[] {
    const columns = [
      this.catalogNumber,
      this.description,
      this.size,
      this.material,
      this.itemType,
      this.manufacturer,
      this.unitPrice,
      this.discountMultiplier,
      this.netPrice,
      this.priceQuantity,
    ];
    if (this.isSupplierPricingEnabled()) {
      columns.push(this.upcCode);
    }
    columns.push(
      this.laborHours,
      this.labor2Hours,
      this.labor3Hours,
      this.necaNormal,
      this.necaDifficult,
      this.necaVeryDifficult,
      this.laborQuantity,
      this.measureType
    );
    return columns;
  }

  getUKColumns(): MEPColumnOptions[] {
    const columns = [
      this.catalogNumber,
      this.description,
      this.size,
      this.material,
      this.itemType,
      this.manufacturer,
      this.unitPrice,
      this.discountMultiplier,
      this.netPrice,
      this.priceQuantity,
    ];
    if (this.isSupplierPricingEnabled()) {
      columns.push(this.tsiCode);
    }
    columns.push(this.laborHours, this.labor2Hours, this.labor3Hours, this.laborQuantity, this.measureType);
    return columns;
  }

  private get catalogNumber() {
    return createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.catalogNumber`),
      dataField: 'itemProps.catalogNumber',
    });
  }

  private get description() {
    return createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.description.caption`),
      dataField: 'description',
      sortIndex: undefined,
      sortOrder: undefined,
      validationRules: [
        createRequiredRule({
          message: this.translocoService.translate(`${featureScopeName}.columns.description.requiredError`),
        }),
      ],
      allowHiding: false,
    });
  }

  private get size() {
    return createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.size`),
      dataField: 'itemProps.size',
    });
  }

  private get material() {
    return createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.material`),
      dataField: 'itemProps.material',
    });
  }

  private get itemType() {
    return createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.itemType`),
      dataField: 'itemProps.itemType',
    });
  }

  private get manufacturer() {
    return createColumnOptions({
      allowEditing: true,
      dataField: 'itemProps.manufacturer',
      caption: this.translocoService.translate(`${featureScopeName}.columns.manufacturer`),
    });
  }

  private get unitPrice() {
    return createColumnOptions({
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
          max: 999999999999.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.price.maxRangeError`)}`,
        }),
      ],
      setCellValue: (newData, value, currentRowData) => {
        newData.itemProps = { unitPrice: value };
        // Math.floor is used to avoid floating point arithmetic errors
        newData.itemProps.netPrice = Math.floor(value * currentRowData.itemProps.discountMultiplier * 100) / 100;
      },
      allowHiding: false,
    });
  }

  private get discountMultiplier() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: `${this.translocoService.translate(`${featureScopeName}.columns.discountMultiplier.caption`)}`,
      dataField: 'itemProps.discountMultiplier',
      dataType: 'number',
      cellTemplate: 'precisionThreeCell',
      editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 10.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.discountMultiplier.maxRangeError`)}`,
        }),
      ],
      setCellValue: (newData, value, currentRowData) => {
        newData.itemProps = { discountMultiplier: value };
        // Math.floor is used to avoid floating point arithmetic errors
        newData.itemProps.netPrice = Math.floor(value * currentRowData.itemProps.unitPrice * 100) / 100;
      },
      allowHiding: false,
    });
  }

  private get netPrice() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: `${this.translocoService.translate(`${featureScopeName}.columns.netPrice.caption`)}`,
      dataField: 'itemProps.netPrice',
      dataType: 'number',
      cellTemplate: 'precisionTwoCell',
      headerCellTemplate: 'currencyHeaderCell',
      editorOptions: { format: '#0.00', step: 0, showClearButton: false },
      validationRules: [
        createRangeRule({
          min: 0.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.netPrice.minRangeError`)}`,
        }),
        createCustomRule({
          reevaluate: true,
          validationCallback: createNetPriceRangeValidator(
            {
              message: (args) =>
                this.translocoService.translate(
                  `${featureScopeName}.columns.netPrice.netPriceDiscountMultiplierRange`,
                  {
                    maxNetPrice: this.translocoLocaleService.localizeNumber(args[0], 'decimal', undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }),
                  }
                ),
            },
            (data: { itemProps?: { unitPrice?: number } }) => data?.itemProps?.unitPrice
          ),
        }),
      ],
      setCellValue: (newData, value, currentRowData) => {
        newData.itemProps = { netPrice: value };

        if (!!currentRowData.itemProps.unitPrice) {
          // Math.floor is used to avoid floating point arithmetic errors
          newData.itemProps.discountMultiplier = Math.floor((value / currentRowData.itemProps.unitPrice) * 1000) / 1000;
        } else {
          newData.itemProps.discountMultiplier = 1;
          newData.itemProps.unitPrice = value;
        }
      },
      allowHiding: false,
    });
  }

  private get priceQuantity() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.priceQuantity`),
      dataField: 'itemProps.priceQuantity',
      dataType: 'number',
      editorOptions: { step: 0, showClearButton: false, min: 1 },
      allowHiding: false,
    });
  }

  private get laborHours() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.laborHours.caption`),
      customCellTemplate: {
        templateName: 'mepLaborHoursCell',
        component: LaborHoursCellTemplateComponent,
      },
      dataField: 'itemProps.laborHours',
      dataType: 'number',
      editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 99999.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.laborHours.maxRangeError`)}`,
        }),
      ],
      allowHiding: false,
    });
  }

  private get labor2Hours() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.labor2Hours.caption`),
      customCellTemplate: {
        templateName: 'mepLaborHoursCell',
        component: LaborHoursCellTemplateComponent,
      },
      dataField: 'itemProps.labor2Hours',
      dataType: 'number',
      editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 99999.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.labor2Hours.maxRangeError`)}`,
        }),
      ],
    });
  }

  private get labor3Hours() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.labor3Hours.caption`),
      customCellTemplate: {
        templateName: 'mepLaborHoursCell',
        component: LaborHoursCellTemplateComponent,
      },
      dataField: 'itemProps.labor3Hours',
      dataType: 'number',
      editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 99999.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.labor3Hours.maxRangeError`)}`,
        }),
      ],
    });
  }

  private get necaNormal() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.necaNormal.caption`),
      customCellTemplate: {
        templateName: 'mepLaborHoursCell',
        component: LaborHoursCellTemplateComponent,
      },
      dataField: 'itemProps.necaNormal',
      dataType: 'number',
      editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 99999.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.necaNormal.maxRangeError`)}`,
        }),
      ],
    });
  }

  private get necaDifficult() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.necaDifficult.caption`),
      customCellTemplate: {
        templateName: 'mepLaborHoursCell',
        component: LaborHoursCellTemplateComponent,
      },
      dataField: 'itemProps.necaDifficult',
      dataType: 'number',
      editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 99999.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.necaDifficult.maxRangeError`)}`,
        }),
      ],
    });
  }

  private get necaVeryDifficult() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.necaVeryDifficult.caption`),
      customCellTemplate: {
        templateName: 'mepLaborHoursCell',
        component: LaborHoursCellTemplateComponent,
      },
      dataField: 'itemProps.necaVeryDifficult',
      dataType: 'number',
      editorOptions: { format: '#0.000', step: 0, showClearButton: false },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 99999.0,
          message: `${this.translocoService.translate(`${featureScopeName}.columns.necaVeryDifficult.maxRangeError`)}`,
        }),
      ],
    });
  }

  private get laborQuantity() {
    return createColumnOptions({
      alignment: 'right',
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.laborQuantity`),
      dataField: 'itemProps.laborQuantity',
      dataType: 'number',
      editorOptions: { step: 0, showClearButton: false, min: 1 },
      allowHiding: false,
    });
  }

  private get measureType() {
    return createColumnOptions({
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
      allowHiding: false,
    });
  }

  private get upcCode() {
    return createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.priceCode`),
      dataField: 'itemProps.upc',
      dataType: 'string',
      validationRules: [
        {
          type: 'stringLength',
          max: 20,
          message: this.translocoService.translate(`${featureScopeName}.columns.priceCodeMaxLengthError`),
        },
      ],
      setCellValue: this.createPriceCodeSetter('upc'),
    });
  }

  private get tsiCode() {
    return createColumnOptions({
      allowEditing: true,
      caption: this.translocoService.translate(`${featureScopeName}.columns.priceCode`),
      dataField: 'itemProps.tsi',
      dataType: 'string',
      validationRules: [
        {
          type: 'stringLength',
          max: 20,
          message: this.translocoService.translate(`${featureScopeName}.columns.priceCodeMaxLengthError`),
        },
      ],
      setCellValue: this.createPriceCodeSetter('tsi'),
    });
  }

  private createPriceCodeSetter(fieldName: 'upc' | 'tsi') {
    return (newData, value) => {
      newData.itemProps = newData.itemProps || {};
      newData.itemProps[fieldName] = typeof value === 'string' ? value.trim() : value;
    };
  }
}
