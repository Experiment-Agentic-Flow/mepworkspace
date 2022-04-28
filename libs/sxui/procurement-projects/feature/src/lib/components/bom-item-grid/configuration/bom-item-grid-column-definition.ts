import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { BomItemIdGroupingTemplateComponent } from '../templates/bom-itemId-grouping-template.component';

@Injectable()
export class BomGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemId = createColumnOptions({
    dataField: 'itemId',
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
    allowGrouping: true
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
    allowGrouping: true
  });

  sourcePrice = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.estimatePrice'),
    dataField: 'sourcePrice',
  });

  priceQuantity = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.uom'),
    dataField: 'priceQuantity',
  });

  supplier = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.supplier'),
    dataField: 'supplierName',
    allowEditing: true,
    allowGrouping: true
  });

  supplierPrice = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.supplierPrice'),
    dataField: 'supplierPrice',
    allowEditing: true,
    alignment: 'right',
  });

  lastUpdated = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.lastUpdated'),
    dataType: 'date',
    format: getDateFormatter(false, this.translocoService.getActiveLang()),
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

  order = createColumnOptions({
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.Order#'),
    dataField: 'order',
  });
}
