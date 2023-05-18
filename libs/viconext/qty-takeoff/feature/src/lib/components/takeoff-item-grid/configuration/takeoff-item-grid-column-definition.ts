import { Injectable } from '@angular/core';
import { createAsyncRule, createColumnOptions, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import mockTakeoffItems from '../../../assets/mock-data/takeoff-items.json';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('qtyTakeoffFeature.columnHeaders.itemDescription'),
    allowEditing: true,
    allowSorting: false,
    cssClass: 'item-description-class',
    minWidth: 200,
    width: '30%',
    allowFixing: true,
    fixed: true,
    validationRules: [
      createRequiredRule({
        type: 'required',
        message: this.translocoService.translate('qtyTakeoffFeature.validations.itemDescription.isRequired'),
      }),
      createAsyncRule({
        type: 'async',
        message: this.translocoService.translate('qtyTakeoffFeature.validations.itemDescription.mustBeUnique'),
        validationCallback: this.validateItemDescriptionUnique.bind(this),
        reevaluate: true,
      }),
    ],
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('qtyTakeoffFeature.columnHeaders.itemType'),
    allowSorting: false,
    cssClass: 'item-type-class',
    minWidth: 200,
    width: '30%',
    allowFixing: true,
    fixed: true,
    customCellTemplate: {
      templateName: 'itemTypeLookupTemplate',
      component: ItemTypeCellTemplateComponent,
    },
  });

  length = createColumnOptions({
    dataField: 'length',
    caption: "Length",
    allowSorting: false,
    minWidth: 200,
    width: '30%'
  });

  count = createColumnOptions({
    dataField: 'count',
    caption: "Count",
    allowSorting: false,
    minWidth: 200,
    width: '30%'
  });

  width = createColumnOptions({
    dataField: 'width',
    caption: "Width",
    allowSorting: false,
    minWidth: 200,
    width: '30%'
  });

  height = createColumnOptions({
    dataField: 'height',
    caption: "Height",
    allowSorting: false,
    minWidth: 200,
    width: '30%'
  });

  netVolume = createColumnOptions({
    dataField: 'netVolume',
    caption: "Net volume",
    allowSorting: false,
    minWidth: 200,
    width: '30%'
  });

  grossVolume = createColumnOptions({
    dataField: 'grossVolume',
    caption: "Gross volume",
    allowSorting: false,
    minWidth: 200,
    width: '30%'
  });

  bottomSurfacingArea = createColumnOptions({
    dataField: 'bottomSurfacingArea',
    caption: "Bottom surfacing area",
    allowSorting: false,
    minWidth: 200,
    width: '30%'
  });

  private validateItemDescriptionUnique(event) {
    let takeoffItems: { id: string; itemDescription: string; itemType: string }[] = mockTakeoffItems;
    let duplicateItemFound = takeoffItems.find(
      (mockItem) =>
        mockItem.itemDescription.toLocaleLowerCase() === event.value.toLocaleLowerCase() &&
        mockItem.id !== event.data.id
    );
    return Promise.resolve(!duplicateItemFound);
  }
}
