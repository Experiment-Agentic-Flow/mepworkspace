import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class BomGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  manufacturer = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.manufacturer'),
    dataField: 'manufacturer',
  });

  catalogNumber = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.catalogNumber'),
    dataField: 'catalogNumber',
  });

  itemDescription = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.itemDescription'),
    dataField: 'itemDescription',
  });

  commodity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.commodity'),
    dataField: 'itemType',
  });

  estimatePrice = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.estimatePrice'),
    dataField: 'estimatePrice',
  });

  uom = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.uom'),
    dataField: 'uom',
  });

  supplier = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.supplier'),
    dataField: 'supplier',
    allowEditing: true,
  });

  supplierPrice = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.supplierPrice'),
    dataField: 'supplierPrice',
    allowEditing: true,
    alignment: 'right',
  });

  lastUpdated = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.lastUpdated'),
    dataField: 'lastUpdatedDate',
  });

  requiredQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.requiredQuantity'),
    dataField: 'requiredQuantity',
    alignment: 'right',
  });

  orderedQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.orderedQuantity'),
    dataField: 'orderedQuantity',
    alignment: 'right',
  });

  outstandingQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.outstandingQuantity'),
    dataField: 'outstandingQuantity',
    alignment: 'right',
  });

  Order = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.Order#'),
    dataField: 'Order',
  });
}
