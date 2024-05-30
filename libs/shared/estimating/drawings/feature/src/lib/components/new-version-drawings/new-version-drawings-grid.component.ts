import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { NewVersionDrawingsGridConfig } from './configuration/new-version-drawings-grid-config';
import { DrawingsFacade, StateService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Observable, Subject, distinctUntilChanged, take, takeUntil } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-new-version-drawings-grid',
  templateUrl: './new-version-drawings-grid.component.html',
  styleUrls: ['./new-version-drawings-grid.component.scss'],
})
export class NewVersionDrawingsGridComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Output() close = new EventEmitter();
  @Output() continueToLink = new EventEmitter();
  @Input() selectedDrawings: Drawing[];

  drawingsSelectedQuantity: string;
  private unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;
  drawings$: Observable<Drawing[]>;
  currentOrDefaultSortOrder: { sortBy: string; sortOrder: 'asc' | 'desc' } = undefined;
  selectedEstimateId: string;
  drawings: Drawing[] = [];
  selectAll = false;
  drawingsSelected: Drawing[];

  constructor( 
    private newVersionDrawingsGridConfig: NewVersionDrawingsGridConfig,
    private drawingsFacade: DrawingsFacade,
    private readonly stateService: StateService,
    private translocoService: TranslocoService,
  ) {
    //NOTE: TODO Placeholder for the selected number of drawings
    this.drawingsSelectedQuantity = "10";
  }

  ngOnInit(): void {
    this.drawingsSelectedQuantity = '0';
    this.configureGridOptions();

    this.drawingsFacade.activeSort$
      .pipe(takeUntil(this.unsubscribe$), distinctUntilChanged())
      .subscribe((activeSort) => {
        if (!activeSort || this.currentOrDefaultSortOrder === activeSort) {
          return;
        }
        this.currentOrDefaultSortOrder = activeSort;

        const { columns } = this.gridOptions;
        columns.forEach((c) => {
          delete c.sortOrder;
        });
        const newCol = columns.find((c) => c.dataField === activeSort.sortBy);
        newCol.sortOrder = activeSort.sortOrder as any;
        setTimeout(() => {
          if (this.currentOrDefaultSortOrder.sortBy !== 'name') {
            this.mepGrid.dxGrid?.instance?.columnOption(this.currentOrDefaultSortOrder.sortBy, 'sortIndex', 0);
            this.mepGrid.dxGrid?.instance?.columnOption(
              this.currentOrDefaultSortOrder.sortBy,
              'sortOrder',
              this.currentOrDefaultSortOrder.sortOrder
            );

            this.mepGrid.dxGrid?.instance?.columnOption('name', 'sortIndex', 1);
            this.mepGrid.dxGrid?.instance?.columnOption('name', 'sortOrder', this.currentOrDefaultSortOrder.sortOrder);
          }
        }, 0);

        this.gridOptions = {
          ...this.gridOptions,
          columns: [...columns, newCol],
        };
        this.configureGridOptions();
      });

    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });
  }


  private configureGridOptions() {
    this.gridOptions = this.newVersionDrawingsGridConfig.getGridOptions();
    this.gridOptions.dataSource = this.selectedDrawings;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selection.showRowSelector = true;    
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;   
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.searchPanel = {
      visible: true,      
      placeholder: this.translocoService.translate(`${featureScopeName}.newDrawingList.search`),
    };
  }
 
  //Emits when the header checkbox's value is changed.
  onHeaderCheckboxSelectionValueChanged({ value: selectAllChecked }: any) {
    const grid = this.mepGrid?.dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({ selectedRowKeys, component, selectedRowsData }: any) {
    if (selectedRowsData.some((x) => x.isConverting)) {
      return;
    }

    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
    }

    // Angular change detection does not kick in when you simply change a property of a complex object bound to the grid's 'gridOptions' property.
    this.gridOptions = {
      ...this.gridOptions,
      selection: {
        ...this.gridOptions.selection,
        selectAll: this.selectAll,
      },
    };

    this.drawingsSelected = selectedRowsData;
    this.drawingsSelectedQuantity = this.drawingsSelected.length.toString();
  }



  cancelClicked() {
    this.close.emit();
  }

  continueClicked() {
    this.continueToLink.emit();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
