import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { ItemListQuantityIsCellTemplateComponent } from '../templates/item-list-quantity-is-cell-template.component';

@Injectable({
  providedIn: 'root',
})
export class ItemListGridColumnDefinition {
  private isPriceAndLaborUnitFeatureEnabled = false;
  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    this.stateService.priceAndLaborUnitFeatureEnabled$
      .pipe(take(1))
      .subscribe((enabled) => (this.isPriceAndLaborUnitFeatureEnabled = enabled));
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
      caption: this.translocoService.translate('itemManagerFeature.itemList.catalogNumber'),
    });
  }

  get description(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'description',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.description'),
      sortIndex: 1,
      sortOrder: 'asc',
    });
  }

  get sizeString(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'sizeString',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.sizeString'),
    });
  }

  get material(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'material',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.material'),
    });
  }

  get itemType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemType',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.itemType'),
    });
  }

  get manufacturer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'manufacturer',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.manufacturer'),
    });
  }

  get price(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'price',
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.price'),
    });
  }

  get labor(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'labor',
      alignment: 'right',
      cellTemplate: 'precisionThreeCell',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.labor'),
    });
  }

  get pricePer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'pricePer',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.pricePer'),
      visible: !this.isPriceAndLaborUnitFeatureEnabled,
    });
  }

  get priceUnit(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'priceQuantity',
      alignment: 'right',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.priceUnit'),
      visible: this.isPriceAndLaborUnitFeatureEnabled,
    });
  }

  get laborUnit(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'laborQuantity',
      alignment: 'right',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.laborUnit'),
      visible: this.isPriceAndLaborUnitFeatureEnabled,
    });
  }

  get quantityIs(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quantityIs',
      allowEditing: false,
      customCellTemplate: {
        templateName: 'itemListQuantityIsTemplate',
        component: ItemListQuantityIsCellTemplateComponent,
      },
      caption: this.translocoService.translate('itemManagerFeature.itemList.quantityIs'),
      width: 'auto',
    });
  }

  get itemSource(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemSource',
      allowEditing: false,
      caption: this.translocoService.translate('itemManagerFeature.itemList.itemSource'),
      visible: false,
    });
  }
}
