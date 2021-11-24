import { Injectable, OnDestroy } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  createColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class TakeoffItemToReplaceGridColumnDefinition implements OnDestroy {
  isAlive = true;

  constructor(private translocoService: TranslocoService) {}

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

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.totalLabor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
  });

  catalogFilterExpression(value) {
    return value === Catalog.CustomAssembly || value === Catalog.Custom
      ? [['Catalog', '=', Catalog.Custom], 'and', ['IsAssembly', '=', value === Catalog.CustomAssembly]]
      : ['Catalog', '=', value];
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
