import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class SearchResultsAssemblyDetailGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    dataField: 'productName',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.itemDescription'),
    width: 125,
    allowSorting: false,
    allowFiltering: false,
  });

  size = createColumnOptions({
    dataField: 'componentName',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.size'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  base = createColumnOptions({
    dataField: 'calculationType',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.base'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  frequency = createColumnOptions({
    dataField: 'frequency',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.howOften'),
    allowSorting: false,
    allowFiltering: false,
    editorOptions: { format: '#0.00', step: 0.01 },
    width: 125,
  });

  quantity = createColumnOptions({
    dataField: 'quantity',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.howMany'),
    allowSorting: false,
    allowFiltering: false,
    editorOptions: { format: '#0.00', step: 0.01 },
    width: 125,
  });

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.catalogNumber'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  installationType = createColumnOptions({
    dataField: 'installationType',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.installationType'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturerName',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.manufacturerName'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  material = createColumnOptions({
    dataField: 'material',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.material'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  color = createColumnOptions({
    dataField: 'color',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.color'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  finish = createColumnOptions({
    dataField: 'finish',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.finish'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  quotedItem = createColumnOptions({
    dataType: 'boolean',
    dataField: 'isQuotedItem',
    caption: this.translocoService.translate('contentSearch.defaultComponents.detailGrid.quotedItem'),
    allowSorting: false,
    allowFiltering: false,
    width: 60,
    alignment: 'center',
  });
}
