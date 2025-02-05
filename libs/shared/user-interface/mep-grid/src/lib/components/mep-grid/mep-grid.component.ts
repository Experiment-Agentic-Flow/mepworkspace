import {
  AfterViewInit,
  Component,
  computed,
  ContentChildren,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  Signal,
  signal,
  TemplateRef,
  Type,
  ViewChild,
} from '@angular/core';
import {
  MEPToolbarItem,
  defaultCustomButtonToolbarItem,
  getDefaultCustomButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import dxDataGrid, { CellPreparedEvent, Column, EditorPreparingEvent } from 'devextreme/ui/data_grid';
import $ from 'jquery';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { filter, map, takeUntil, tap } from 'rxjs/operators';
import { MepGridApi } from '../../models/mep-grid-api';
import { MepGridRowEditingService } from '../../services/mep-grid-row-editing.service';
import { ColumnPickerItem } from '../column-picker/column-picker-item.model';
import { GroupingSelectionModel } from '../grouping-selection/grouping-selection.model';
import { MEPColumnOptions, addOrRemoveReadOnlyCSS, rowSelectorColumn } from './options/column-options';
import { MEPGridOptions } from './options/grid-options';
import { ContentHostDirective } from './templates/content-host.directive';
import { MEPTemplateDirective } from './templates/mep-template.directive';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-grid',
  templateUrl: './mep-grid.component.html',
  styleUrls: ['./mep-grid.component.scss'],
  providers: [MepGridRowEditingService],
})
export class MEPGridComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('grid') dxGrid: DxDataGridComponent;
  @ViewChild('grid', { read: ElementRef }) dxGridElementRef: ElementRef<HTMLElement>;
  @ViewChild(ContentHostDirective, { static: true }) templateHost: ContentHostDirective;
  @ViewChild('columnPickerPopupTemplate') columnPickerTemplate: TemplateRef<any>;
  @ViewChild('columnGroupingPopupTemplate') columnGroupingTemplate: TemplateRef<any>;
  @ContentChildren(MEPTemplateDirective) mepTemplateDirectives: QueryList<MEPTemplateDirective>;
  @Input() isLoadPanelDisabled = false;
  @Input() gridOptions: MEPGridOptions;

  // HON-12954: Remove this event, consumer should use native selectionChanged event to determine if there is a selected row
  @Output() selectedRowEvent = new EventEmitter();
  @Output() gridApiReady = new EventEmitter<MepGridApi>();

  isGroupingApplied = false;
  private isDataGridEmpty$ = new BehaviorSubject(false);
  isInfoGraphicVisible$: Observable<boolean>;
  columnPickerItems: ColumnPickerItem[];
  get columnPickerMaxHeight() {
    return `${this.renderedGridHeight - this.toolbarHeightOffset}px`;
  }
  allGroups: GroupingSelectionModel[] = [];
  groupByColumns: string[] = [];
  isRowSelected = false;
  private isDragAndDropOrderingActive = signal(false);
  private isDragAndDropDisabled: Signal<boolean>;
  showRowDragAndDropIcons: Signal<boolean>;

  private destroyed$: Subject<void> = new Subject();
  private customCellTemplateComponents = [];
  private renderedGridHeight;
  private readonly toolbarHeightOffset = 45;
  private readonly disabledColor = '#F1F1F6';
  private isGridEmpty: Signal<boolean>;

  constructor(
    private translocoService: TranslocoService,
    private mepGridRowEditingService: MepGridRowEditingService
  ) {
    this.isGridEmpty = toSignal(this.isDataGridEmpty$);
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
    this.mepGridRowEditingService.onNewRowInitialized(e);
  }

  onFocusedCellChanging(e) {
    this.mepGridRowEditingService.onFocusedCellChanging(e);
  }

  onRowValidating(e: any) {
    this.mepGridRowEditingService.onRowValidating(e);
  }

  ngOnInit() {
    this.gridApiReady.emit({
      isNewRowActive: this.mepGridRowEditingService.isNewRowActive,
      isRowValid: this.mepGridRowEditingService.isRowValid,
      isRowDirty: this.mepGridRowEditingService.isRowDirty,
      isRowEditing: this.mepGridRowEditingService.isRowEditing,
      focusLastEditedCell: this.focusLastEditedCell.bind(this),
    });

    if (!this.gridOptions?.columns) throw new Error('invalid grid configuration. columns options missing');

    this.mepGridRowEditingService.setEditingOptions(this.gridOptions.editing);

    if (this.gridOptions.selection?.showRowSelector && this.gridOptions.selection.showCheckBoxesMode === 'none') {
      const columns = this.gridOptions.columns.filter((column) => column.name !== rowSelectorColumn.name);
      this.gridOptions.columns = [{ ...rowSelectorColumn }, ...columns];
    }

    this.loadCustomCellTemplates(this.gridOptions.columns);
    this.applySummaryTotalsStyles();
    this.applyReadOnlyColumnStyles(this.gridOptions.columns);

    if (this.gridOptions.noDataInfoGraphic) {
      this.setupInfoGraphic();
    }

    this.performFilterRowTranslations();

    this.showRowDragAndDropIcons = computed(() => {
      return !this.isDragAndDropDisabled() && this.isDragAndDropOrderingActive();
    });

    this.isDragAndDropDisabled = computed(
      () => this.gridOptions.toolbarOptions.reorderItems.isDisabled() || this.isGridEmpty()
    );
  }

  ngAfterViewInit() {
    this.dxGrid.instance.on('cellClick', this.onCellClick);

    if (this.gridOptions.noDataInfoGraphic)
      this.dxGrid.onOptionChanged.pipe(takeUntil(this.destroyed$)).subscribe((e) => {
        if (e.fullName === 'dataSource') {
          this.setupDataGridEmptyStream(e.value);
        }
      });

    const columnSortChangedRegex = /^columns\[\d+\]\.sortOrder$/;
    this.dxGrid.onOptionChanged
      .pipe(
        takeUntil(this.destroyed$),
        filter((event) => columnSortChangedRegex.test(event.fullName) && !!event.value)
      )
      .subscribe(() => {
        this.isDragAndDropOrderingActive.set(false);
      });

    //set up toolbar before loading the Group state
    this.prepareToolbar();
    this.loadColumnGroupingState();
  }

  // this code is based an an support example from the DevExtreme forum
  onCellPrepared(event: CellPreparedEvent) {
    this.mepGridRowEditingService.onCellPrepared(event);
    if (event.rowType === 'header') {
      if (this.gridOptions.showColumnHeaderTooltips && event.columnIndex < this.gridOptions?.columns?.length) {
        event.cellElement.addEventListener('mouseover', (mouseEvent: MouseEvent) =>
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
    this.setElementTooltipFromColumn(headerElement, column);
  }

  setElementTooltipFromColumn(element: Element, column: MEPColumnOptions) {
    if (element && column) {
      let tooltip = column.columnHeaderTooltip ?? column.caption;
      element.setAttribute('title', tooltip);
    }
  }

  // HON-25923 - Move disableCellEditor to editing options and compose functionality using the grid row editing service
  onEditorPreparing(event: EditorPreparingEvent) {
    this.mepGridRowEditingService.onEditorPreparing(event);
    if (event.parentType === 'dataRow') {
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
    if (this.gridOptions.summary?.totalsLabelText) {
      this.addSummaryTotalsLabel(event, this.gridOptions.summary.totalsLabelText);
    }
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

      this.setupReorderItems(toolbarItems);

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

  private applySummaryTotalsStyles() {
    this.gridOptions.summary?.totalItems?.forEach((item) => {
      item.cssClass = [item.cssClass, 'overall-total'].join(' ');
    });
  }

  // HON-25924 - Move responsibility into a custom cell templater loader service
  /**
   * Dynamically load any custom templates defined in the specified column options and set
   * the appropriate cellTemplate name to match that of the custom template.
   */
  private loadColumnsCellTemplates(
    columns: any[],
    customCellTemplates: { templateName: string; component: Type<any> }[]
  ) {
    columns.forEach((column) => {
      if (column.columns) {
        this.loadColumnsCellTemplates(column.columns, customCellTemplates);
      }
      if (column.customCellTemplate) {
        customCellTemplates.push(column.customCellTemplate);
        column.cellTemplate = <any>column.customCellTemplate.templateName;
      }
      if (column.customEditCellTemplate) {
        customCellTemplates.push(column.customEditCellTemplate);
        column.editCellTemplate = <any>column.customEditCellTemplate.templateName;
      }
      if (column.customHeaderCellTemplate) {
        customCellTemplates.push(column.customHeaderCellTemplate);
        column.headerCellTemplate = <any>column.customHeaderCellTemplate.templateName;
      }
      if (column.customGroupCellTemplate) {
        customCellTemplates.push(column.customGroupCellTemplate);
        column.groupCellTemplate = <any>column.customGroupCellTemplate.templateName;
      }
    });
  }

  /**
   * Dynamically load any custom templates defined in the specified column options and set
   * the appropriate cellTemplate name to match that of the custom template.
   */
  private loadCustomCellTemplates(columns: MEPColumnOptions[]) {
    const customCellTemplates: { templateName: string; component: Type<any> }[] = [];

    this.loadColumnsCellTemplates(columns, customCellTemplates);

    const templateViewContainerRef = this.templateHost.viewContainerRef;
    customCellTemplates.forEach((template) => {
      const component = templateViewContainerRef.createComponent(template.component);
      component.instance.extensionMethods = this.gridOptions.extensionMethods;
      this.customCellTemplateComponents.push(component);
    });
  }

  private setupGridColumnPicker(gridToolbarItems: any[]) {
    const columnPickerId = 'columnPicker';
    if (gridToolbarItems.some((item) => item.id === columnPickerId)) return;

    gridToolbarItems.unshift({
      ...defaultCustomButtonToolbarItem,
      location: 'before',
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

    gridToolbarItems.unshift(
      getDefaultCustomButtonToolbarItem({
        id: reorderItemsId,
        location: 'before',
        isVisible: this.gridOptions.toolbarOptions.reorderItems.isVisible,
        isDisabled: this.isDragAndDropDisabled,
        tooltip: computed(() => {
          if (this.gridOptions.toolbarOptions.reorderItems.isDisabled()) {
            return (
              this.gridOptions.toolbarOptions.reorderItems.disabledText() ||
              this.translocoService.translate('mepGrid.toolbar.reorderItemsDisabled') // fallback to default text when consumer hasn't configured
            );
          } else {
            // HON-30903 - Missing case where grid has disabled drag and drop ordering e.g. due to there being no rows to order.
            return this.translocoService.translate('mepGrid.toolbar.reorderItems');
          }
        }),
        imageSrc: 'assets/shared/images/content-ordering.svg',
        templateClass: computed(() =>
          !this.isDragAndDropDisabled() && this.isDragAndDropOrderingActive() ? 'reorder-items-active' : ''
        ),
        itemClicked: () => {
          this.isDragAndDropOrderingActive.set(!this.isDragAndDropOrderingActive());
          this.dxGrid.instance.clearSorting();
        },
      })
    );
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
    this.setupDataGridEmptyStream(this.gridOptions.dataSource);

    this.isInfoGraphicVisible$ = this.isDataGridEmpty$.pipe(
      map(
        (isEmpty) =>
          (isEmpty && !this.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad) ||
          (isEmpty && this.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad && isInitialLoad)
      ),
      tap(() => {
        isInitialLoad = false;
      })
    );
  }

  private setupDataGridEmptyStream(dataSource) {
    if (dataSource instanceof DataSource) {
      dataSource.on('changed', () => {
        this.isDataGridEmpty$.next(this.dxGrid.instance.totalCount() === 0);
      });
    }
    if (dataSource instanceof Array) {
      this.isDataGridEmpty$.next(dataSource.length === 0);
    }
    if (dataSource instanceof CustomStore) {
      dataSource.on('loaded', (e: { data: any[]; totalCount: number }) => {
        this.isDataGridEmpty$.next(e.data.length === 0);
      });
    }
  }

  onGroupingChanged() {
    this.onGroupingSelectionsChanged();
    this.applyColumnGroupings();
  }

  private onGroupingSelectionsChanged() {
    if (this.gridOptions.grouping.onGroupingSelectionChanged) {
      this.gridOptions.grouping.onGroupingSelectionChanged(this.groupByColumns);
    }
  }

  private setCustomComponentsGroupingApplied() {
    this.isGroupingApplied = this.groupByColumns.length > 0;
    this.customCellTemplateComponents.forEach((component) => {
      component.instance.isGroupingApplied = this.isGroupingApplied;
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
      this.setCustomComponentsGroupingApplied();

      if (this.isGroupingApplied) {
        this.onGroupingSelectionsChanged();
      }
    }
  }

  // HON-25927 - Create a filter row configuration service to handle this
  private performFilterRowTranslations() {
    this.gridOptions.filterRow.operationDescriptions = {
      between: this.translocoService.translate('mepGrid.filterRow.between'),
      contains: this.translocoService.translate('mepGrid.filterRow.contains'),
      endsWith: this.translocoService.translate('mepGrid.filterRow.endsWith'),
      equal: this.translocoService.translate('mepGrid.filterRow.equals'),
      greaterThan: this.translocoService.translate('mepGrid.filterRow.greaterThan'),
      greaterThanOrEqual: this.translocoService.translate('mepGrid.filterRow.greaterThanOrEqual'),
      lessThan: this.translocoService.translate('mepGrid.filterRow.lessThan'),
      lessThanOrEqual: this.translocoService.translate('mepGrid.filterRow.lessThanOrEqual'),
      notContains: this.translocoService.translate('mepGrid.filterRow.notContains'),
      notEqual: this.translocoService.translate('mepGrid.filterRow.notEquals'),
      startsWith: this.translocoService.translate('mepGrid.filterRow.startsWith'),
    };
    this.gridOptions.filterRow.resetOperationText = this.translocoService.translate('mepGrid.filterRow.reset');
    this.gridOptions.filterRow.showAllText = '(' + this.translocoService.translate('allText') + ')';
  }

  private focusLastEditedCell() {
    const columnIndex = this.dxGrid.focusedColumnIndex;
    const rowIndex = this.dxGrid.focusedRowIndex;
    this.dxGrid.instance.editCell(rowIndex, columnIndex);
    const lastFocusedCell = this.dxGrid.instance.getCellElement(rowIndex, columnIndex);
    this.dxGrid.instance.focus(lastFocusedCell);
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
  }
}
