import { Component, OnDestroy, OnInit, EventEmitter, Output, ViewChild, Input } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { VersionDrawingsConfig } from './configuration/version-drawings.config';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';


@Component({
  selector: 'mep-version-drawings',
  templateUrl: './version-drawings.component.html',
  styleUrls: ['./version-drawings.component.scss'],
})
export class VersionDrawingsComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() drawings: Drawing[];
  @Output() close = new EventEmitter();
  @Output() continueToLink = new EventEmitter<Drawing[]>();

  drawingsSelectedQuantity: number;
  drawingsSelected: Drawing[];
  gridOptions: MEPGridOptions;
  selectAll = false;
  private unsubscribe$ = new Subject<void>();
  currentOrDefaultSortOrder: { sortBy: string; sortOrder: 'asc' | 'desc' } = undefined;

  constructor(
    private versionDrawingsGridConfig: VersionDrawingsConfig,
    private drawingsFacade: DrawingsFacade,
  ) {}

  ngOnInit(): void {
    this.drawingsSelectedQuantity = 0;
    this.configureGridOptions();

    this.drawingsFacade.activeSort$
      .pipe(takeUntil(this.unsubscribe$), distinctUntilChanged())
      .subscribe((activeSort) => {
        if (!activeSort || this.currentOrDefaultSortOrder === activeSort) {
          return;
        }

        const { columns } = this.gridOptions;
        const activeSortExists = columns.find((c) => c.dataField === activeSort.sortBy);
        if (!activeSortExists) {
          activeSort = { sortBy: 'name', sortOrder: 'asc' }; //set default sort order
        }

        this.currentOrDefaultSortOrder = activeSort;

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
  }

  private configureGridOptions() {
    this.gridOptions = this.versionDrawingsGridConfig.getGridOptions();
    this.gridOptions.dataSource = this.drawings;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = this.selectAll;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.selection.selectionValueChanged = (e) => this.onHeaderCheckboxSelectionValueChanged(e);
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.onContentReady = ({ component }) => this.setSortingOrderInState(component);
  }

  setSortingOrderInState(component) {
    const state = component.state();
    const col = state.columns.find((c) => c.sortOrder);
    const { sortBy, sortOrder } = this.currentOrDefaultSortOrder;
    if (sortBy !== col.name || sortOrder !== col.sortOrder) {
      this.currentOrDefaultSortOrder = {
        sortBy: col.name,
        sortOrder: col.sortOrder,
      };
      if (col.sortIndex === 0) {
        this.drawingsFacade.sortDrawings(col.name, col.sortOrder);
      }
    }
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
    this.drawingsSelectedQuantity = this.drawingsSelected.length;
  }

  cancelClicked() {
    this.close.emit();
  }

  continueClicked() {
    this.continueToLink.emit(this.drawingsSelected);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
