import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { AlternatesGroupingTemplateComponent } from '../templates/alternates-grouping-template.component';
import { ItemDescriptionCellTemplateComponent } from '../../../templates/item-description-cell-template.component';

@Injectable()
export class PricingResultsGridColumnDefinition {
  isCurrencySymbolVisible = false;

  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    this.stateService.isCurrencySymbolVisible$.subscribe((isVisible: boolean) => {
      this.isCurrencySymbolVisible = isVisible;
    });
  }

  get groupAlternate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'groupAlternate',
      visible: false,
      allowGrouping: true,
      groupIndex: 99,
      sortOrder: 'desc',
      customGroupCellTemplate: {
        templateName: 'alternatesGroupTemplate',
        component: AlternatesGroupingTemplateComponent,
      }
    });
  }
  get itemDescription(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemDescription',
      caption: this.translocoService.translate('distributorPricing.priceResultsGrid.itemDescription'),
      width: 400,
      allowFiltering: true,
      allowResizing: false,
      cssClass: 'itemDescriptionColumn',
      customCellTemplate: {
        templateName: 'itemDescriptionTemplate',
        component: ItemDescriptionCellTemplateComponent,
      }
    });
  }
  get size(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'size',
      caption: this.translocoService.translate('distributorPricing.priceResultsGrid.size'),
      allowFiltering: true,
    });
  }
  get priceQuantity(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'uom',
      caption: this.translocoService.translate('distributorPricing.priceResultsGrid.priceUnit'),
      alignment: 'right',
      allowFiltering: true,
    });
  }
  get quantity(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quantity',
      caption: this.translocoService.translate('distributorPricing.priceResultsGrid.quantity'),
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
    });
  }
  get acceptedPrice(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'acceptedPrice',
      caption: this.isCurrencySymbolVisible
        ? `${this.translocoService.translate('distributorPricing.priceResultsGrid.acceptedPrice')}
      (${this.translocoService.translate('distributorPricing.priceResultsGrid.currencySymbol')})`
        : `${this.translocoService.translate('distributorPricing.priceResultsGrid.acceptedPrice')}`,
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
      dataType: 'number',
    });
  }
  get budget(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'budget',
      caption: this.isCurrencySymbolVisible
        ? `${this.translocoService.translate('distributorPricing.priceResultsGrid.budget')}
      (${this.translocoService.translate('distributorPricing.priceResultsGrid.currencySymbol')})`
        : `${this.translocoService.translate('distributorPricing.priceResultsGrid.budget')}`,
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
    });
  }
}
