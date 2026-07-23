import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { BomOrderCalculationService } from '../../../services/bom-order-calculation.service';
import { BomComponentIdGroupingTemplateComponent } from '../templates/bom-componentid-grouping/bom-componentid-grouping-template.component';
import { BomSupplierGroupingTemplateComponent } from '../templates/bom-supplier-grouping-template.component';
import { QuoteAndOrderNotificationCellTemplateComponent } from '../templates/quote-and-order-notification-cell-template.component';
import { SupplierPriceCellTemplateComponent } from '../templates/supplier-price-cell-template.component';
import { ItemDescriptionCellTemplateComponent } from '../templates/item-description-cell-template.component';

@Injectable()
export class BomGridColumnDefinition {
  constructor(
    private bomOrderCalculationService: BomOrderCalculationService,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  componentId = createColumnOptions({
    dataField: 'componentId',
    name: 'componentId',
    visible: false,
    showInColumnChooser: false,
    groupIndex: 99,
    customGroupCellTemplate: {
      templateName: 'bomComponentIdGroupTemplate',
      component: BomComponentIdGroupingTemplateComponent,
    },
  });

  manufacturerName = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.manufacturer'),
    dataField: 'manufacturerName',
    name: 'manufacturerName',
    allowGrouping: true,
    allowFiltering: true,
  });

  catalogNumber = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.catalogNumber'),
    dataField: 'catalogNumber',
    name: 'catalogNumber',
    allowFiltering: true,
  });

  description = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.itemDescription'),
    dataField: 'description',
    name: 'description',
    allowFiltering: true,
    customCellTemplate: {
      templateName: 'itemDescriptionCellTemplate',
      component: ItemDescriptionCellTemplateComponent,
    },
  });

  commodity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.commodity'),
    dataField: 'productType',
    name: 'productType',
    allowGrouping: true,
    allowFiltering: true,
  });

  costCode = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.costCode'),
    dataField: 'costCode',
    name: 'costCode',
    allowGrouping: true,
    allowEditing: true,
    allowFiltering: true,
    dataType: 'string',
    minWidth: 100,
  });

  sourcePrice = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.estimatePrice'),
    dataField: 'sourcePrice',
    name: 'sourcePrice',
    alignment: 'right',
    allowFiltering: true,
    customCellTemplate: {
      templateName: 'supplierPriceCellTemplate',
      component: SupplierPriceCellTemplateComponent,
    },
  });

  priceQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.uom'),
    dataField: 'priceQuantity',
    name: 'priceQuantity',
    allowFiltering: true,
  });

  supplier = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.supplier'),
    dataField: 'supplierName',
    name: 'supplierName',
    allowEditing: false,
    allowGrouping: true,
    allowFiltering: true,
    calculateDisplayValue: this.calculateSupplierNameValue.bind(this),
    calculateCellValue: this.calculateSupplierNameCellValue.bind(this),
    customGroupCellTemplate: {
      templateName: 'customBomGroupCellTemplate',
      component: BomSupplierGroupingTemplateComponent,
    },
  });

  supplierPrice = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.supplierPrice'),
    dataField: 'supplierPrice',
    name: 'supplierPrice',
    allowEditing: false,
    allowFiltering: true,
    customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
    editorOptions: { format: '#0.00', step: 0, showClearButton: true },
    alignment: 'right',
    validationRules: [
      createRangeRule({
        min: 0.0,
      }),
    ],
    customCellTemplate: {
      templateName: 'supplierPriceCellTemplate',
      component: SupplierPriceCellTemplateComponent,
    },
  });

  lastUpdated = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.lastUpdated'),
    dataType: 'date',
    format: getDateFormatter(false, this.translocoService.getActiveLang()),
    dataField: 'lastUpdatedDate',
    name: 'lastUpdatedDate',
    allowFiltering: true,
  });

  requiredQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.requiredQuantity'),
    dataField: 'requiredQuantity',
    name: 'requiredQuantity',
    alignment: 'right',
    allowFiltering: true,
  });

  orderedQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.orderedQuantity'),
    dataField: 'orderedQuantity',
    name: 'orderedQuantity',
    alignment: 'right',
    allowFiltering: true,
    calculateCellValue: (rowData) => {
      return this.bomOrderCalculationService.calculateOrderedQuantity(rowData.orders);
    },
  });

  outstandingQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.outstandingQuantity'),
    dataField: 'outstandingQuantity',
    name: 'outstandingQuantity',
    alignment: 'right',
    allowFiltering: true,
    calculateCellValue: (rowData) => {
      return this.bomOrderCalculationService.calculateOutstandingQuantity(rowData.requiredQuantity, rowData.orders);
    },
  });

  order = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.Quote/Order#'),
    minWidth: 120,
    dataField: 'orders',
    name: 'order',
    customCellTemplate: {
      templateName: 'quoteAndOrderNotificationCellTemplate',
      component: QuoteAndOrderNotificationCellTemplateComponent,
    },
  });

  private localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });

  calculateSupplierNameValue(bomLineModel: any) {
    return bomLineModel.supplierId && bomLineModel.supplierName && bomLineModel.supplierName.trim() !== ''
      ? bomLineModel.supplierName
      : null;
  }

  calculateSupplierNameCellValue(bomLineModel: any) {
    return bomLineModel.supplierId ? bomLineModel.supplierName : null;
  }
}
