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
    caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber')
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription')
  });

  material = createColumnOptions({
    dataField: 'material',
    caption: this.translocoService.translate('estimateTakeoff.grid.material')
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemType')
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('estimateTakeoff.grid.size')
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoff.grid.manufacturer')
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'price',
    caption: this.translocoService.translate('estimateTakeoff.grid.price'),
    headerCellTemplate: 'currencyHeaderCell'
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborHours',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    headerCellTemplate: 'defaultHeaderCell'
  });

  pricePerUnit = createColumnOptions({
    alignment: 'right',
    dataField: 'pricePerUnit',
    caption: this.translocoService.translate('estimateTakeoff.grid.pricePer')
  });

  quantityIs = createColumnOptions({
    dataField: 'quantityIs',
    caption: this.translocoService.translate('estimateTakeoff.grid.quantityIs')
  });
}
