import { inject, Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { Subject, takeUntil } from 'rxjs';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { WbsColumnFactory } from '@hcworkspace/hcui/wbs/feature';

@Injectable()
export class TakeoffAuditTrailTypicalDetailGridColumnDefinition {
  isAlive = true;
  wbsColumns: MEPColumnOptions[] = [];
  private readonly unsubscribe$ = new Subject<void>();
  drawings: Drawing[];
  physicalDrawings: PhysicalDrawing[];

  private readonly wbsColumnFactory = inject(WbsColumnFactory);

  constructor(
    private translocoService: TranslocoService,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private drawingsApi: DrawingsApi
  ) {

    this.wbsColumns = this.wbsColumnFactory.createColumns({
      allowFiltering: true,
      allowEditing: true,
    });

    // Add setCellValue handler to each WBS column to manage wbs + wbsMetadata updates
    this.wbsColumns.forEach((column) => {
      var wbsDataField = column.dataField;
      const wbsMetadataField = 'wbsMetadata';
      column.setCellValue = (newData, wbsNodeWithMetadata, currentData) => {
        // Update or remove metadata on the line depending on if a tag was selected or cleared
        const selectedTag = wbsNodeWithMetadata.value;
        const updatedMetadata = { ...(currentData[wbsMetadataField] || {}) };
        if (selectedTag) {
          updatedMetadata[wbsDataField] = {
            forestId: wbsNodeWithMetadata.forestId,
            nodeId: wbsNodeWithMetadata.nodeId,
            treeId: wbsNodeWithMetadata.treeId,
            categoryName: wbsNodeWithMetadata.categoryName,
          };
        } else {
          delete updatedMetadata[wbsDataField];
        }
        newData[wbsDataField] = selectedTag; // set the tag value
        newData[wbsMetadataField] = updatedMetadata; // set new metadata
      };
    });

    this.drawingsApi.allActiveDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((allActiveDrawings: Drawing[]) => (this.drawings = allActiveDrawings));

    this.hcuiEstimatesApi.selectedEstimatePhysicalDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((physicalDrawings) => (this.physicalDrawings = physicalDrawings));
  }

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.catalogueNumber'),
    allowSorting: false,
    allowFiltering: false,
    width: 150,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemDescription'),
    width: 300,
    allowSorting: false,
    allowFiltering: false,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.size'),
    allowSorting: false,
    allowFiltering: false,
    width: 135,
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.installationType'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.manufacturer'),
    allowSorting: false,
    allowFiltering: false,
    width: 150,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.material'),
    allowSorting: false,
    allowFiltering: false,
    width: 100,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.color'),
    allowSorting: false,
    allowFiltering: false,
    width: 75,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.finish'),
    allowSorting: false,
    allowFiltering: false,
    width: 75,
  });

  drawing = createColumnOptions({
    dataField: 'drawingId',
    calculateDisplayValue: this.drawingCalculateDisplayValue.bind(this),
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.drawing'),
    allowSorting: false,
    width: 150,
  });

  length = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.length'),
    dataField: 'length',
    name: 'length',
    width: 95,
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: false,
    calculateDisplayValue: this.lengthCalculateDisplayValue.bind(this),
  });

  count = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.count'),
    dataField: 'count',
    name: 'count',
    width: 95,
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: false,
    calculateDisplayValue: this.countCalculateDisplayValue.bind(this),
  });

  countCalculateDisplayValue(lineItem) {
    if (lineItem.assemblyType === AssemblyType.Count || lineItem.assemblyType === AssemblyType.LengthAndCount) {
      return lineItem.assemblyCount;
    } else if (lineItem.measureType?.toLowerCase() === ItemMeasureType.Count) {
      return lineItem.quantity;
    } else {
      return null;
    }
  }

  lengthCalculateDisplayValue(lineItem) {
    if (lineItem.assemblyType === AssemblyType.Length || lineItem.assemblyType === AssemblyType.LengthAndCount) {
      return lineItem.assemblyLength;
    } else if (lineItem.measureType?.toLowerCase() === ItemMeasureType.Length) {
      return lineItem.quantity;
    } else {
      return null;
    }
  }

  drawingCalculateDisplayValue(lineItem) {
    const drawing: Drawing = this.drawings.find((drawing) => drawing.id === lineItem.drawingId);
    return lineItem.origin === Origin.Model3D
      ? this.physicalDrawings.find((physicalDrawing) => physicalDrawing.id === lineItem.drawingId)?.name
      : drawing == null
        ? this.translocoService.translate('typicals.typicalItems.grid.noDrawing')
        : drawing.name;
  }
}
