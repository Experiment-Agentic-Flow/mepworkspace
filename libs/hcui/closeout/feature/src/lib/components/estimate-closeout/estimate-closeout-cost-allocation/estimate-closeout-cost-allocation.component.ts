import { Component, OnInit, ViewChild, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import {
  MEPGridComponent,
  MEPGridOptions,
  defaultMEPGridOptions,
  SharedUserInterfaceMepGridModule,
  createToolbarOptions,
  createSelectionOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

export interface CostAllocationItem {
  id: string;
  description: string;
  costCategory: string;
  cost: number;
  // Dynamic WBS columns will be added at runtime
  [key: string]: any;
}

export enum CostCategory {
  IndirectLabor = 'IndirectLabor',
  Overhead = 'Overhead',
  Prelims = 'Prelims',
  Quotes = 'Quotes',
  SubContractor = 'SubContractor'
}

export enum AllocationStatus {
  All = 'All',
  Allocated = 'Allocated',
  PartlyAllocated = 'PartlyAllocated',
  NotAllocated = 'NotAllocated'
}

@Component({
  selector: 'mep-estimate-closeout-cost-allocation',
  templateUrl: './estimate-closeout-cost-allocation.component.html',
  styleUrls: ['./estimate-closeout-cost-allocation.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule
  ]
})
export class EstimateCloseoutCostAllocationComponent implements OnInit {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;

  private readonly translocoService = inject(TranslocoService);
  private readonly destroyRef = inject(DestroyRef);

  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  dataSource: DataSource;
  wbsColumns: string[] = ['Area', 'Phase', 'System', 'WBS1', 'WBS2']; // These should come from estimate data
  currencySymbol = '$'; // Should be determined by locale ($ for NA, £ for UK)

  costCategoryFilterOptions = [
    { value: 'All', text: 'All' },
    { value: CostCategory.IndirectLabor, text: 'Indirect Labor' },
    { value: CostCategory.Overhead, text: 'Overhead' },
    { value: CostCategory.Prelims, text: 'Prelims' },
    { value: CostCategory.Quotes, text: 'Quotes' },
    { value: CostCategory.SubContractor, text: 'Sub-contractor' }
  ];

  allocationStatusFilterOptions = [
    { value: AllocationStatus.All, text: 'All' },
    { value: AllocationStatus.Allocated, text: 'Allocated' },
    { value: AllocationStatus.PartlyAllocated, text: 'Partly allocated' },
    { value: AllocationStatus.NotAllocated, text: 'Not allocated' }
  ];

  ngOnInit(): void {
    this.initializeDataSource();
    this.setupGridOptions();
    this.setupTranslations();
  }

  private initializeDataSource(): void {
    // TODO: Replace with actual data service call
    const mockData: CostAllocationItem[] = this.generateMockData();

    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: mockData
      })
    });
  }

  private generateMockData(): CostAllocationItem[] {
    const mockData: CostAllocationItem[] = [];
    const costCategories = [
      CostCategory.IndirectLabor,
      CostCategory.Overhead,
      CostCategory.Prelims,
      CostCategory.Quotes,
      CostCategory.SubContractor
    ];
    const descriptions = [
      'Labor costs - General',
      'Equipment rental',
      'Material delivery',
      'Site supervision',
      'Safety equipment',
      'Temporary facilities',
      'Scaffolding',
      'Crane services',
      'Electrical work',
      'Plumbing installation',
      'HVAC system',
      'Fire protection',
      'Steel fabrication',
      'Concrete work',
      'Finishing materials',
      'Project management',
      'Quality control',
      'Testing services',
      'Inspection fees',
      'Permits and licenses'
    ];

    for (let i = 0; i < 100; i++) {
      const item: CostAllocationItem = {
        id: `cost-${i + 1}`,
        description: descriptions[i % descriptions.length] + ` - Item ${i + 1}`,
        costCategory: costCategories[i % costCategories.length],
        cost: Math.round((Math.random() * 50000 + 1000) * 100) / 100
      };

      // Add random values for WBS columns - some allocated, some not
      this.wbsColumns.forEach((wbsName, index) => {
        const fieldName = wbsName.toLowerCase();
        // Randomly allocate to WBS columns (60% chance of having a value)
        if (Math.random() > 0.4) {
          // Some items have full allocation, some partial
          const allocationPercentage = Math.random();
          let allocatedAmount: number;

          if (allocationPercentage > 0.7) {
            // Fully allocated to this WBS
            allocatedAmount = item.cost;
          } else if (allocationPercentage > 0.3) {
            // Partially allocated (20-80% of cost)
            allocatedAmount = Math.round(item.cost * (0.2 + Math.random() * 0.6) * 100) / 100;
          } else {
            // Small allocation
            allocatedAmount = Math.round(item.cost * (0.05 + Math.random() * 0.15) * 100) / 100;
          }

          item[fieldName] = allocatedAmount;
        } else {
          // Not allocated to this WBS
          item[fieldName] = 0;
        }
      });

      // Debug: log first item to verify WBS columns are set
      if (i === 0) {
        console.log('First item WBS columns:', {
          area: item['area'],
          phase: item['phase'],
          system: item['system'],
          wbs1: item['wbs1'],
          wbs2: item['wbs2']
        });
      }

      mockData.push(item);
    }

    return mockData;
  }

  private setupGridOptions(): void {
    this.gridOptions.dataSource = this.dataSource;
    this.gridOptions.keyExpr = 'id';

    // Grid appearance
    this.gridOptions.showBorders = true;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.showRowLines = true;
    this.gridOptions.rowAlternationEnabled = true;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.columnAutoWidth = false;

    // Column operations
    this.gridOptions.allowColumnReordering = true;
    this.gridOptions.allowColumnResizing = true;
    this.gridOptions.columnResizingMode = 'widget';

    // Editing
    this.gridOptions.editing = {
      allowUpdating: false
    };

    // Selection
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always'
    });

    // Sorting
    this.gridOptions.sorting = {
      mode: 'multiple'
    };

    // Filtering
    this.gridOptions.filterRow = {
      visible: true
    };
    this.gridOptions.headerFilter = {
      visible: true
    };

    // Scrolling
    this.gridOptions.scrolling = {
      mode: 'virtual',
      showScrollbar: 'always',
      rowRenderingMode: 'virtual'
    };

    // Paging
    this.gridOptions.paging = {
      enabled: false
    };

    // Toolbar
    this.gridOptions.toolbarOptions = createToolbarOptions({
      visible: true,
      showColumnPicker: true,
      items: [],
      showColumnGrouping: false
    });

    // State storing
    this.gridOptions.stateStoring = {
      enabled: true,
      type: 'localStorage',
      storageKey: 'costAllocationGridState'
    };

    // Columns
    this.initializeColumns();
  }

  private initializeColumns(): void {
    this.gridOptions.columns = [
      {
        type: 'selection',
        width: 50,
        allowFiltering: false,
        allowSorting: false
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate('closeoutFeature.costAllocationGrid.columns.description'),
        dataType: 'string',
        allowEditing: false,
        allowSorting: true,
        allowReordering: true,
        allowResizing: true
      },
      {
        dataField: 'costCategory',
        caption: this.translocoService.translate('closeoutFeature.costAllocationGrid.columns.costCategory'),
        dataType: 'string',
        allowEditing: false,
        allowSorting: true,
        allowReordering: true,
        allowResizing: true,
        lookup: {
          dataSource: this.costCategoryFilterOptions,
          valueExpr: 'value',
          displayExpr: 'text'
        }
      },
      {
        dataField: 'cost',
        caption: `${this.translocoService.translate('closeoutFeature.costAllocationGrid.columns.cost')} ${this.currencySymbol}`,
        dataType: 'number',
        format: {
          type: 'currency',
          precision: 2
        },
        allowEditing: false,
        allowSorting: true,
        allowReordering: true,
        allowResizing: true
      }
    ];

    // Add dynamic WBS columns
    this.wbsColumns.sort().forEach(wbsName => {
      this.gridOptions.columns.push({
        dataField: wbsName.toLowerCase(),
        caption: wbsName,
        dataType: 'number',
        format: {
          type: 'currency',
          precision: 2
        },
        allowEditing: false,
        allowSorting: true,
        allowReordering: true,
        allowResizing: true
      });
    });
  }

  private setupTranslations(): void {
    this.translocoService.langChanges$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.updateColumnCaptions();
      });
  }

  private updateColumnCaptions(): void {
    const scope = 'closeoutFeature';

    // Update cost category filter options
    this.costCategoryFilterOptions = [
      { value: 'All', text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.all`) },
      { value: CostCategory.IndirectLabor, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.indirectLabor`) },
      { value: CostCategory.Overhead, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.overhead`) },
      { value: CostCategory.Prelims, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.prelims`) },
      { value: CostCategory.Quotes, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.quotes`) },
      { value: CostCategory.SubContractor, text: this.translocoService.translate(`${scope}.costAllocationGrid.costCategories.subContractors`) }
    ];

    // Update allocation status filter options
    this.allocationStatusFilterOptions = [
      { value: AllocationStatus.All, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.all`) },
      { value: AllocationStatus.Allocated, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.allocated`) },
      { value: AllocationStatus.PartlyAllocated, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.partlyAllocated`) },
      { value: AllocationStatus.NotAllocated, text: this.translocoService.translate(`${scope}.costAllocationGrid.filters.notAllocated`) }
    ];

    // Reinitialize columns with updated translations
    this.initializeColumns();
  }
}
