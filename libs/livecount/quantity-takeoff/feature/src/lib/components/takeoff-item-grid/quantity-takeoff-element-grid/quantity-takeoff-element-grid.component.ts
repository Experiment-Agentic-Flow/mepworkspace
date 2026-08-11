import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  OnInit,
  Output,
  Input,
  ViewChild,
  signal,
  OnChanges,
  afterNextRender,
  Injector,
  ChangeDetectionStrategy,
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
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffElementGridComponent implements OnInit, OnChanges {
  @ViewChild(MEPGridComponent, { static: true }) elementGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  parentGridScrollValue: number;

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
  private isParentSelected = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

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
        filter((currentParentSelection): currentParentSelection is ItemSelection => !!currentParentSelection),
        takeUntilDestroyed()
      )
      .subscribe((currentParentSelection) => {
        this.isParentSelected.set(currentParentSelection.isSelected);

        if (currentParentSelection.isSelected) {
          this.elementGrid.dxGrid.instance.selectAll();
        } else {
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
      this.applyGridStateAndSelection();
    }
  }

  // Utility function to deep compare objects
  private isEqual(obj1: any, obj2: any): boolean {
    return JSON.stringify(obj1) === JSON.stringify(obj2);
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
    const allChildrenSelected = e.selectedRowKeys.length === totalCount && totalCount > 0;

    // Compare against local state (facade may already be updated by rowsSelected above)
    if (allChildrenSelected !== this.isParentSelected()) {
      this.isParentSelected.set(allChildrenSelected);
      this.parentSelected.emit({
        itemId: this.parentId,
        isSelected: allChildrenSelected,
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

  /** Applies grid state and restores selection (state() resets selection as a side effect). */
  private applyGridStateAndSelection(): void {
    this.doNotTriggerSelectionChange.set(true);
    this.elementGrid.dxGrid?.instance.state(this.gridState);
    afterNextRender(
      () => {
        this.applyPendingSelection();
        this.doNotTriggerSelectionChange.set(false);
      },
      { injector: this.injector }
    );
  }

  private applyPendingSelection(): void {
    const selectedRows = this.quantityTakeoffManagerFacade.selectedRows();
    const parentRowSelected = selectedRows.some((row) => row.id === this.parentId);

    if (this.isParentSelected() || parentRowSelected) {
      this.isParentSelected.set(true);
      this.elementGrid.dxGrid.instance.selectAll();
      return;
    }

    // Otherwise, select individual elements
    if (selectedRows.length > 0) {
      const selectedElementRowKeys = selectedRows
        .filter((row) => row.id && row.parentId === this.parentId)
        .map((row) => row.id);

      if (selectedElementRowKeys.length > 0) {
        this.elementGrid.dxGrid.instance.selectRows(selectedElementRowKeys, false);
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

    // Clear this item's selection everywhere directly: the grid's own rows, the facade's
    // selectedRows for this parentId, and the parent item's own checkbox. Done explicitly rather
    // than relying on the onSelectionChanged cascade (deselectAll -> rowsSelected/parentSelected),
    // since that handler is gated by isGridInitialized() and misses this update when the element
    // grid hasn't finished its first render yet — e.g. right after the parent row was expanded in
    // the same click that triggered Add.
    this.doNotTriggerSelectionChange.set(true);
    gridInstance.deselectAll();
    this.doNotTriggerSelectionChange.set(false);

    this.quantityTakeoffManagerFacade.rowsSelected([], this.parentId);
    this.isParentSelected.set(false);
    this.parentSelected.emit({ itemId: this.parentId, isSelected: false });
  }

  private setUpAddElementSubscription(): void {
    this.quantityTakeoffGridsCoordinatorService.addElementToGrid$
      .pipe(
        filter((parentId) => parentId === this.parentId),
        takeUntilDestroyed(this.destroyRef)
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
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.elementGrid.dxGrid.instance.option('editing.mode', 'cell');
      });
  }
}
