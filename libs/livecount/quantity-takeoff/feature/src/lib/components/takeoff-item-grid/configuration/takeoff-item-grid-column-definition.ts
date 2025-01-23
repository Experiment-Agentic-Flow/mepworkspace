import { Injectable } from '@angular/core';
import { createColumnOptions, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import { CellValidationComponent } from '../templates/cell-validation/cell-validation.component';
import { CellValidationEditTemplateComponent } from '../templates/cell-validation-edit-template/cell-validation-edit-template.component';
import { StateService } from '../../../application-services/state.service';
import { CustomCellTemplateComponent } from '../templates/custom-cell-template/custom-cell-template.component';
import { stripInvisibleUnicodeCharacters } from '../../../constants/take-off-item-description.constants';
import { ValidationCallbackData } from 'devextreme/common';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridColumnDefinition {

  public static descriptionCustomValidation = function(cellData: ValidationCallbackData) {
    return stripInvisibleUnicodeCharacters(cellData.value ?? '') !== ''
  }

  constructor(
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {}

  itemDescription = createColumnOptions({
    width:200,
    dataField: 'itemDescription',
    name: 'itemDescription',
    dataType: 'string',
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.itemDescription'),
    allowEditing: true,
    allowFiltering: true,
    cssClass: 'item-description-class',
    allowFixing: true,
    fixed: true,
    customCellTemplate: {
      templateName: 'customCellTemplate',
      component: CustomCellTemplateComponent,
    },
    validationRules: [
      createRequiredRule({
        type: 'required',
        message: this.translocoService.translate('quantityTakeoffFeature.validations.itemDescription.isRequired'),
      }),
      {
        type: 'custom',
        validationCallback: TakeoffItemGridColumnDefinition.descriptionCustomValidation,
        message: this.translocoService.translate('quantityTakeoffFeature.validations.itemDescription.isRequired')
      }
    ],
  });

  itemType = createColumnOptions({
    width:70,
    dataField: 'itemType',
    name: 'itemType',
    dataType: 'string',
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.itemType'),
    allowEditing: true,
    allowFiltering: true,
    fixed: true,
    cssClass: 'item-type-class',
    allowFixing: true,
    customCellTemplate: {
      templateName: 'customCellTemplate',
      component: CustomCellTemplateComponent,
    },
    customEditCellTemplate: {
      templateName: 'itemTypeLookupTemplate',
      component: ItemTypeCellTemplateComponent,
    },
  });

  origin = createColumnOptions({
    width:55,
    dataField: 'origin',
    name: 'origin',
    dataType: 'string',
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.origin'),
    allowEditing: false,
    allowFiltering: true,
    allowSearch: true,
    visible: true,
    visibleIndex: 3,
    customCellTemplate: {
      templateName: 'customCellTemplate',
      component: CustomCellTemplateComponent,
    },
  });

  documentName = createColumnOptions({
    width:80,
    dataField: 'jobModelId',
    name: 'documentName',
    dataType: 'string',
    filterOperations: ['contains'],
    calculateFilterExpression: this.documentNameFilterExpression.bind(this),
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.documentName'),
    allowFiltering: true,
    customCellTemplate: {
      templateName: 'customCellTemplate',
      component: CustomCellTemplateComponent,
    },
  });

  getDefaultColumnDefinitions(field: string, caption: string, unitSuffix: string) {
    return createColumnOptions({
      width: 85,
      alignment: 'right',
      dataField: field + '.value',
      dataType: 'number',
      name: field,
      caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.' + caption) + unitSuffix,
      allowEditing: true,
      allowSearch: true,
      allowFiltering: true,
      visible: false,
      customCellTemplate: {
        templateName: 'cellValidationTemplate',
        component: CellValidationComponent,
      },
      customEditCellTemplate: {
        templateName: 'cellValidationEditTemplate',
        component: CellValidationEditTemplateComponent,
      },
    });
  }

  getPropertiesColumnConfigurations(columnName: string) {
    return createColumnOptions({
      width: 85,
      dataField: columnName,
      name: columnName,
      dataType: 'string',
      visible: false,
      caption: columnName.split(',')[0], // to show only propertyName
      allowEditing: false,
      allowSorting: false,
      allowSearch: true,
      allowFiltering: true,
      cellTemplate: 'customCellTemplate' as any, //For dynamic columns, the Custom cell templates are not rendered properly so defining cellTemplate explicitly
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: CustomCellTemplateComponent,
      },
    });
  }

  documentNameFilterExpression(value) {
    // a blank text is not checked against the document names
    if ((value?.trim() ?? '') === '') {
      return [];
    }

    const regex = new RegExp(value, `i`);
    const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();
    const matchingFileIds: string[] = documentNames
      .filter((document) => regex.test(document.name))
      .map((document) => document.id);

    if (matchingFileIds.length === 0) {
      // This represents a query having no corresponding records
      return ['jobModelId', '=', ''];
    }

    const query = [];
    for (let index = 0; index < matchingFileIds.length - 1; index++) {
      query.push(['jobModelId', '=', matchingFileIds[index]]);
      query.push('or');
    }
    query.push(['jobModelId', '=', matchingFileIds[matchingFileIds.length - 1]]);
    return query;
  }
}
