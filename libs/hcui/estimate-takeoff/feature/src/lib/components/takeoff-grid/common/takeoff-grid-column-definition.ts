import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class TakeoffGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}
  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('takeoff.grid.catalogueNumber')
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('takeoff.grid.itemDescription')
  });

  material = createColumnOptions({
    dataField: 'material',
    caption: this.translocoService.translate('takeoff.grid.material')
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('takeoff.grid.itemType')
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('takeoff.grid.size')
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('takeoff.grid.manufacturer')
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'price',
    caption: this.translocoService.translate('takeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell'
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborHours',
    caption: `${this.translocoService.translate('takeoff.grid.labor')} (${this.translocoService.translate(
      'takeoff.grid.hrs'
    )})`,
    headerCellTemplate: 'defaultHeaderCell'
  });

  pricePerUnit = createColumnOptions({
    alignment: 'right',
    dataField: 'pricePerUnit',
    caption: this.translocoService.translate('takeoff.grid.pricePer')
  });

  quantityIs = createColumnOptions({
    dataField: 'quantityIs',
    caption: this.translocoService.translate('takeoff.grid.quantityIs')
  });
}
