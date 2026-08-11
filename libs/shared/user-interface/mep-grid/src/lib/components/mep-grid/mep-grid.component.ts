import {
  AfterViewInit,
  Component,
  computed,
  ContentChildren,
  ElementRef,
  EventEmitter,
  HostListener,
  input,
  Input,
  OnDestroy,
  OnInit,
  output,
  Output,
  QueryList,
  Signal,
  signal,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  getDefaultCustomButtonToolbarItem,
  getToolbarSeparator,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import dxDataGrid, {
  CellPreparedEvent,
  Column,
  ContextMenuPreparingEvent,
  EditorPreparingEvent,
  InitializedEvent,
} from 'devextreme/ui/data_grid';
import $ from 'jquery';
import { Subject } from 'rxjs';
import { filter, map, takeUntil, tap } from 'rxjs/operators';
import { MepGridApi } from '../../models/mep-grid-api';
import { MepGridRowEditingService } from '../../services/mep-grid-row-editing.service';
import { MepGridColumnContextMenuService } from '../../services/mep-grid-column-context-menu.service';
import { ColumnPickerItem } from '../column-picker/column-picker-item.model';
import { GroupingSelectionModel } from '../grouping-selection/grouping-selection.model';
import { addOrRemoveReadOnlyCSS, MEPColumnOptions, rowSelectorColumn } from './options/column-options';
import { MEPGridOptions } from './options/grid-options';
import { CustomCellTemplateLoaderService } from './services/custom-cell-template-loader.service';
import { FilterRowConfigurationService } from './services/filter-row-configuration.service';
import { MepGridItemCountService } from './services/mep-grid-item-count.service';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { ContentHostDirective } from './templates/content-host.directive';
import { MEPTemplateDirective } from './templates/mep-template.directive';
import { RowMove } from '../../models/row-move.model';

@Component({
  selector: 'mep-grid',
  templateUrl: './mep-grid.component.html',
  styleUrls: ['./mep-grid.component.scss'],
  providers: [
    MepGridRowEditingService,
    CustomCellTemplateLoaderService,
    FilterRowConfigurationService,
    MepGridItemCountService,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MEPGridComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('grid') dxGrid: DxDataGridComponent;
  @ViewChild('grid', { read: ElementRef }) dxGridElementRef: ElementRef<HTMLElement>;
  @ViewChild(ContentHostDirective, { static: true }) templateHost: ContentHostDirective;
  @ViewChild('columnPickerPopupTemplate') columnPickerTemplate: TemplateRef<any>;
  @ViewChild('columnGroupingPopupTemplate') columnGroupingTemplate: TemplateRef<any>;
  @ViewChild('itemsCountTemplate', { static: true }) itemsCountTemplate: TemplateRef<any>;
  @ViewChild('filtersCountTemplate', { static: true }) filtersCountTemplate: TemplateRef<any>;
  @ContentChildren(MEPTemplateDirective) mepTemplateDirectives: QueryList<MEPTemplateDirective>;
  @Input() isLoadPanelDisabled = false;
  @Input() gridOptions: MEPGridOptions;

  /** Signal input for reactive datasource binding. Takes priority over gridOptions.dataSource when provided. */
  dataSource = input<MEPGridOptions['dataSource']>();

  // HON-12954: Remove this event, consumer should use native selectionChanged event to determine if there is a selected row
  @Output() selectedRowEvent = new EventEmitter();
  @Output() gridApiReady = new EventEmitter<MepGridApi>();
  @Output() onContextMenuPreparing = new EventEmitter<ContextMenuPreparingEvent>();
  onRowMoved = output<RowMove>();
  readonly onDxGridInitialized = output<InitializedEvent>();

  isGroupingApplied = signal(false);
  isInfoGraphicVisible = signal(false);
  columnPickerItems: ColumnPickerItem[];
  get columnPickerMaxHeight() {
    return `${this.renderedGridHeight - this.toolbarHeightOffset}px`;
  }
  allGroups: GroupingSelectionModel[] = [];
  groupByColumns: string[] = [];
  isRowSelected = false;
  isRowOrderingDisabled: Signal<boolean>;
  showRowDragAndDropIcons: Signal<boolean>;

  selectedItemsCount = signal(0);
  filtersCount = signal(0);
  itemCount: Signal<number>;

  private isRowOrderingActive = signal(false);
  private destroyed$: Subject<void> = new Subject();
  private customCellTemplateComponents = [];
  private extensionMethods: MEPGridOptions['extensionMethods'];
  private renderedGridHeight;
  private readonly toolbarHeightOffset = 45;
  private resizeObserver: ResizeObserver;
  private readonly isGridEmpty = computed(() => this.itemCount() <= 0);
  private readonly hasFewerThanTwoItems = computed(() => this.itemCount() < 2);
  private readonly disabledColor = '#F1F1F6';
  private readonly SELECTED_ITEMS_COUNT_ID = 'selectedItemsCount';
  private readonly FILTERS_COUNT_ID = 'filtersCount';
  private readonly FILTERS_SEPARATOR_ID = 'filtersSeparator';
  private readonly gridOptionsDataSource = signal<MEPGridOptions['dataSource']>(undefined);

  resolvedDataSource = computed(() => {
    const inputDataSource = this.dataSource();
    const gridOptionsDataSource = this.gridOptionsDataSource();
    return inputDataSource ?? gridOptionsDataSource;
  });

  constructor(
    private translocoService: TranslocoService,
    private mepGridRowEditingService: MepGridRowEditingService,
    private filterRowConfigurationService: FilterRowConfigurationService,
    private customCellTemplateLoaderService: CustomCellTemplateLoaderService,
    private mepGridColumnContextMenuService: MepGridColumnContextMenuService,
    private itemCountService: MepGridItemCountService
  ) {
    this.onDragEnd = this.onDragEnd.bind(this);
    this.itemCount = toSignal(this.itemCountService.totalCount$);
  }

  private composeEventHandlers() {
    // Editing Start
    const consumerOnEditingStart = this.gridOptions.onEditingStart;
    this.gridOptions.onEditingStart = (e: DxDataGridTypes.EditingStartEvent) => {
      // Call consumer handler first
      consumerOnEditingStart?.call(this, e);

      // Proceed if not cancelled
      if (!e.cancel) {
        this.mepGridRowEditingService.onEditingStart(e);
      }
    };
  }

  onSaved(e) {
    this.mepGridRowEditingService.onSaved(e);
  }

  onEditingStart(e) {
    this.mepGridRowEditingService.onEditingStart(e);
  }

  onEditCanceled(e) {
    this.mepGridRowEditingService.onEditCanceled(e);
  }

  onNewRowInitialized(e) {
    this.isRowOrderingActive.set(false);
    this.mepGridRowEditingService.onNewRowInitialized(e);
  }

  onFocusedCellChanging(e) {
    this.mepGridRowEditingService.onFocusedCellChanging(e);
  }

  onRowValidating(e: any) {
    this.mepGridRowEditingService.onRowValidating(e);
  }

  onDragEnd(e: DxDataGridTypes.RowDraggingEndEvent) {
    if (
      !this.isRowOrderingActive() ||
      !(e.fromComponent instanceof dxDataGrid) ||
      !(e.toComponent instanceof dxDataGrid)
    ) {
      // row was moved to another component(folder tree for example) not inside the grid
      return;
    }
    const itemToMove = e.itemData;

    var lowerBoundKey = null;
    var upperBoundKey = null;
    if (e.toIndex > e.fromIndex) {
      // Moved down / back
      lowerBoundKey = this.dxGrid.instance.getKeyByRowIndex(e.toIndex);
      upperBoundKey = this.dxGrid.instance.getKeyByRowIndex(e.toIndex + 1);
    } else {
      // Moved up / forward
      lowerBoundKey = this.dxGrid.instance.getKeyByRowIndex(e.toIndex - 1);
      upperBoundKey = this.dxGrid.instance.getKeyByRowIndex(e.toIndex);
    }

    this.onRowMoved.emit({ itemToMove, lowerBoundKey, upperBoundKey });
  }

  ngDoCheck() {
    if (this.gridOptions?.dataSource !== this.gridOptionsDataSource()) {
      this.gridOptionsDataSource.set(this.gridOptions?.dataSource);
    }

    if (this.gridOptions?.extensionMethods !== this.extensionMethods) {
      this.extensionMethods = this.gridOptions.extensionMethods;
      this.customCellTemplateComponents.forEach((component) => {
        component.setInput('extensionMethods', this.gridOptions.extensionMethods);
      });
    }
  }

  ngOnInit() {
    this.gridApiReady.emit({
      isNewRowActive: this.mepGridRowEditingService.isNewRowActive,
      isRowValid: this.mepGridRowEditingService.isRowValid,
      isRowDirty: this.mepGridRowEditingService.isRowDirty,
      isRowEditing: this.mepGridRowEditingService.isRowEditing,
      isGroupingApplied: this.isGroupingApplied,
      focusLastEditedCell: () => this.mepGridRowEditingService.focusLastEditedCell(this.dxGrid),
      deactivateReordering: () => {
        this.isRowOrderingActive.set(false);
      },
    });

    this.composeEventHandlers();

    if (!this.gridOptions?.columns) throw new Error('invalid grid configuration. columns options missing');

    this.mepGridRowEditingService.setEditingOptions(this.gridOptions.editing);

    this.setupColumnsAndTemplates();

    this.applySummaryTotalsStyles();

    if (this.gridOptions.noDataInfoGraphic) {
      this.setupInfoGraphic();
    }

    this.gridOptions.filterRow = this.filterRowConfigurationService.performFilterRowTranslations(
      this.gridOptions.filterRow
    );

    this.showRowDragAndDropIcons = computed(() => {
      return !this.isRowOrderingDisabled() && this.isRowOrderingActive();
    });

    this.isRowOrderingDisabled = computed(
      () =>
        !!this.gridOptions.toolbarOptions.reorderItems.isDisabled?.() ||
        this.isGridEmpty() ||
        this.hasFewerThanTwoItems() ||
        this.mepGridRowEditingService.isNewRowActive()
    );
  }

  ngAfterViewInit() {
    this.itemCountService.attach(this.gridOptions.dataSource);

    this.dxGrid.instance.on('cellClick', this.onCellClick);
    this.observeContainerResize();

    this.dxGrid.onOptionChanged.pipe(takeUntil(this.destroyed$)).subscribe((e) => {
      if (e.fullName === 'dataSource') {
        // Re-attach item count service to new data source value to continue emitting count updates
        this.itemCountService.attach(e.value);
      }
    });

    //set up toolbar before loading the Group state
    this.prepareToolbar();
    this.loadColumnGroupingState();
    this.setupColumnAutoFitOnSeparatorDblClick();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes.gridOptions &&
      !changes.gridOptions.firstChange &&
      this.hasColumnsChanged(changes.gridOptions.previousValue.columns, changes.gridOptions.currentValue.columns)
    ) {
      this.setupColumnsAndTemplates();

      // Note: This requestAnimationFrame is kept separate from setupColumnsAndTemplates() because
      // during component initialization (ngOnInit/ngAfterViewInit), loadColumnGroupingState() is called
      // synchronously, but in ngOnChanges it requires requestAnimationFrame to ensure DOM updates
      // are complete before loading the grouping state
      requestAnimationFrame(() => {
        this.loadColumnGroupingState();
      });
    }
  }

  /**
   * Determines if the column configuration has changed between two sets of columns.
   * This method performs a deep comparison to detect structural changes in the column definitions
   * that would require re-initialization of grid templates and grouping configurations.
   *
   * @param previousColumns - The previous column configuration
   * @param currentColumns - The current column configuration
   * @returns true if columns have changed, false if they are identical
   */
  private hasColumnsChanged(previousColumns: MEPColumnOptions[], currentColumns: MEPColumnOptions[]): boolean {
    // Quick check: if the number of columns differs, they have definitely changed
    if (previousColumns.length !== currentColumns.length) {
      return true;
    }

    // Create normalized copies for comparison to avoid mutating the original arrays
    // Sort by column name (case-insensitive) to ensure consistent comparison order
    const normalizedPreviousColumns = [...previousColumns].sort((a, b) =>
      a.name.toLowerCase().localeCompare(b.name.toLowerCase())
    );

    const normalizedCurrentColumns = [...currentColumns].sort((a, b) =>
      a.name.toLowerCase().localeCompare(b.name.toLowerCase())
    );

    // Extract column names for comparison (case-insensitive)
    // This focuses on structural changes rather than property-level changes
    const previousColumnNames = normalizedPreviousColumns.map((column) => column.name.toLowerCase());
    const currentColumnNames = normalizedCurrentColumns.map((column) => column.name.toLowerCase());

    // Compare the serialized column name arrays to detect any differences
    return JSON.stringify(previousColumnNames) !== JSON.stringify(currentColumnNames);
  }

  // this code is based an an support example from the DevExtreme forum
  onCellPrepared(event: CellPreparedEvent) {
    this.mepGridRowEditingService.onCellPrepared(event);
    if (event.rowType === 'header') {
      if (this.gridOptions.showColumnHeaderTooltips && event.columnIndex < this.gridOptions?.columns?.length) {
        event.cellElement.addEventListener('mouseover', (_: MouseEvent) =>
          this.mouseOverCellHandler(event.cellElement, this.gridOptions.columns[event.columnIndex])
        );
      }
    } else if (event.rowType === 'data') {
      if (this.gridOptions.disableCellEditor) {
        const disabled = this.gridOptions.disableCellEditor(event.column.dataField, event.row.rowIndex, event.row.data);
        if (disabled) {
          this.setCellElementDisabled(event.cellElement);
        }
      }
    }
  }

  setCellElementDisabled(cellElement: HTMLElement) {
    const textElement = cellElement.querySelector('.dx-template-wrapper') as HTMLElement;
    if (textElement) {
      const disabledValue = 'disabled'; // disabled is funny, the "true" state is set with *any* string value

      cellElement.style.backgroundColor = this.disabledColor;
      cellElement.setAttribute('disabled', disabledValue);

      textElement.style.backgroundColor = this.disabledColor;
      textElement.setAttribute('disabled', disabledValue);
    }
  }

  mouseOverCellHandler(cellElement: HTMLElement, column: MEPColumnOptions) {
    const headerElement = cellElement.querySelector('.dx-datagrid-text-content');

    // set element tooltip per column options
    if (headerElement && column) {
      let tooltip = column.columnHeaderTooltip ?? column.caption;
      headerElement.setAttribute('title', tooltip);
    }
  }

  // HON-25923 - Move disableCellEditor to editing options and compose functionality using the grid row editing service
  onEditorPreparing(event: EditorPreparingEvent) {
    this.mepGridRowEditingService.onEditorPreparing(event);
    if (event.parentType === 'dataRow' && event.dataField) {
      if (this.gridOptions.disableCellEditor) {
        const disabled = this.gridOptions.disableCellEditor(event.dataField, event.row.rowIndex, event.row.data);
        if (disabled) {
          this.setEditorEventDisabled(event);
        }
      }
    }
  }

  setEditorEventDisabled(event: EditorPreparingEvent) {
    event.editorOptions.disabled = true;
    event.editorElement.style.backgroundColor = this.disabledColor;
  }

  onSelectionChanged(event: { selectedRowKeys: string[]; selectedRowsData: any[] }) {
    this.selectedItemsCount.set(event?.selectedRowKeys?.length);

    if (event?.selectedRowKeys?.length) {
      this.isRowSelected = true;
      this.selectedRowEvent.emit(event.selectedRowsData);
    } else {
      this.isRowSelected = false;
    }
  }

  onCellClick = (e: { component: dxDataGrid; column: Column; rowIndex: number }) => {
    const gridInstance = e.component.instance();
    if (
      e.rowIndex !== undefined &&
      e.column?.name === rowSelectorColumn.name &&
      gridInstance.getSelectedRowKeys().length === 1 &&
      gridInstance.getSelectedRowKeys()[0] === gridInstance.getKeyByRowIndex(e.rowIndex)
    ) {
      gridInstance.clearSelection();
      gridInstance.repaintRows([e.rowIndex]);
    }
  };

  onColumnPickerSelectionChanged(e: { selection: ColumnPickerItem[] }) {
    this.dxGrid.instance.beginUpdate();
    e.selection.forEach((item) => {
      this.dxGrid.instance.columnOption(item.key, 'visible', item.isSelected);
    });
    this.dxGrid.instance.endUpdate();
  }

  onGridContentReady = (event: any) => {
    this.renderedGridHeight = event.element?.offsetHeight;
    if (this.gridOptions.showFiltersCount) {
      this.updateFiltersCount();
    }
    if (this.gridOptions.summary?.totalsLabelText) {
      this.addSummaryTotalsLabel(event, this.gridOptions.summary.totalsLabelText);
    }

    const filteredCount = event.component?.totalCount?.();
    if (this.gridOptions.showFiltersCount && typeof filteredCount === 'number' && filteredCount >= 0) {
      this.itemCountService.update(filteredCount);
    }

    // Using requestAnimationFrame to ensure grid dimensions are updated after the DOM is fully rendered
    // This avoids race conditions between UI rendering and dimension updates, eliminating the need for setTimeout
    // RequestAnimationFrame is the preferred approach for DOM-dependent operations as it naturally aligns with the browser's rendering cycle
    requestAnimationFrame(() => {
      event.component.updateDimensions();
    });
  };

  private prepareToolbar() {
    if (this.gridOptions.toolbarOptions?.visible) {
      const toolbarItems = [...this.gridOptions.toolbarOptions.items] as any[];

      if (this.gridOptions.searchPanel?.visible) {
        toolbarItems.unshift({
          name: 'searchPanel',
          location: 'before',
          locateInMenu: 'never',
          sortIndex: 40,
        });
      }

      this.setupConsumerToolbarItems(toolbarItems);

      if (this.gridOptions.showSelectedItemsCount) {
        this.setupGridSelectedItemsCountLabel(toolbarItems);
      }

      if (this.gridOptions.showFiltersCount) {
        this.setupGridFiltersCountLabel(toolbarItems);
      }

      if (this.gridOptions.toolbarOptions.reorderItems.isVisible) {
        this.setupReorderItems(toolbarItems);
      }

      if (this.gridOptions.toolbarOptions.showColumnGrouping) {
        this.setupGridGroupSelectionPicker(toolbarItems);
      }

      if (this.gridOptions.toolbarOptions.showColumnPicker) {
        this.setupGridColumnPicker(toolbarItems);
      }

      this.dxGrid.instance.option('toolbar', {
        items: [...toolbarItems],
      });
      this.dxGrid.instance.repaint();
      this.addCustomClassToToolbar();
    }
  }

  onToolbarItemClicked(e) {
    this.gridOptions.toolbarOptions.toolbarItemClicked?.call(e);
  }

  onGridContextMenuPreparing(e: ContextMenuPreparingEvent) {
    if (this.gridOptions.showContextMenu) {
      this.mepGridColumnContextMenuService.addMenuItems(e, this.gridOptions.showSortMenuItems);
      // Mark context menu with custom class to add styling just for the grid's context menu without affecting other context menus in the application
      this.markMepGridContextMenuOverlay();
    }
    this.onContextMenuPreparing.emit(e);
  }

  private markMepGridContextMenuOverlay(): void {
    requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>('.dx-context-menu').forEach((el) => {
        el.classList.add('mep-grid-context-menu');
      });
    });
  }

  onClearGridSelection() {
    this.dxGrid.instance.clearSelection();
  }

  onClearFilters() {
    const visibleColumns = this.dxGrid.instance.getVisibleColumns();

    this.dxGrid.instance.beginUpdate();

    visibleColumns.forEach((column) => {
      const columnIdentifier = column.dataField || column.name;
      // Clear filter row value
      if (this.hasActiveFilterValue(column.filterValue)) {
        this.dxGrid.instance.columnOption(columnIdentifier, 'filterValue', null);
      }

      // Clear header filter values (multi-select filters)
      if (this.hasActiveFilterValues(column.filterValues)) {
        this.dxGrid.instance.columnOption(columnIdentifier, 'filterValues', null);
      }

      // Clear selected filter operation
      if (column.selectedFilterOperation) {
        this.dxGrid.instance.columnOption(columnIdentifier, 'selectedFilterOperation', null);
      }
    });

    this.dxGrid.instance.endUpdate();

    this.dxGrid.instance.clearSelection();
  }

  @HostListener('window:resize', ['$event'])
  onResize(e) {
    this.renderedGridHeight = this.dxGridElementRef.nativeElement.offsetHeight;
  }

  private addCustomClassToToolbar() {
    const toolbarElement = this.dxGrid.instance.element().querySelector('.dx-toolbar');
    if (!toolbarElement) {
      return;
    }
    if (this.gridOptions.toolbarOptions.elementAttr?.class) {
      toolbarElement.classList.add(this.gridOptions.toolbarOptions.elementAttr.class);
    }
    if (this.gridOptions.toolbarOptions.elementAttr?.id) {
      toolbarElement.id = this.gridOptions.toolbarOptions.elementAttr.id;
    }
  }

  private addSummaryTotalsLabel(event: any, totalLabelText: string) {
    const totalsRow = $(event.component.element()).find('.dx-datagrid-total-footer .dx-datagrid-content');
    const totalsLabel = totalsRow.find('.overall-total-label');
    if (totalsRow.length > 0 && totalsLabel.length === 0) {
      const divTotalLabel = document.createElement('div');
      divTotalLabel.className = 'overall-total-label';
      divTotalLabel.innerHTML = totalLabelText;
      setTimeout(() => totalsRow.append(divTotalLabel), 1);
    }
  }

  private applyColumnGroupings() {
    this.dxGrid.instance.beginUpdate();
    this.gridOptions.columns
      .filter((column) => column.allowGrouping)
      .forEach((column) => {
        const groupIndex = this.groupByColumns.indexOf(column.name);
        this.dxGrid.instance.columnOption(column.name, 'groupIndex', groupIndex > -1 ? groupIndex : undefined);
      });
    this.dxGrid.instance.endUpdate();

    this.setCustomComponentsGroupingApplied();
  }

  private applyReadOnlyColumnStyles(columns) {
    columns.forEach((column: Column) => {
      column.cssClass = addOrRemoveReadOnlyCSS(
        this.gridOptions.editing?.allowUpdating && column.allowEditing,
        column.cssClass
      );
      if (column.columns) {
        this.applyReadOnlyColumnStyles(column.columns);
      }
    });
  }

  private setupColumnsAndTemplates() {
    if (this.gridOptions.selection?.showRowSelector && this.gridOptions.selection.showCheckBoxesMode === 'none') {
      const columns = this.gridOptions.columns.filter((column) => column.name !== rowSelectorColumn.name);
      this.gridOptions.columns = [{ ...rowSelectorColumn }, ...columns];
    }
    this.applyReadOnlyColumnStyles(this.gridOptions.columns);
    this.customCellTemplateComponents = this.customCellTemplateLoaderService.loadCustomCellTemplates(
      this.gridOptions.columns,
      this.gridOptions.extensionMethods,
      this.templateHost
    );
    this.allGroups = this.gridOptions.columns
      .filter((column) => column.allowGrouping)
      .map((columnWithGrouping) => ({ id: columnWithGrouping.name, name: columnWithGrouping.caption }))
      .sort((grouping1, grouping2) => (grouping1.name > grouping2.name ? 1 : -1));
  }

  private applySummaryTotalsStyles() {
    this.gridOptions.summary?.totalItems?.forEach((item) => {
      item.cssClass = [item.cssClass, 'overall-total'].join(' ');
    });
  }

  private setupGridColumnPicker(gridToolbarItems: any[]) {
    const columnPickerId = 'columnPicker';
    // Column picker was alrerady added, nothing to do
    if (gridToolbarItems.some((item) => item.id === columnPickerId)) return;

    const pickerLocation = this.gridOptions.toolbarOptions.columnPickerLocation || 'left';
    const location = pickerLocation === 'left' ? 'before' : 'after';
    gridToolbarItems.unshift({
      ...defaultCustomButtonToolbarItem,
      location: location,
      id: columnPickerId,
      imageSrc: 'assets/shared/images/column-picker.svg',
      tooltipText: this.translocoService.translate('mepGrid.toolbar.showHideColumns'),
      showPopupOnClick: true,
      popupTemplateRef: this.columnPickerTemplate,
      itemClicked: () => {
        this.renderedGridHeight = this.dxGridElementRef.nativeElement.offsetHeight;
        this.setupGridColumnPickerItems();
      },
    } as MEPToolbarItem);
  }

  private setupGridGroupSelectionPicker(gridToolbarItems: any[]) {
    const columnGroupingId = 'columnGrouping';
    if (gridToolbarItems.some((item) => item.id === columnGroupingId)) return;

    this.allGroups = this.gridOptions.columns
      .filter((column) => column.allowGrouping)
      .map((columnWithGrouping) => ({ id: columnWithGrouping.name, name: columnWithGrouping.caption }))
      .sort((grouping1, grouping2) => (grouping1.name > grouping2.name ? 1 : -1));

    gridToolbarItems.unshift({
      ...defaultCustomButtonToolbarItem,
      location: 'before',
      id: columnGroupingId,
      imageSrc: 'assets/shared/images/grouping.svg',
      tooltipText: this.translocoService.translate('mepGrid.grouping.groupings'),
      showPopupOnClick: true,
      popupTemplateRef: this.columnGroupingTemplate,
    } as MEPToolbarItem);
  }

  private setupReorderItems(gridToolbarItems: any[]) {
    const reorderItemsId = 'reorderItems';

    this.dxGrid.instance.columnOption(rowSelectorColumn.name, 'visible', this.gridOptions.selection.showRowSelector);

    gridToolbarItems.unshift(
      getDefaultCustomButtonToolbarItem({
        id: reorderItemsId,
        location: 'before',
        isVisible: this.gridOptions.toolbarOptions.reorderItems.isVisible,
        isDisabled: this.isRowOrderingDisabled,
        tooltip: computed(() => {
          if (this.gridOptions.toolbarOptions.reorderItems.isDisabled()) {
            return (
              this.gridOptions.toolbarOptions.reorderItems.disabledText?.() ||
              this.translocoService.translate('mepGrid.toolbar.reorderItemsDisabled') // fallback to default text when consumer hasn't configured
            );
          } else {
            if (this.isGridEmpty()) {
              return this.translocoService.translate('mepGrid.toolbar.reorderItemsDisabledEmptyGrid');
            } else if (this.hasFewerThanTwoItems()) {
              return this.translocoService.translate('mepGrid.toolbar.reorderItemsDisabledLessThan2Rows');
            } else if (this.mepGridRowEditingService.isNewRowActive()) {
              return this.translocoService.translate('mepGrid.toolbar.reorderItemsDisabledAddingRow');
            }

            return this.translocoService.translate('mepGrid.toolbar.reorderItems');
          }
        }),
        imageSrc: 'assets/shared/images/content-ordering.svg',
        templateClass: computed(() =>
          !this.isRowOrderingDisabled() && this.isRowOrderingActive() ? 'reorder-items-active' : ''
        ),
        itemClicked: () => {
          this.isRowOrderingActive.set(!this.isRowOrderingActive());
          this.dxGrid.instance.clearSorting();
        },
      })
    );

    this.dxGrid.onOptionChanged
      .pipe(
        filter((option) => option.fullName === 'rowDragging.showDragIcons'),
        takeUntil(this.destroyed$)
      )
      .subscribe((showDragIconsEvent) => {
        this.dxGrid.instance.columnOption(
          rowSelectorColumn.name,
          'visible',
          !showDragIconsEvent.value && this.gridOptions.selection.showRowSelector
        );
      });

    const columnSortChangedRegex = /^columns\[\d+\]\.sortOrder$/;
    this.dxGrid.onOptionChanged
      .pipe(
        takeUntil(this.destroyed$),
        filter((event) => columnSortChangedRegex.test(event.fullName) && !!event.value)
      )
      .subscribe(() => {
        this.isRowOrderingActive.set(false);
      });
  }

  // HON-25925 - Move functionality into column picker setup service
  private setupGridColumnPickerItems() {
    this.columnPickerItems = [];
    let visibleColumns = this.dxGrid.instance.getVisibleColumns();
    let i = 0;
    let isvisibleLevelColumnsBand = false;
    //add bands columns from all levels to visible columns
    do {
      const visibleLevelColumnsBand = this.dxGrid.instance.getVisibleColumns(i).filter((column) => column.isBand);
      if (visibleLevelColumnsBand.length > 0) {
        isvisibleLevelColumnsBand = true;
        visibleColumns = [...visibleColumns, ...visibleLevelColumnsBand];
      } else {
        isvisibleLevelColumnsBand = false;
      }
      i++;
    } while (isvisibleLevelColumnsBand);

    this.setupColumnPickerItems(this.columnPickerItems, this.gridOptions.columns, visibleColumns);
    this.columnPickerItems = this.columnPickerItems.sort((a, b) => a.text.localeCompare(b.text));

    this.columnPickerItems.forEach((item) => {
      if (item.children && item.children.length > 0) {
        item.children = item.children.sort((a, b) => a.text.localeCompare(b.text));
      }
    });
  }

  private setupColumnPickerItems(columnPickerItems, columns, visibleColumns) {
    columns
      .filter((column) => column.showInColumnChooser && column.visible)
      .forEach((column) => {
        const childColumnPickerItems = column.columns
          ? column.columns.map((childColumn) => this.createColumnPickerItem(childColumn, column, visibleColumns))
          : [];

        const columnItem = this.createColumnPickerItem(column, null, visibleColumns);
        columnItem.children = childColumnPickerItems;

        columnPickerItems.push(columnItem);
      });
  }

  private createColumnPickerItem(column, parentColumn, visibleColumns) {
    const isParent = !!column.columns;
    const isVisibleColumn = (item) => visibleColumns.find((visibleColumn) => visibleColumn.name === item.name);
    const notAllChildrenSelected = isParent && column.columns.some((child) => !isVisibleColumn(child));

    return {
      key: column.name,
      text: column.caption,
      parentKey: parentColumn ? parentColumn.name : undefined,
      expanded: !!parentColumn,
      isSelected: !!isVisibleColumn(column),
      children: parentColumn ? column.columns : [],
      isIndeterminate: notAllChildrenSelected && !!isVisibleColumn(column),
      disabled: !column.allowHiding,
    };
  }

  private setupConsumerToolbarItems(gridToolbarItems) {
    const consumerToolbarItems = this.gridOptions.toolbarOptions.items.filter((item) => {
      return !gridToolbarItems.includes(item);
    });
    gridToolbarItems.unshift(...consumerToolbarItems);
  }

  private setupInfoGraphic() {
    let isInitialLoad = true;
    this.itemCountService.totalCount$
      .pipe(
        map(
          (count) =>
            (count <= 0 && !this.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad) ||
            (count <= 0 && this.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad && isInitialLoad)
        ),
        tap(() => {
          isInitialLoad = false;
        }),
        takeUntil(this.destroyed$)
      )
      .subscribe((visible) => this.isInfoGraphicVisible.set(visible));
  }

  onGroupingChanged() {
    this.onGroupingSelectionsChanged();
    this.applyColumnGroupings();
  }

  private onGroupingSelectionsChanged() {
    this.isGroupingApplied.set(this.groupByColumns.length > 0);
    if (this.gridOptions.grouping.onGroupingSelectionChanged) {
      this.gridOptions.grouping.onGroupingSelectionChanged(this.groupByColumns);
    }
  }

  private setCustomComponentsGroupingApplied() {
    this.customCellTemplateComponents.forEach((component) => {
      component.instance.isGroupingApplied = this.isGroupingApplied();
    });
  }

  private loadColumnGroupingState() {
    if (this.gridOptions.toolbarOptions?.showColumnGrouping) {
      this.groupByColumns = this.dxGrid.instance
        .getVisibleColumns()
        .filter(
          (column: Column) =>
            column.groupIndex > -1 && this.allGroups.map((group) => group.id).indexOf(column.name) > -1
        )
        .sort((column1: Column, column2: Column) => column1.groupIndex - column2.groupIndex)
        .map((column: Column) => column.name);
      this.isGroupingApplied.set(this.groupByColumns.length > 0);
      this.setCustomComponentsGroupingApplied();

      if (this.isGroupingApplied()) {
        this.onGroupingSelectionsChanged();
      }
    }
  }

  private setupGridSelectedItemsCountLabel(gridToolbarItems: any[]) {
    if (gridToolbarItems.some((item) => item.id === this.SELECTED_ITEMS_COUNT_ID)) {
      return;
    }

    gridToolbarItems.push({
      ...defaultCustomHtmlToolbarItem,
      location: 'before',
      id: this.SELECTED_ITEMS_COUNT_ID,
      htmlTemplateRef: this.itemsCountTemplate,
      visible: true,
    } as MEPToolbarItem);
  }

  private setupGridFiltersCountLabel(gridToolbarItems: any[]) {
    if (gridToolbarItems.some((item) => item.id === this.FILTERS_COUNT_ID)) {
      return;
    }

    gridToolbarItems.push(
      getToolbarSeparator({
        id: this.FILTERS_SEPARATOR_ID,
        isVisible: computed(() => this.filtersCount() > 0),
      })
    );

    gridToolbarItems.push({
      ...defaultCustomHtmlToolbarItem,
      location: 'before',
      id: this.FILTERS_COUNT_ID,
      htmlTemplateRef: this.filtersCountTemplate,
      visible: true,
    } as MEPToolbarItem);
  }

  private updateFiltersCount() {
    // Get all visible columns and check their filter values
    const visibleColumns = this.dxGrid.instance.getVisibleColumns();

    if (!visibleColumns?.length) {
      this.filtersCount.set(0);
      return;
    }

    const activeFiltersCount = visibleColumns.filter((column) => {
      if (this.hasActiveFilterValue(column.filterValue)) {
        return true;
      }
      return this.hasActiveFilterValues(column.filterValues);
    }).length;

    this.filtersCount.set(activeFiltersCount);
  }

  private hasActiveFilterValue(value: any): boolean {
    return value !== null && value !== undefined && value !== '';
  }

  private hasActiveFilterValues(values: any[]): boolean {
    return Array.isArray(values) && values.length > 0;
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.resizeObserver?.disconnect();
  }

  /** When context menu is enabled, double-clicking near a column separator auto-fits that column. */
  private setupColumnAutoFitOnSeparatorDblClick(): void {
    if (!this.gridOptions.showContextMenu) return;
    this.mepGridColumnContextMenuService.setupColumnAutoFitOnSeparatorDblClick(
      this.dxGridElementRef.nativeElement,
      this.dxGrid.instance,
      this.destroyed$
    );
  }

  /**
   * Observes the grid container for size changes (e.g. from as-split panel resizes)
   * and hides the focus overlay during the resize to prevent it from appearing at
   * stale coordinates.
   *
   * Uses opacity:0 instead of display:none so the overlay remains in the DOM layout.
   * The overlay stays hidden until DevExtreme fires its 'focusedCellChanged' event
   * (triggered by user interaction: click or keyboard navigation). That event fires AFTER DevExtreme has
   * positioned the overlay, so we can safely reveal without any timing hacks.
   */
  private observeContainerResize(): void {
    const el = this.dxGridElementRef?.nativeElement;
    if (!el || typeof ResizeObserver === 'undefined') return;

    let lastWidth = el.offsetWidth;
    let revealHandler: (() => void) | null = null;

    this.resizeObserver = new ResizeObserver(() => {
      const currentWidth = el.offsetWidth;
      if (currentWidth === lastWidth) return;
      lastWidth = currentWidth;

      el.classList.add('mep-grid--container-resizing');

      // Attach reveal listener only once (guard against repeated ResizeObserver callbacks)
      if (!revealHandler) {
        revealHandler = () => {
          this.dxGrid?.instance?.off('focusedCellChanged', revealHandler);
          this.dxGrid?.instance?.off('cellClick', revealHandler);
          revealHandler = null;
          el.classList.remove('mep-grid--container-resizing');
        };
        this.dxGrid?.instance?.on('focusedCellChanged', revealHandler);
        this.dxGrid?.instance?.on('cellClick', revealHandler);
      }
    });

    this.resizeObserver.observe(el);
  }
}
