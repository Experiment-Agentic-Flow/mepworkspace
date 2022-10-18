import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MeasureTypeCellTemplateComponent,
  PriceLaborUnitCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class TakeoffItemToReplaceGridColumnDefinition {
  constructor(public translocoService: TranslocoService) {}

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    width: 300,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
  });

  itemIs = createColumnOptions({
    dataField: 'measureType',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemIs'),
    customCellTemplate: {
      templateName: 'measureTypeTemplate',
      component: MeasureTypeCellTemplateComponent,
    },
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemType'),
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoff.grid.manufacturer'),
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
  });

  pricePerUnit = createColumnOptions({
    dataField: 'priceLaborUnit',
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
    customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
  });

  priceUnit = createColumnOptions({
    dataField: 'priceQuantity',
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoff.grid.priceUnit'),
  });

  laborUnit = createColumnOptions({
    dataField: 'laborQuantity',
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoff.grid.laborUnit'),
  });
}
