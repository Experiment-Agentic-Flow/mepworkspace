import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { BomItemIdGroupingTemplateComponent } from '../templates/bom-itemId-grouping-template.component';
import { SupplierPriceCellTemplateComponent } from '../templates/supplier-price-cell-template.component';

@Injectable()
export class BomGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,

    private translocoLocaleService: TranslocoLocaleService
  ) {}

  itemId = createColumnOptions({
    dataField: 'itemId',
    name: 'itemId',
    visible: false,
    showInColumnChooser: false,
    groupIndex: 99,
    customGroupCellTemplate: {
      templateName: 'bomItemIdGroupTemplate',
      component: BomItemIdGroupingTemplateComponent,
    },
  });

  manufacturerName = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.manufacturer'),
    dataField: 'manufacturerName',
    name: 'manufacturerName',
    allowGrouping: true,
  });

  catalogNumber = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.catalogNumber'),
    dataField: 'catalogNumber',
    name: 'catalogNumber',
  });

  itemDescription = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.itemDescription'),
    dataField: 'itemDescription',
    name: 'itemDescription',
  });

  commodity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.commodity'),
    dataField: 'itemType',
    name: 'itemType',
    allowGrouping: true,
  });

  sourcePrice = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.estimatePrice'),
    dataField: 'sourcePrice',
    name: 'sourcePrice',
  });

  priceQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.uom'),
    dataField: 'priceQuantity',
    name: 'priceQuantity',
  });

  supplier = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.supplier'),
    dataField: 'supplierName',
    name: 'supplierName',
    allowEditing: true,
    allowGrouping: true,
  });

  supplierPrice = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.supplierPrice'),
    dataField: 'supplierPrice',
    name: 'supplierPrice',
    allowEditing: true,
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
  });

  requiredQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.requiredQuantity'),
    dataField: 'requiredQuantity',
    name: 'requiredQuantity',
    alignment: 'right',
  });

  orderedQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.orderedQuantity'),
    dataField: 'orderedQuantity',
    name: 'orderedQuantity',
    alignment: 'right',
  });

  outstandingQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.outstandingQuantity'),
    dataField: 'outstandingQuantity',
    name: 'outstandingQuantity',
    alignment: 'right',
  });

  order = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.Order#'),
    dataField: 'order',
    name: 'order',
  });

  localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
}
