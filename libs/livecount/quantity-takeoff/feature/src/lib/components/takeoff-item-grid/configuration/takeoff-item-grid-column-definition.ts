import { Injectable } from '@angular/core';
import { createAsyncRule, createColumnOptions, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import mockTakeoffItems from '../../../assets/mock-data/takeoff-items.json';
import { CellValidationComponent } from '../templates/cell-validation/cell-validation.component';
import { CellValidationEditTemplateComponent } from '../templates/cell-validation-edit-template/cell-validation-edit-template.component';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    dataType: "string",
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.itemDescription'),
    allowEditing: true,
    allowSorting: true,
    allowFiltering: true,
    cssClass: 'item-description-class',
    width: '30%',
    allowFixing: true,
    allowResizing: true,
    fixed: true,
    validationRules: [
      createRequiredRule({
        type: 'required',
        message: this.translocoService.translate('quantityTakeoffFeature.validations.itemDescription.isRequired'),
      }),
      createAsyncRule({
        type: 'async',
        message: this.translocoService.translate('quantityTakeoffFeature.validations.itemDescription.mustBeUnique'),
        validationCallback: this.validateItemDescriptionUnique.bind(this),
        reevaluate: true,
      }),
    ],
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    dataType: "string",
    //calculateCellValue: (rowData) => this.getItemTypeValue(rowData),
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.itemType'),
    allowSorting: true,
    cssClass: 'item-type-class',
    width: '30%',
    allowFixing: true,
    allowResizing: true,
    allowFiltering: true,
    fixed: true,
    customCellTemplate: {
      templateName: 'itemTypeLookupTemplate',
      component: ItemTypeCellTemplateComponent,
    },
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

  getDefaultColumnDefinitions(field: string, caption: string){
    return createColumnOptions({
      dataField: field,
      dataType: "number",
      calculateCellValue: (rowData) => this.getQuantitiesValue(rowData, field),
      caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.'+caption),
      allowSorting: true,
      allowEditing: true,
      allowSearch: true,
      allowFiltering: true,
      width: '30%',
      visible: false,
      // customCellTemplate: {
      //   templateName: 'cellValidationTemplate',
      //   component: CellValidationComponent,
      // },
      // customEditCellTemplate: {
      //   templateName: 'cellValidationEditTemplate',
      //   component: CellValidationEditTemplateComponent,
      // },
    });
  }

  getQuantitiesValue(rowData, field){
    return rowData[field]?.value;
  }

  getItemTypeValue(rowData){
    return rowData.itemType?.name;
  }
  

}
