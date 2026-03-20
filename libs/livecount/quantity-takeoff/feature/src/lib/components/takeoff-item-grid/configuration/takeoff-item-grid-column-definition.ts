import { Injectable } from '@angular/core';
import { createColumnOptions, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import { StateService } from '../../../application-services/state.service';
import { CustomCellTemplateComponent } from '../templates/custom-cell-template/custom-cell-template.component';
import { invisibleUnicodeText, stripInvisibleUnicodeCharacters } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ValidationCallbackData } from 'devextreme/common';
import { CellValidationComponent } from '../templates/cell-validation/cell-validation.component';
import { featureScopeName } from '../../../transloco.scope';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileItem } from '@hcworkspace/livecount/quantity-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridColumnDefinition {
  public static descriptionCustomValidation = function (cellData: ValidationCallbackData) {
    return stripInvisibleUnicodeCharacters(cellData.value ?? '') !== '';
  };

  private readonly varies = 'Varies';

  constructor(
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {}

  itemDescription = createColumnOptions({
    width: 200,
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
        message: this.translocoService.translate('quantityTakeoffFeature.validations.itemDescription.isRequired'),
      },
    ],
    calculateDisplayValue: (rowData) => {
      return (rowData.itemDescription as string)?.replace(
        invisibleUnicodeText,
        this.translocoService.translate(`quantityTakeoffFeature.itemDescription.unassigned`)
      );
    },
  });

  itemType = createColumnOptions({
    width: 70,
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
    calculateDisplayValue: (rowData) => {
      if (!rowData.itemType || typeof rowData.itemType !== 'string') return '';

      return this.translocoService.translate(`${featureScopeName}.itemTypes.${rowData.itemType}`);
    },
  });

  origin = createColumnOptions({
    width: 55,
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
    calculateDisplayValue: (rowData) => {
      if (rowData.origin === OriginType.manual) {
        return this.translocoService.translate(`quantityTakeoffFeature.origin.manual`);
      } else if (rowData.origin === OriginType.model3D) {
        return this.translocoService.translate(`quantityTakeoffFeature.origin.model3D`);
      } else if (rowData.origin === OriginType.varies) {
        return this.translocoService.translate(`quantityTakeoffFeature.origin.varies`);
      }
    },
  });

  documentName = createColumnOptions({
    width: 80,
    dataField: 'jobModelId',
    name: 'documentName',
    dataType: 'string',
    filterOperations: ['contains'],
    calculateFilterExpression: this.documentNameFilterExpression.bind(this),
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.sourceFile'),
    allowFiltering: true,
    customCellTemplate: {
      templateName: 'customCellTemplate',
      component: CustomCellTemplateComponent,
    },
    calculateDisplayValue: (rowData) => this.getDocumentName(rowData),
  });

  count = createColumnOptions({
    width: 85,
    alignment: 'right',
    dataField: 'count' + '.value',
    dataType: 'number',
    name: 'count',
    caption: this.translocoService.translate('quantityTakeoffFeature.columnHeaders.count'),
    allowEditing: true,
    allowSearch: true,
    allowFiltering: true,
    visible: true,
    customCellTemplate: {
      templateName: 'cellValidationTemplate',
      component: CellValidationComponent,
    },
  });

  getPropertiesColumnConfigurations(columnName: string, unitSuffix: string) {
    const isQuantitativeProperty = !!unitSuffix;
    return createColumnOptions({
      width: 85,
      alignment: isQuantitativeProperty ? 'right' : 'left',
      dataField: columnName + '.value',
      name: columnName,
      dataType: unitSuffix ? 'number' : 'string',
      visible: true,
      caption: columnName.split(',')[0] + unitSuffix,
      allowEditing: true,
      allowSorting: true,
      allowSearch: true,
      allowFiltering: true,
      customCellTemplate: {
        templateName: 'cellValidationTemplate',
        component: CellValidationComponent,
      },
      calculateDisplayValue: (rowData) => {
        if (rowData[columnName]?.value && rowData[columnName].value === this.varies) {
          return this.translocoService.translate(`quantityTakeoffFeature.varies`);
        }
        return rowData[columnName]?.value;
      },
    });
  }

  documentNameFilterExpression(value) {
    // a blank text is not checked against the document names
    if ((value?.trim() ?? '') === '') {
      return [];
    }

    const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();
    const matchingFileIds: string[] = documentNames
      .filter((document) => document.name?.toLowerCase().includes(value.toLowerCase()))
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

  private getDocumentName = (rowData: ConnectFileItem) => {
    const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();

    // For parent rows: use the pre-aggregated drawing IDs instead of recalculating from children
   if (rowData.aggregatedDrawingIds !== undefined) {
     const drawingIds = rowData.aggregatedDrawingIds;

     if (rowData.jobModelId && drawingIds.length > 0) {
       return this.translocoService.translate('quantityTakeoffFeature.varies');
     }
     if (drawingIds.length > 1) {
       return this.translocoService.translate('quantityTakeoffFeature.varies');
     }
     return documentNames.find((doc) => doc.id === drawingIds[0])?.name;
   }

    // For manual elements, skip jobModelId-based document names
    // but still check for drawing-based document names below
    if (rowData.origin !== OriginType.manual && !!rowData.jobModelId) {
      const jobModelId = rowData.jobModelId;
      const jobModelDocument = documentNames.find((doc) => doc.id === jobModelId);

      return jobModelDocument?.name;
    }

    // Check for drawing annotations (applies to both manual and model-based elements)
    const drawingIds = Object.keys(rowData)
      .filter((key) => !!rowData[key]?.annotationId)
      .map((key) => rowData[key].drawingId)
      .filter((drawingId) => !!drawingId);

    return [...new Set(drawingIds)]
      .map((drawingId) => {
        const document = documentNames.find((doc) => doc.id === drawingId);
        return document?.name;
      })
      .filter((name) => !!name)
      .join(', ');
  };
}
