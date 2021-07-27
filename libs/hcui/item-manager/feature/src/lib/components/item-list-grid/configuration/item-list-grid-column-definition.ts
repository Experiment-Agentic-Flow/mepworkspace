import { Injectable } from '@angular/core';
import { createColumnOptions, createRangeRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { StateService } from '../../../application-services/state.service';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ItemListGridColumnDefinition {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) {

  }

  get id(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'id',
      sortOrder: 'asc',
      visible: false,
      allowSorting: true,
    });
  }

  get catalogNumber(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'catalogNumber',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.catalogNumber'),
      allowFiltering: true,
    });
  }

  get description(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'description',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.description'),
      sortIndex: 1,
      sortOrder: 'asc',
      allowGrouping: true,
      allowFiltering: true,
    });
  }

  get sizeString(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'sizeString',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.sizeString'),
      allowFiltering: true,
    });
  }

  get material(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'material',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.material'),
      allowFiltering: true,
    });
  }

  get itemType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemType',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.itemType'),
      allowFiltering: true,
    });
  }

  get manufacturer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'manufacturer',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.manufacturer'),
      allowGrouping: true,
      allowFiltering: true,
    });
  }

  get price(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'price',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.price'),
      allowGrouping: true,
      allowFiltering: true,
    });
  }

  get labor(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.labor'),
      allowGrouping: true,
      allowFiltering: true,
    });
  }

  get pricePer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'pricePer',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.pricePer'),
      allowGrouping: true,
      allowFiltering: true,
    });
  }

  get quantityIs(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quantityIs',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.quantityIs'),
      allowGrouping: true,
      allowFiltering: true,
      width: 'auto'
    });
  }

  get itemSource(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemSource',
      allowEditing: false,
      caption: this.translocoService.translate('itemList.itemSource'),
      allowGrouping: true,
      allowFiltering: true,
      visible: false,
    });
  }
}
