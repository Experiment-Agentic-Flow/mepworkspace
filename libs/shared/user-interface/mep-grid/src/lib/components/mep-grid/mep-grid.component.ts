import {
  AfterViewInit,
  Component,
  ComponentFactoryResolver,
  ContentChildren,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  TemplateRef,
  Type,
  ViewChild,
} from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { ContentHostDirective } from './templates/content-host.directive';
import { addOrRemoveReadOnlyCSS, MEPColumnOptions, rowSelectorColumn } from './options/column-options';
import { MEPTemplateDirective } from './templates/mep-template.directive';
import { MEPGridOptions } from './options/grid-options';
import * as $ from 'jquery';
import dxDataGrid, { CellPreparedEvent, Column } from 'devextreme/ui/data_grid';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { map, takeUntil, tap } from 'rxjs/operators';
import { defaultCustomButtonToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { ColumnPickerItem } from '../column-picker/column-picker-item.model';
import CustomStore from 'devextreme/data/custom_store';
import { GroupingSelectionModel } from '../grouping-selection/grouping-selection.model';

@Component({
  selector: 'mep-grid',
  templateUrl: './mep-grid.component.html',
  styleUrls: ['./mep-grid.component.scss'],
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
  @Output() filterChangedEvent = new EventEmitter<Map<string, string[]>>();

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

  private destroyed$: Subject<void> = new Subject();
  private customCellTemplateComponents = [];
  private renderedGridHeight;
  private readonly toolbarHeightOffset = 45;

  constructor(private componentFactoryResolver: ComponentFactoryResolver, private translocoService: TranslocoService) {}

  ngOnInit() {
    if (!this.gridOptions?.columns) throw new Error('invalid grid configuration. columns options missing');

    if (this.gridOptions.selection?.showRowSelector && this.gridOptions.selection.mode === 'single') {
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
  }

  ngAfterViewInit() {
    this.dxGrid.instance.on('cellClick', this.onCellClick);

    if (this.gridOptions.noDataInfoGraphic)
      this.dxGrid.onOptionChanged.pipe(takeUntil(this.destroyed$)).subscribe((e) => {
        if (e.fullName === 'dataSource') {
          this.setupDataGridEmptyStream(e.value);
        }
      });

    //set up toolbar before loading the Group state
    this.prepareToolbar();
    this.loadColumnGroupingState();
  }

  // this code is based an an support example from the DevExtreme forum
  onCellPrepared(event: CellPreparedEvent) {
    if (event.rowType == 'header') {  
      if (this.gridOptions.showColumnHeaderTooltips && event.columnIndex < this.gridOptions?.columns?.length) {
        event.cellElement.addEventListener('mouseover', (mouseEvent: MouseEvent) => this.mouseOverCellHandler(event.cellElement, this.gridOptions.columns[event.columnIndex]));
      }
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
      const componentFactory = this.componentFactoryResolver.resolveComponentFactory(template.component);
      const component = templateViewContainerRef.createComponent(componentFactory);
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
  }

  private setupColumnPickerItems(columnPickerItems, columns, visibleColumns) {
    columns
      .filter((column) => column.showInColumnChooser && column.visible)
      .forEach((column) => {
        columnPickerItems.push({
          key: column.name,
          text: column.caption,
          isSelected: !!visibleColumns.find((vc) => vc.name === column.name),
        });
        if (column.columns) {
          this.setupColumnPickerItems(columnPickerItems, column.columns, visibleColumns);
        }
      });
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
      dataSource.on('loaded', () => {
        this.isDataGridEmpty$.next(this.dxGrid.instance.totalCount() === 0);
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

  onRowUpdating(event) {
    if (this.gridOptions.trimValues) {
      const key = Object.keys(event.newData)[0];
      let value = Object.values(event.newData)[0];

      if (value && Array.isArray(value)) {
        value = value.map((val) => (val as string).trim());
      } else if (typeof value === 'string' || value instanceof String) {
        value = (value as string).trim();
      }
      event.newData[key] = value;
    }
  }

  onOptionChanged(e) {
    if (e.fullName) {
      if (e.fullName.toLowerCase().indexOf('filter') !== -1 || e.fullName.toLowerCase().indexOf('datasource') !== -1) {
        this.filterChangedEvent.emit(this.getFilterValues());
      }
    }
  }

  getFilterValues() {
    const result = new Map<string, string[]>();

    const store = this.dxGrid.instance.getDataSource().store();
    const columns = this.dxGrid.instance.getVisibleColumns();

    columns.forEach((column) => {
      const filterType = column.filterType;
      const filterValues = column.filterValues;

      if (filterValues) {
        const displayValue = (value: any) => value !== null ? value.toString() : column.caption + ' (Blanks)';

        if (filterType && filterType.toLowerCase() === 'exclude') {
          store.load({ group: column.dataField }).then((loadResult) => {
            if (Array.isArray(loadResult)) {
              var newFilterValues = loadResult
                .map((group) => group.key)
                .filter((value) => !filterValues.includes(value))
              result.set(
                column.caption,
                newFilterValues.map((value) => displayValue(value))
              );
            }
          });
        } else {
          result.set(
            column.caption,
            filterValues.map((value) => displayValue(value))
          );
        }
      }
    });

    return result;
  }

  clearFilter(columnName: string = null, columnValue: string = null): void {
    if (columnValue && columnValue.includes('(Blanks)')) {
      columnValue = null;
    }

    if (columnName) {
      const column = this.dxGrid.instance.columnOption(columnName);

      const filterType = column.filterType;

      if (column.filterValues) {
        if (filterType && filterType.toLowerCase() === 'exclude') {
          this.dxGrid.instance
            .getDataSource()
            .store()
            .load({ group: column.dataField })
            .then((loadResult) => {
              if (Array.isArray(loadResult)) {
                const allFilterValues = loadResult.map((group) => group.key);

                if (allFilterValues.length === column.filterValues.length + 1) {
                  //all excluded values have been removed so we reset the filter value
                  //otherwise no data will be displayed because all data are excluded
                  this.dxGrid.instance.columnOption(column.dataField, 'filterValues', null);
                } else {
                  if (!column.filterValues.includes(columnValue)) {
                    column.filterValues.push(columnValue);
                  }
                }
              }
            });
        } else {
          const index = column.filterValues.indexOf(columnValue);
          if (index !== -1) {
            column.filterValues.splice(index, 1);
          }
        }
      }

      this.dxGrid.instance.refresh();
      this.filterChangedEvent.emit(this.getFilterValues());
    } else {
      this.dxGrid.instance.clearFilter();
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
  }
}
