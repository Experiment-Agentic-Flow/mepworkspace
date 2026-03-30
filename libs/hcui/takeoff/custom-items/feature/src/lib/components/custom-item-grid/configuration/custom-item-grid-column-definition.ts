import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { CustomItemValidationService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SizeCellTemplateComponent, SizeEditCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import {
  createColumnOptions,
  MEPColumnOptions,
  createRangeRule,
  createRequiredRule,
  createAsyncRule,
  createCustomRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { ValidationCallbackData } from 'devextreme-angular/common';
import { debounce } from 'lodash-es';
import { lastValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CustomItemGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    private customItemValidationService: CustomItemValidationService
  ) {}

  get catalogNumber(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'catalogNumber',
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.catalogueNumber'),
    });
  }

  get itemDescription(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemDescription',
      // editorOptions: {
      //   valueChangeEvent: 'change',
      // },
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.itemDescription'),
      validationRules: [
        createRequiredRule({
          type: 'required',
          message: this.translocoService.translate('takeoffCustomItemsFeature.itemDescriptionRequired'),
        }),
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('takeoffCustomItemsFeature.itemDescriptionAndSizeMustBeUnique'),
          validationCallback: this.validateItemUnique.bind(this),
          reevaluate: false,
        }),
      ],
    });
  }

  get material(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'material',
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.material'),
    });
  }

  get itemType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemType',
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.itemType'),
    });
  }

  get size(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'sizes',
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.size'),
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
        createCustomRule({
          type: 'custom',
          message: this.translocoService.translate('itemDetails.sizeInvalidFormatError'),
          validationCallback: this.validateSize.bind(this),
          reevaluate: true,
        }),
        createAsyncRule({
          type: 'async',
          message: this.translocoService.translate('takeoffCustomItemsFeature.itemDescriptionAndSizeMustBeUnique'),
          validationCallback: this.validateItemUnique.bind(this),
          reevaluate: true,
        }),
      ],
    });
  }

  get manufacturer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'manufacturer',
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.manufacturer'),
    });
  }

  get price(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'unitPrice',
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.price'),
      headerCellTemplate: 'currencyHeaderCell',
      cellTemplate: 'precisionTwoCell',
      validationRules: [
        createRangeRule({
          min: 0.0,
          message: this.translocoService.translate('takeoffCustomItemsFeature.priceValidationMessage'),
        }),
      ],
    });
  }

  get labor(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'labor',
      caption: `${this.translocoService.translate(
        'takeoffCustomItemsFeature.grid.labor'
      )} (${this.translocoService.translate('takeoffCustomItemsFeature.grid.hrs')})`,
      cellTemplate: 'precisionThreeCell',
      validationRules: [
        createRangeRule({
          min: 0.0,
          message: this.translocoService.translate('takeoffCustomItemsFeature.laborGreater'),
        }),
      ],
    });
  }
  get priceUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'priceQuantity',
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.priceQuantity'),
    });
  }
  get laborUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'laborQuantity',
      caption: this.translocoService.translate('takeoffCustomItemsFeature.grid.laborQuantity'),
    });
  }

  private validateItemUnique(event: ValidationCallbackData): Promise<boolean> {
    const originalValue = event.data[`${event.column.dataField}Original`];

    if (originalValue != null) {
      const isUnchanged = Array.isArray(event.value)
        ? event.value.length === originalValue.length && event.value.every((v: unknown, i: number) => v === originalValue[i])
        : event.value === originalValue;

      if (isUnchanged) {
        return Promise.resolve(true);
      }
    }
    return lastValueFrom(
      this.customItemValidationService
        .customItemExists(event.data.estimateId, event.data.itemDescription, event.data.sizeString)
        .pipe(map((result) => !result))
    );
  }

  private validateSize(event) {
    if ((event.value[1] || event.value[2]) && !event.value[0]) {
      return false;
    }

    if (event.value[2] && !event.value[1]) {
      return false;
    }
    return true;
  }
}
