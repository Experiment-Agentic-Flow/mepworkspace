import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  OnDestroy,
  Input,
  ViewChild,
  AfterViewInit,
  signal,
  OnChanges,
  afterNextRender,
} from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  createExtensionMethods,
  createGridOptions,
  createSelectionOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from '../configuration/takeoff-item-grid-config';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Subject } from 'rxjs';
import { filter, map, pairwise } from 'rxjs/operators';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffGridExtensionMethods } from '../configuration/quantity-takeoff-grid-extension-methods';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { clearSelectedAnnotation } from '../../../constants/constants';
import { cloneDeep } from 'lodash';
import { QuantityTakeoffGridsCoordinatorService } from '../../../services/quantity-takeoff-grids-coordinator.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AddTakeoffWorkflow } from '../../../models/add-takeoff-workflow.enum';
import { QuantityTakeoffGridsNewRowManagementService } from '../../../services/quantity-takeoff-grids-new-row-management.service';
import { ItemSelection } from '../../../models/item-selection.model';

@Component({
  selector: 'mep-quantity-takeoff-element-grid',
  templateUrl: './quantity-takeoff-element-grid.component.html',
  styleUrls: ['./quantity-takeoff-element-grid.component.scss'],
  standalone: false,
})
export class TakeoffElementGridComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild(MEPGridComponent, { static: true }) elementGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  parentGridScrollValue: number;
  private unsubscribe$ = new Subject<void>();

  @Input() parentId: any;
  @Input() columns: MEPColumnOptions[];
  @Input() selectedEstimateId: string;
  @Input() gridState: any;
  @Input() set scrollLeft(value: number) {
    this.parentGridScrollValue = value;
    this.scrollToLeft();
  }

  @Output() selectedTakeoffId: EventEmitter<string> = new EventEmitter();
  @Output() elementUpdated: EventEmitter<string> = new EventEmitter();
  @Output() elementGridUpdating: EventEmitter<string> = new EventEmitter();
  @Output() parentSelected: EventEmitter<ItemSelection> = new EventEmitter();

  private doNotTriggerSelectionChange = signal(false);
  private isGridInitialized = signal(false);
  private parentIsSelected = signal(false);

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffGridsCoordinatorService: QuantityTakeoffGridsCoordinatorService,
    private quantityTakeoffGridsNewRowManagementService: QuantityTakeoffGridsNewRowManagementService
  ) {
    this.setUpAddElementSubscription();

    this.quantityTakeoffManagerFacade.clearRowsSelection$
      .pipe(
        filter(() => this.isGridInitialized()),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.doNotTriggerSelectionChange.set(true);
        this.elementGrid.dxGrid.instance.deselectAll();
        this.doNotTriggerSelectionChange.set(false);
      });

    this.quantityTakeoffGridsCoordinatorService.itemGridExpanded$
      .pipe(
        filter((expandedId) => expandedId === this.parentId),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.scrollToLeft();
        this.applyGridStateAndSelection();
      });

    this.quantityTakeoffGridsCoordinatorService.itemsSelected$
      .pipe(
        map((selectedParents) => selectedParents.find((parent) => parent.itemId === this.parentId)),
        takeUntilDestroyed()
      )
      .subscribe((currentParentSelection) => {
        // Track the parent's selection state locally so we can restore it on re-expand.
        // If currentParentSelection is undefined, it means this parent is not in the
        // selectedParents array at all (e.g., deselected because a child was deselected).
        const isSelected = currentParentSelection?.isSelected ?? false;
        this.parentIsSelected.set(isSelected);

        if (isSelected) {
          this.elementGrid.dxGrid.instance.selectAll();
        } else if (currentParentSelection) {
          // Only deselect if we actually received an explicit deselection event
          this.elementGrid.dxGrid.instance.deselectAll();
        }
      });
  }

  ngOnInit(): void {
    this.setUpGridOptions();
  }

  ngOnChanges(changes: any) {
    if (
      this.isGridInitialized() &&
      changes.gridState &&
      !this.isEqual(changes.gridState.currentValue, changes.gridState.previousValue)
    ) {
      this.setGridState();
    }
  }

  // Utility function to deep compare objects
  private isEqual(obj1: any, obj2: any): boolean {
    return JSON.stringify(obj1) === JSON.stringify(obj2);
  }

  private setGridState() {
    this.elementGrid.dxGrid?.instance.state(this.gridState);
  }

  private scrollToLeft(top: undefined | number = undefined) {
    const scrollLeft: { left: number; top?: number } = { left: this.parentGridScrollValue };
    if (top !== undefined) {
      scrollLeft['top'] = top;
    }
    const scrollable = this.elementGrid.dxGrid?.instance?.getScrollable();
    scrollable?.scrollTo(scrollLeft);
  }

  private setUpGridOptions() {
    let clonedColumns = cloneDeep(this.columns);
    clonedColumns = clonedColumns.map((col) => ({
      ...col,
      allowFiltering: false,
    }));

    this.gridOptions = createGridOptions({
      columns: clonedColumns,
    });
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.scrolling = {
      showScrollbar: 'onHover',
      rowRenderingMode: 'virtual',
      mode: 'virtual',
    };
    this.gridOptions.masterDetail = {
      enabled: false,
    };
    this.gridOptions.paging = {
      enabled: true,
      pageSize: 50,
    };
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.disabled = false;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.dataSource = this.buildStore();
    this.gridOptions.editing.trimValues = true;
    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.gridConfig.loadItemTypeCellLookupData,
      getQuantityCellPropertyType: this.gridConfig.getQuantityCellPropertyType,
    });
    this.gridOptions.onSelectionChanged = (e) => {
      if (this.isGridInitialized() && !this.doNotTriggerSelectionChange()) {
        this.onSelectionChanged(e);
      }
    };
    this.gridOptions.onContentReady = (e) => this.onContentReady(e);
    this.gridOptions.onRowUpdating = (e) => this.onRowUpdating(e);
    this.gridOptions.onRowUpdated = (e) => this.onRowUpdated(e);
    this.gridOptions.onEditingStart = (e) => this.onEditingStart(e);
    this.gridOptions.onEditorPreparing = (e) => this.onEditorPreparing(e);
    this.gridOptions.onCellClick = (e) => this.onCellClick(e);
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onInitNewRow = (e) => this.onInitNewRow(e);
    this.gridOptions.onToolbarPreparing = (e) => {
      e.toolbarOptions.visible = false;
    };
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      allowSelectAll: true,
      showCheckBoxesMode: 'onClick',
      selectAllMode: 'allPages',
    });
  }

  private onInitNewRow(e): void {
    const parentRow = this.quantityTakeoffManagerFacade.selectedRows().filter((row) => row.id === this.parentId)[0];
    const dataSource = e.component.getDataSource();
    const currentElementCount = dataSource?.totalCount() || 0;
    const elementSequence = currentElementCount + 1;
    const baseDescription = parentRow?.itemDescription || '';

    e.data.itemDescription = `${baseDescription} (${elementSequence})`;
    e.data.itemType = parentRow?.itemType ?? '';
    e.data.origin = OriginType.manual;
    e.data.parentId = parentRow?.id;

    // Preserve jobModelId from parent if it originated from a 3D model or has mixed origins
    if (parentRow?.origin === OriginType.model3D || parentRow?.origin === OriginType.varies) {
      e.data.jobModelId = parentRow.jobModelId;
    }

    this.quantityTakeoffGridsNewRowManagementService.setNewRowGridInstance(this.elementGrid.dxGrid.instance);
  }

  private onEditingStart(e): void {
    this.quantityTakeoffGridsCoordinatorService.preventGridsEditingCellIfAnnotated(e);
  }

  private onEditorPreparing(e): void {
    this.quantityTakeoffGridsNewRowManagementService.validateNewRow(e);
  }

  private onCellPrepared(e): void {
    this.quantityTakeoffGridsCoordinatorService.makeCellsReadOnlyIfAnnotated(e);
  }

  private onRowUpdating(e): void {
    // display loading indicator while the row is being updated
    this.elementGridUpdating.emit(e.key);
  }

  private onRowUpdated(e): void {
    this.elementUpdated.emit(e.key);
  }

  private buildStore() {
    let dataSource = this.gridConfig.getDataSourceConfiguration(this.parentId);
    return dataSource;
  }

  private onSelectionChanged(e) {
    this.quantityTakeoffManagerFacade.rowsSelected(e.selectedRowsData, this.parentId);

    const totalCount = this.elementGrid.dxGrid.instance.getDataSource().totalCount();
    const isParentSelected = this.quantityTakeoffManagerFacade.selectedRows().some((row) => row.id === this.parentId);
    const parentSelection = e.selectedRowKeys.length === totalCount;

    if (parentSelection !== isParentSelected) {
      // Update local tracking of parent selection state so re-expand works correctly.
      // This handles the case where a child is deselected, causing the parent's checkbox
      // to become unchecked - we need to track this locally since itemsSelected$ won't
      // emit for selection changes originating from within this element grid.
      this.parentIsSelected.set(parentSelection);
      this.parentSelected.emit({
        itemId: this.parentId,
        isSelected: parentSelection,
      });
    }
  }

  private onContentReady(e) {
    this.elementGrid.dxGrid?.instance.getScrollable()?.scrollTo({ left: this.parentGridScrollValue });
    if (!this.isGridInitialized()) {
      this.isGridInitialized.set(true);
      this.applyGridStateAndSelection();
    }
  }

  /**
   * Applies the saved grid state (columns/sorting/filters) and then restores the current
   * selection from the facade's source of truth.
   *
   * This must run on EVERY expand (not just the very first), because DevExtreme's `state()`
   * call resets the grid's internal row selection each time it's invoked. Without re-applying
   * selection afterward, a parent row selected while its detail row was collapsed (or an
   * element grid whose Angular component instance is kept alive across collapse/expand cycles)
   * would appear unselected the next time it's expanded, even though `itemsSelected$` had
   * already selected it while hidden.
   *
   * `state()` does not reliably re-trigger onContentReady, so the selection restore is deferred
   * to the next animation frame, after state application has completed.
   */
  private applyGridStateAndSelection(): void {
    this.elementGrid.dxGrid?.instance.state(this.gridState);
    requestAnimationFrame(() => this.applyPendingSelection());
  }

  private applyPendingSelection(): void {
    // First check if the parent itself is selected (tracked via itemsSelected$ subscription).
    // This is the primary source of truth for "parent checkbox is checked" state.
    if (this.parentIsSelected()) {
      this.doNotTriggerSelectionChange.set(true);
      this.elementGrid.dxGrid.instance.selectAll();
      this.doNotTriggerSelectionChange.set(false);
      return;
    }

    // Otherwise, check for individually selected elements from the facade
    const selectedRows = this.quantityTakeoffManagerFacade.selectedRows();
    if (selectedRows.length > 0) {
      const selectedElementRowKeys = selectedRows
        .filter((row) => row.id && row.parentId === this.parentId)
        .map((row) => row.id);

      if (selectedElementRowKeys.length > 0) {
        this.doNotTriggerSelectionChange.set(true);
        this.elementGrid.dxGrid.instance.selectRows(selectedElementRowKeys, false);
        this.doNotTriggerSelectionChange.set(false);
      }
    }
  }

  onCellClick = (event: CellClickEvent) => {
    if (event) {
      let data = event.data;
      let column = event.column?.name;
      let cellData = data[column];
      //emitted 'clearSelectedAnnotation' string in order to deselect the selected annotation on clicking away from the cell
      this.selectedTakeoffId.emit(cellData?.quantityTakeoffId ?? clearSelectedAnnotation);
    }
  };

  private async handleAddManualElementToItem(): Promise<void> {
    const gridInstance = this.elementGrid?.dxGrid?.instance;
    const dataSource = gridInstance.getDataSource();

    try {
      await dataSource.load();
    } catch (error) {
      console.error('Failed to load element data source before adding row', error);
      return;
    }

    this.scrollToLeft(0);
    gridInstance.option('editing.mode', 'batch');
    gridInstance.addRow();
  }

  private setUpAddElementSubscription(): void {
    this.quantityTakeoffGridsCoordinatorService.addElementToGrid$
      .pipe(
        filter((parentId) => parentId === this.parentId),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.handleAddManualElementToItem();
      });

    this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$
      .pipe(
        pairwise(),
        filter(
          ([previousWorkflow, currentWorkflow]) =>
            previousWorkflow === AddTakeoffWorkflow.AddElement &&
            currentWorkflow === AddTakeoffWorkflow.None &&
            this.elementGrid.dxGrid.instance.option('editing.mode') === 'batch'
        ),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.elementGrid.dxGrid.instance.option('editing.mode', 'cell');
      });
  }

  ngOnDestroy() {
    this.isGridInitialized.set(false);
    this.unsubscribe$.next();
  }
}
