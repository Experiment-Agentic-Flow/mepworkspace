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
import { ConnectFileItem, SOURCE_FILE_ID_KEY } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { PropertyType } from '@hcworkspace/livecount/models/model';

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
      calculateDisplayValue: this.calculatePropertyDisplayValue(columnName),
    });
  }

  getNon3DPropertiesColumnConfiguration(id: string, name: string, unitSuffix: string, propertyType?: PropertyType) {
    const isQuantitativeProperty =
      !!unitSuffix || propertyType === PropertyType.Count || propertyType === PropertyType.Number;
    return createColumnOptions({
      width: 85,
      alignment: isQuantitativeProperty ? 'right' : 'left',
      dataField: id + '.value',
      name: id,
      dataType: isQuantitativeProperty ? 'number' : 'string',
      visible: true,
      caption: name + unitSuffix,
      allowEditing: true,
      allowSorting: true,
      allowSearch: true,
      allowFiltering: true,
      customCellTemplate: {
        templateName: 'cellValidationTemplate',
        component: CellValidationComponent,
      },
      calculateDisplayValue: this.calculatePropertyDisplayValue(id),
    });
  }

  private calculatePropertyDisplayValue(key: string): (rowData: any) => any {
    return (rowData) => {
      if (rowData[key]?.value && rowData[key].value === this.varies) {
        return this.translocoService.translate(`quantityTakeoffFeature.varies`);
      }
      return rowData[key]?.value;
    };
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

  private getDocumentName = (rowData: ConnectFileItem): string | undefined => {
    const documentNames = this.stateService.getAllDocumentNames();
    const findByDocId = (id: string) => documentNames.find((doc) => doc.id === id)?.name;

    // Parent rows: use consolidated drawing IDs
    if (rowData[SOURCE_FILE_ID_KEY] !== undefined) {
      const sourceId = rowData[SOURCE_FILE_ID_KEY];
      if (sourceId === OriginType.varies) {
        return this.translocoService.translate('quantityTakeoffFeature.varies');
      }
      return findByDocId(sourceId);
    }

    // Child rows (3D model elements): resolve document name directly from jobModelId
    if (rowData.origin !== OriginType.manual && rowData.jobModelId) {
      return findByDocId(rowData.jobModelId);
    }

    // Child rows (manual elements): collect unique drawing IDs from annotation properties,
    // then resolve and join their document names (e.g. "Floor Plan, Elevation")
    const drawingIds = new Set(
      Object.keys(rowData)
        .filter((key) => rowData[key]?.annotationId && rowData[key]?.drawingId)
        .map((key) => rowData[key].drawingId)
    );

    return [...drawingIds]
      .map((id) => findByDocId(id))
      .filter(Boolean)
      .join(', ');
  };
}
