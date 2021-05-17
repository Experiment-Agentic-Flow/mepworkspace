import { Injectable } from '@angular/core';
import { PriceLaborUnitCellTemplateComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class CustomItemGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { }
  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
    allowEditing: true,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    allowEditing: true,
  });

  material = createColumnOptions({
    dataField: 'material',
    caption: this.translocoService.translate('estimateTakeoff.grid.material'),
    allowEditing: true,
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemType'),
    allowEditing: true,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
    cssClass: 'read-only-cell',
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoff.grid.manufacturer'),
    allowEditing: true,
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('estimateTakeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowEditing: true,
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowEditing: true,
  });

  priceLaborUnit = createColumnOptions({
    alignment: 'right',
    dataField: 'priceLaborUnit',
    caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
    customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
    allowEditing: true,
  });
}
