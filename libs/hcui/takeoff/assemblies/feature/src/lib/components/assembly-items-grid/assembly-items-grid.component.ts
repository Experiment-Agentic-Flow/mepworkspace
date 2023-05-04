import { Component, OnInit } from '@angular/core';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { AssemblyCalculationService } from '@hcworkspace/takeoff/estimate/data-access';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-assembly-items',
  templateUrl: './assembly-items-grid.component.html',
  styleUrls: ['./assembly-items-grid.component.scss'],
})
export class AssemblyItemsGridComponent implements OnInit {
  
  gridOptions: MEPGridOptions;

  constructor(
    //private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private columnDefinitions: AssemblyItemsGridDefinition,
    private translocoService: TranslocoService //private dialogService: MepDialogService,
  ) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      keyExpr: 'id',
    });
  }

  ngOnInit() {
    // this.isAnnotationStarted$.next(this.isDrawingItems);
    // this.setupGridOptions();
    // this.loadAssemblyItemsGrid();

    // if (this.userId) {
    //   this.assemblyDetailsStorageKey = 'assembly-details-accordion-' + this.userId;
    // }
    // this.assemblyDetailsHeading = this.translocoService.translate('assembliesTakeoffFeature.assemblyDetails.header');
    this.setupGridOptions();
  }

  loadAssemblyItemsGrid() {
    // this.gridOptions.dataSource = new DataSource(<any>{
    //   store: new ArrayStore(<any>{ data: this.assemblyItems, key: 'id' }),
    //   key: 'id',
    // });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.base,
      this.columnDefinitions.howMany,
      this.columnDefinitions.howOften,
      this.columnDefinitions.totalQuantity,
    ];
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate('assembliesTakeoffFeature.assemblyDetails.noItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.totalQuantity.dataField;
    }).calculateCellValue = (data) => {
      //return this.assemblyCalculationService.calculateTotal(data, this.lengthQuantity, this.countQuantity);
    };

    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        // tooltipText$: this.selectedRows
        //   .asObservable()
        //   .pipe(
        //     map((rows) =>
        //       rows?.length > 0
        //         ? this.assemblyItems.length > this.minimumAssemblyItemsRequied
        //           ? this.translocoService.translate('assemblyTakeoffFeature.assemblyDetails.deleteAssemblyItem')
        //           : this.translocoService.translate('assemblyTakeoffFeature.assemblyDetails.listCannotBeEmpty')
        //         : this.translocoService.translate('assembliesTakeoffFeature.assemblyDetails.selectRowToDelete')
        //     )
        //   ),
      },
      {
        ...defaultAddToolbarItem,
        tooltipText: this.translocoService.translate('assembliesTakeoffFeature.assemblyDetails.addAssemblyItem'),
      },
    ];
  }
}
