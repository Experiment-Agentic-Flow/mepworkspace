import { Component, OnDestroy, OnInit } from '@angular/core';
import { TypicalItemsGridConfig } from './configuration/typical-items-grid-config';
import { TypicalItemsGridColumnDefinition } from './configuration/typical-items-grid-column-definition';
import {
  createExtensionMethods,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CommonModule } from '@angular/common';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType, CatalogTranslated, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TypicalItemsGridExtensionMethods } from './configuration/typical-items-grid-extension-methods';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { take } from 'rxjs';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';

@Component({
  selector: 'mep-typical-items-grid',
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  templateUrl: './typical-items-grid.component.html',
  styleUrl: './typical-items-grid.component.scss',
  providers: [TypicalItemsGridConfig, TypicalItemsGridColumnDefinition],
})
export class TypicalItemsGridComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  typicalItems: EstimateLineItem[];
  wbsTreeActiveNodesDictionary: { [key: string]: WbsNode[] } = {};

  estimateWbsTrees: WorkBreakdownTree[] = [];
  sourceValues: CatalogTranslated[] = [];
  mockedItems: any[];
  alive = true;

  dataSource: DataSource;

  constructor(
    private typicalItemsGridConfig: TypicalItemsGridConfig,
    private typicalItemsColumnDefinition: TypicalItemsGridColumnDefinition,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private estimateTakeoffApi: EstimateTakeoffApi
  ) {
  }

  ngOnInit() {
    this.configureGrid();

    this.hcuiEstimatesApi.estimateWbsTreeList$.pipe(take(1)).subscribe((estimateTrees) => {
      this.estimateWbsTrees = estimateTrees;
    });
  }

  configureGrid() {
    this.estimateTakeoffApi.selectedItems$.pipe(take(1)).subscribe((items) => {
      this.typicalItems = items;

      this.gridOptions = this.typicalItemsGridConfig.getGridOptions();

      this.dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.typicalItems,
        }),
      });

      this.gridOptions.dataSource = this.dataSource;
      this.gridOptions.editing.mode = 'cell';
      this.gridOptions.scrolling.showScrollbar = 'onHover';
      this.gridOptions.scrolling.rowRenderingMode = 'virtual';
      this.gridOptions.scrolling.mode = 'virtual';

      this.gridOptions.extensionMethods = createExtensionMethods(<TypicalItemsGridExtensionMethods>{
        lengthAndCountCellLookupData: this.lengthAndCountCellLookupData,
        loadWbsLookUpData: this.loadWbsLookUpData,
      });

      this.sourceValues = this.typicalItemsGridConfig.getSourceFilterValues();
      this.gridOptions.columns.find((col) => col.dataField === 'catalog').lookup = {
        dataSource: (options) => {
          return {
            store: this.sourceValues,
            filter: options.data ? ['Catalog', '=', options.data.Catalog] : null,
          };
        },
        valueExpr: 'key',
        displayExpr: 'translation',
      };
    });
  }

  lengthAndCountCellLookupData = (cell) => {
    const lengthColumn = this.typicalItemsColumnDefinition.length.dataField;
    const countColumn = this.typicalItemsColumnDefinition.count.dataField;
    let quantityToDisplay = null;

    switch (cell.column.name) {
      case lengthColumn:
      case countColumn: {
        quantityToDisplay = this.getCountLengthInfo(cell);
        return {
          cellText: quantityToDisplay,
        };
      }
    }
  };

  getCountLengthInfo(cellData) {
    let quantityToDisplay = null;

    const currentLineItem: EstimateLineItem = cellData.data;
    const columnName = cellData.column.name;

    switch (columnName) {
      case 'count': {
        if (
          AssemblyType.Count === currentLineItem.assemblyType ||
          AssemblyType.LengthAndCount === currentLineItem.assemblyType
        ) {
          quantityToDisplay = currentLineItem.assemblyCount;
        } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Count) {
          quantityToDisplay = currentLineItem.quantity;
        }
        break;
      }
      case 'length': {
        if (
          AssemblyType.Length === currentLineItem.assemblyType ||
          AssemblyType.LengthAndCount === currentLineItem.assemblyType
        ) {
          quantityToDisplay = currentLineItem.assemblyLength;
        } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
          quantityToDisplay = currentLineItem.quantity;
        }
        break;
      }
    }

    return quantityToDisplay;
  }

  loadWbsLookUpData = (cell) => {
    const treeName = this.getWbsTreeNameFromDatafield(cell.column.dataField);
    const activeCategoryNodes: WbsNode[] = this.wbsTreeActiveNodesDictionary[treeName] ?? [];
    const categoryColor = this.estimateWbsTrees.find((tree) => tree.name === treeName)?.color;
    const wbsColumn = this.typicalItemsColumnDefinition.wbsColumns.find((col) => col.name === cell.column.name);

    if (cell.column.name === wbsColumn?.name) {
      return {
        wbsNodes: activeCategoryNodes,
        color: categoryColor,
      };
    }
  };

  getWbsTreeNameFromDatafield(dataField: string) {
    if (dataField === 'workBreakdown1') {
      return 'Work Breakdown';
    } else {
      const fieldName = dataField.charAt(0).toUpperCase() + dataField.slice(1);
      return fieldName;
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
