import {
  AfterViewInit,
  Component,
  ComponentFactoryResolver,
  ContentChildren,
  ElementRef,
  EventEmitter,
  HostListener,
  Injectable,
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
import dxDataGrid, { Column } from 'devextreme/ui/data_grid';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, ReplaySubject, Subject } from 'rxjs';
import { map, takeUntil, tap } from 'rxjs/operators';
import { defaultCustomButtonToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Properties } from 'devextreme/ui/toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { ColumnPickerItem } from '../column-picker/column-picker-item.model';
import CustomStore from 'devextreme/data/custom_store';
import { GroupingSelectionModel } from '../grouping-selection/grouping-selection.model';
import { InitializedEvent as DataGridInitializedEvent } from 'devextreme/ui/data_grid';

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

  isGroupingApplied = false;
  private isDataGridEmpty$ = new BehaviorSubject(false);
  isInfoGraphicVisible$: Observable<boolean>;
  columnPickerItems: ColumnPickerItem[];
  get columnPickerMaxHeight() {
    return `${this.renderedGridHeight - this.toolbarHeightOffset}px`;
  }
  allGroups: GroupingSelectionModel[] = [];
  groupByColumns: string[] = [];

  private destroyed$: Subject<void> = new Subject();
  private customCellTemplateComponents = [];
  private renderedGridHeight;
  private readonly toolbarHeightOffset = 45;
  helper;

  constructor(private componentFactoryResolver: ComponentFactoryResolver, private translocoService: TranslocoService, observerService: ObserverService) {
    this.helper = observerService.getInstance();
  }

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

  onDataGridInitialized({ component, element }: DataGridInitializedEvent) {
    if (!element || !component) return;
    this.helper.subscribe(component, element, component.updateDimensions, 0, 0);
  }

  ngAfterViewInit() {
    this.dxGrid.instance.on('cellClick', this.onCellClick);

    if(this.gridOptions.noDataInfoGraphic)
    this.dxGrid.onOptionChanged.pipe(takeUntil(this.destroyed$)).subscribe((e) => {
      if (e.fullName === 'dataSource') {
        this.setupDataGridEmptyStream(e.value);
      }
    });

    this.loadColumnGroupingState();
  }

  onSelectionChanged(event: { selectedRowKeys: string[]; selectedRowsData: any[] }) {
    if (event?.selectedRowKeys?.length) {
      this.selectedRowEvent.emit(event.selectedRowsData);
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

  /**
   * This event is called multiple times during initialization by the dxGrid.
   * Consumers of mep-grid will handle this event callback after all here are handled.
   * **/
  onToolbarPreparing(e: { toolbarOptions: Properties }) {
    if (this.gridOptions.toolbarOptions?.visible) {
      this.setupConsumerToolbarItems(e.toolbarOptions.items);

      if (this.gridOptions.toolbarOptions.showColumnGrouping) {
        this.setupGridGroupSelectionPicker(e.toolbarOptions.items);
      }

      if (this.gridOptions.toolbarOptions.showColumnPicker) {
        this.setupGridColumnPicker(e.toolbarOptions.items);
      }
    }
  }

  onToolbarItemClicked(e) {
    this.gridOptions.toolbarOptions.toolbarItemClicked?.call(e);
  }

  @HostListener('window:resize', ['$event'])
  onResize(e) {
    this.renderedGridHeight = this.dxGridElementRef.nativeElement.offsetHeight;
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
   **/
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
   **/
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
      } else {
        value = (value as string).trim();
      }
      event.newData[key] = value;
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
  }
}

export class ObserverHelper {
  private __resizeObserver: ResizeObserver;
  private __resizeCallbacks: Map<Element, Map<Element, Function>>;

  constructor() {
    this.__resizeCallbacks = new Map();
    this.__resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const listeners = this.__resizeCallbacks.get(entry.target);
        listeners &&
          listeners.forEach((resizeCallback) => resizeCallback(entry));
      });
    });
  }
  isSizeChanged = (value1: number, value2: number, delta: number) => {
    return !value1 || Math.abs(value2 - value1) > delta;
  };
  debounce = (func: Function, timeout: number) => {
    let timer: number;
    return (...args: any) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        func.apply(this, args);
      }, timeout);
    };
  };
  resizeCallback =
    (component: any, delta = 1, resizeAction: Function) =>
    (container: ResizeObserverEntry) => {
      let { width, height } = container.contentRect;
      if (
        this.isSizeChanged(component.__observableWidth, width, delta) ||
        this.isSizeChanged(component.__observableHeight, height, delta)
      ) {
        component.__observableHeight = height;
        component.__observableWidth = width;
        if (width === 0 || height === 0) return;
        resizeAction && resizeAction.apply(component);
      }
    };
  subscribe(
    component: any,
    element: Element | null,
    resizeAction: Function,
    delta: number,
    delay: number
  ) {
    if (!resizeAction || !element) {
      console.error('Subscription failed. No reisze callback or element passed');
      return;
    }
    let listeners = this.__resizeCallbacks.get(element);
    if (!listeners) {
      this.__resizeObserver.observe(element);
      listeners = new Map<Element, Function>();
    }
    const newResizeCallback = this.resizeCallback(
      component,
      delta,
      resizeAction
    );
    listeners.set(
      component.element(),
      delay ? this.debounce(newResizeCallback, delay) : newResizeCallback
    );
    this.__resizeCallbacks.set(element, listeners);
    component.on('disposing', ({ component }: any) => {
      this.unsubscribe(element, component.element());
    });
  }
  unsubscribe(key1: Element, key2: Element) {
    let listeners = this.__resizeCallbacks.get(key1);
    if (!listeners) {
      console.error('Unsubscribe failed');
      return;
    }
    listeners.delete(key2);
    if (listeners.size === 0) {
      this.__resizeCallbacks.delete(key1);
      this.__resizeObserver.unobserve(key1);
    } else {
      this.__resizeCallbacks.set(key1, listeners);
    }
  }
  disconnect() {
    this.__resizeCallbacks.clear();
    this.__resizeObserver.disconnect();
  }
}

const observerHelper = new ObserverHelper();

@Injectable({
  providedIn: 'root',
})
export class ObserverService {
   getInstance() {
      return observerHelper;
   }
}
