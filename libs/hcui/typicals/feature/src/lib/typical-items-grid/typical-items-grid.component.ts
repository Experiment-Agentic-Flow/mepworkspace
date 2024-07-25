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
    this.mockedItems = <any[]>[
      {
        id: '763d34ca-ef20-42fb-d8ad-aac3d8639cf7',
        catalogNumber: 'Catal4589',
        componentProperties: null,
        discountMultiplier: 1,
        drawingId: '18078168-7021-4c0e-b6a1-301e057e236a',
        itemDescription: 'item2',
        itemType: 'frgv',
        labor: 41,
        laborValues: {},
        laborTotal: 196349,
        laborQuantity: 1,
        manufacturer: 'manufacturer',
        material: null,
        measureType: 'count',
        netPrice: 25,
        catalog: 'Custom',
        priceLaborUnit: 0,
        priceOrigin: null,
        priceQuantity: 1,
        priceTotal: 119725,
        quantity: 4789,
        sizeString: '2x5x4',
        sizes: ['2', '5', '4'],
        unitPrice: 25,
        wbsMetadata: {
          workBreakdown4: {
            forestId: 'MepWbsCustomerForest_300000101231656_dev',
            nodeId: '701f08a3-afe5-f3c5-636f-32ebe65e24d9',
            treeId: 'a05acaf4-c449-4f33-b98e-2d72f3a66433',
            categoryName: 'Area',
          },
          workBreakdown3: {
            forestId: 'MepWbsCustomerForest_300000101231656_dev',
            nodeId: '0dd31c2b-62e2-5aaf-ff65-e450fba9f946',
            treeId: '653c3bee-8bae-46c5-99d1-7553955e207d',
            categoryName: 'Phase',
          },
          workBreakdown2: {
            forestId: 'MepWbsCustomerForest_300000101231656_dev',
            nodeId: '6d08f5b8d534420b91ff8a3011ce94ca',
            treeId: '6276f66b-5c1b-4e03-821c-1f773a064286',
            categoryName: 'System',
          },
        },
        workBreakdown1: null,
        workBreakdown2: 'Compressed Air (UG)',
        workBreakdown3: 'WBS 1',
        workBreakdown4: '_a_1',
        mepWbsTags: null,
        origin: 'Manual',
      },
      {
        id: '763d34ca-ef20-42fb-d8ad-aac3d8639c78',
        catalogNumber: '4789',
        componentProperties: null,
        discountMultiplier: 1,
        drawingId: null,
        itemDescription: 'item56',
        itemType: 'frgv',
        labor: 123,
        laborValues: {},
        laborTotal: 123,
        laborQuantity: 1,
        manufacturer: 'test1',
        material: null,
        measureType: 'length',
        catalog: 'ItemLibrary',
        netPrice: 30,
        priceLaborUnit: 0,
        priceOrigin: null,
        priceQuantity: 1,
        priceTotal: 30,
        quantity: 1.5269,
        sizeString: '3x1x1',
        sizes: ['3', '1', '1'],
        unitPrice: 30,
        wbsMetadata: {
          workBreakdown4: {
            forestId: 'MepWbsCustomerForest_300000101231656_dev',
            nodeId: '701f08a3-afe5-f3c5-636f-32ebe65e24d9',
            treeId: 'a05acaf4-c449-4f33-b98e-2d72f3a66433',
            categoryName: 'Area',
          },
          workBreakdown3: {
            forestId: 'MepWbsCustomerForest_300000101231656_dev',
            nodeId: '0dd31c2b-62e2-5aaf-ff65-e450fba9f946',
            treeId: '653c3bee-8bae-46c5-99d1-7553955e207d',
            categoryName: 'Phase',
          },
          workBreakdown2: {
            forestId: 'MepWbsCustomerForest_300000101231656_dev',
            nodeId: '6d08f5b8d534420b91ff8a3011ce94ca',
            treeId: '6276f66b-5c1b-4e03-821c-1f773a064286',
            categoryName: 'System',
          },
        },
        workBreakdown1: null,
        workBreakdown2: 'Compressed Air (UG)',
        workBreakdown3: 'WBS 1',
        workBreakdown4: '_a_1',
        mepWbsTags: null,
        origin: 'Manual',
      },
    ];

    // this.estimateTakeoffApi.typicalItems$.subscribe((items) => {
    //   debugger;
    //   this.typicalItems = items.items;

    this.gridOptions = typicalItemsGridConfig.getGridOptions();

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
    // });
  }

  ngOnInit() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.mockedItems,
      }),
    });

    this.gridOptions.dataSource = this.dataSource;
    this.gridOptions.editing.mode = 'cell';
    this.hcuiEstimatesApi.estimateWbsTreeList$.pipe(take(1)).subscribe((estimateTrees) => {
      this.estimateWbsTrees = estimateTrees;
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

