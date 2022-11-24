import { Injectable } from '@angular/core';
import { map, take } from 'rxjs/operators';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import {
  PriceLaborUnitCellTemplateComponent,
  SizeCellTemplateComponent,
  SizeEditCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import {
  createColumnOptions,
  MEPColumnOptions,
  createRangeRule,
  createRequiredRule,
  createAsyncRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class CustomItemGridColumnDefinition {
  private isSplitPriceAndLaborUnitEnabled = false;
  constructor(
    private translocoService: TranslocoService,
    private estimateItemService: EstimateLineItemService,
    private stateService: StateService
  ) {
    this.stateService.splitPriceAndLaborUnitEnabled$
      .pipe(take(1))
      .subscribe((enabled) => (this.isSplitPriceAndLaborUnitEnabled = enabled));
  }

  get catalogNumber(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'catalogNumber',
      caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
    });
  }

  get itemDescription(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemDescription',
      caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
      validationRules: [
        createRequiredRule({
          type: 'required',
          message: this.translocoService.translate('estimateTakeoff.itemDescriptionRequired'),
        }),
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('estimateTakeoff.itemDescriptionAndSizeMustBeUnique'),
          validationCallback: this.validateItemDescriptionUnique.bind(this),
          reevaluate: false,
        }),
      ],
    });
  }

  get material(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'material',
      caption: this.translocoService.translate('estimateTakeoff.grid.material'),
    });
  }

  get itemType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemType',
      caption: this.translocoService.translate('estimateTakeoff.grid.itemType'),
    });
  }

  get size(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'sizes',
      caption: this.translocoService.translate('estimateTakeoff.grid.size'),
      minWidth: 170,
      customCellTemplate: {
        templateName: 'sizeCellTemplate',
        component: SizeCellTemplateComponent,
      },
      customEditCellTemplate: {
        templateName: 'sizeEditCellTemplate',
        component: SizeEditCellTemplateComponent,
      },
      validationRules: [
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('estimateTakeoff.itemDescriptionAndSizeMustBeUnique'),
          validationCallback: this.validateItemDescriptionUnique.bind(this),
          reevaluate: true,
        }),
      ],
    });
  }

  get manufacturer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'manufacturer',
      caption: this.translocoService.translate('estimateTakeoff.grid.manufacturer'),
    });
  }

  get price(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'unitPrice',
      caption: this.translocoService.translate('estimateTakeoff.grid.price'),
      headerCellTemplate: 'currencyHeaderCell',
      cellTemplate: 'precisionTwoCell',
      validationRules: [
        createRangeRule({
          max: 99999.0,
          min: 0.0,
          message: this.translocoService.translate('estimateTakeoff.priceValidationMessage'),
        }),
      ],
    });
  }

  get labor(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'labor',
      caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
        'estimateTakeoff.grid.hrs'
      )})`,
      cellTemplate: 'precisionThreeCell',
      validationRules: [
        createRangeRule({
          min: 0.0,
          message: this.translocoService.translate('estimateTakeoff.laborGreater'),
        }),
      ],
    });
  }

  get priceLaborUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'priceLaborUnit',
      caption: this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit'),
      customCellTemplate: { templateName: 'priceLaborUnitTemplate', component: PriceLaborUnitCellTemplateComponent },
      visible: !this.isSplitPriceAndLaborUnitEnabled,
      validationRules: !this.isSplitPriceAndLaborUnitEnabled
        ? [
            createRangeRule({
              min: 1,
              message: this.translocoService.translate('estimateTakeoff.priceLaborValidationMessage'),
            }),
          ]
        : [],
    });
  }
  get priceUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'priceQuantity',
      caption: this.translocoService.translate('estimateTakeoff.grid.priceQuantity'),
      visible: this.isSplitPriceAndLaborUnitEnabled,
    });
  }
  get laborUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'laborQuantity',
      caption: this.translocoService.translate('estimateTakeoff.grid.laborQuantity'),
      visible: this.isSplitPriceAndLaborUnitEnabled,
    });
  }

  private validateItemDescriptionUnique(event) {
    return this.estimateItemService
      .customItemExists(event.data.itemId, event.data.estimateId, event.data.itemDescription, event.data.sizeString)
      .pipe(map((result) => !result))
      .toPromise();
  }
}
