import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ComponentFactoryResolver,
  ContentChildren,
  EventEmitter,
  Input,
  OnInit,
  Output,
  QueryList,
  Type,
  ViewChild,
} from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { ContentHostDirective } from './templates/content-host.directive';
import { addOrRemoveReadOnlyCSS, MEPColumnOptions, rowSelectorColumn } from './options/column-options';
import { MEPTemplateDirective } from './templates/mep-template.directive';
import { MEPGridOptions } from './options/grid-options';
import * as $ from 'jquery';
import dxDataGrid, { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { dxToolbarOptions } from 'devextreme/ui/toolbar';
import DataSource from 'devextreme/data/data_source';
import {  Observable, ReplaySubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Component({
  selector: 'mep-grid',
  templateUrl: './mep-grid.component.html',
  styleUrls: ['./mep-grid.component.scss'],
})
export class MEPGridComponent implements OnInit, AfterViewInit {
  @ViewChild('grid') dxGrid: DxDataGridComponent;
  @ViewChild(ContentHostDirective, { static: true }) templateHost: ContentHostDirective;

  @ContentChildren(MEPTemplateDirective) mepTemplateDirectives: QueryList<MEPTemplateDirective>;

  @Input() gridOptions: MEPGridOptions;

  @Input() set groupByColumns(groupByColumns: string[]) {
    this._groupByColumns = groupByColumns;
    this.applyColumnGroupings();
  }

  @Output() selectedRowEvent = new EventEmitter();

  _groupByColumns: string[] = [];
  private customCellTemplateComponents = [];
  isGroupingApplied = false;

  isInfoGraphicVisible$: Observable<boolean>;

  constructor(private componentFactoryResolver: ComponentFactoryResolver) {}

  ngOnInit() {
    if (!this.gridOptions?.columns) throw new Error('invalid grid configuration. columns options missing');

    if (this.gridOptions.selection?.showRowSelector && this.gridOptions.selection.mode === 'single') {
      const columns = this.gridOptions.columns.filter((column) => column.dataField !== rowSelectorColumn.dataField);
      this.gridOptions.columns = [{ ...rowSelectorColumn }, ...columns];
    }

    this.loadCustomCellTemplates(this.gridOptions.columns);
    this.applySummaryTotalsStyles();
    this.applyReadOnlyColumnStyles();
    if (this.gridOptions.placeHolderInfographic) {
      this.setupInfoGraphic();
    }
  }

  private setupInfoGraphic() {
    let isInitialLoad = true;
    const isDataGridEmpty$ = new ReplaySubject(1);
    const setupDataGridEmpty = (dataSource) => {
      if (dataSource instanceof DataSource) {
        dataSource.on('changed', () => {
          isDataGridEmpty$.next(this.dxGrid.instance.totalCount() === 0);
        });
      }
      if (dataSource instanceof Array) {
        isDataGridEmpty$.next(dataSource.length === 0);
      }
    };
    setupDataGridEmpty(this.gridOptions.dataSource);

    this.gridOptions.onOptionChanged = (e) => {
      if (e.fullName !== 'dataSource') return;
      setupDataGridEmpty(e.value);
    };

    this.isInfoGraphicVisible$ = isDataGridEmpty$.pipe(
      map(
        (isEmpty) =>
          (isEmpty && !this.gridOptions.placeHolderInfographic.showOnlyOnInitialLoad) ||
          (isEmpty && this.gridOptions.placeHolderInfographic.showOnlyOnInitialLoad && isInitialLoad)
      ),
      tap(() => {
        isInitialLoad = false;
      })
    );
  }

  ngAfterViewInit() {
    this.dxGrid.instance.on('contentReady', this.onContentReady);
    this.dxGrid.instance.on('cellClick', this.onCellClick);
  }

  /**
   * Dynamically load any custom templates defined in the specified column options and set
   * the appropriate cellTemplate name to match that of the custom template.
   **/
  private loadCustomCellTemplates(columns: MEPColumnOptions[]) {
    const customCellTemplates: { templateName: string; component: Type<any> }[] = [];
    columns.forEach((column) => {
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

    const templateViewContainerRef = this.templateHost.viewContainerRef;
    customCellTemplates.forEach((template) => {
      const componentFactory = this.componentFactoryResolver.resolveComponentFactory(template.component);
      const component = templateViewContainerRef.createComponent(componentFactory);
      component.instance.extensionMethods = this.gridOptions.extensionMethods;
      this.customCellTemplateComponents.push(component);
    });
  }

  private applyColumnGroupings() {
    this.gridOptions.columns.forEach((column) => {
      column.groupIndex = this._groupByColumns.indexOf(column.dataField);
    });

    this.isGroupingApplied = this._groupByColumns.length > 0;

    this.customCellTemplateComponents.forEach((component) => {
      component.instance.isGroupingApplied = this.isGroupingApplied;
    });

    this.dxGrid?.instance.option(this.gridOptions);
  }

  onContentReady = (event: any) => {
    if (this.gridOptions.summary?.totalsLabelText) {
      this.addSummaryTotalsLabel(event, this.gridOptions.summary.totalsLabelText);
    }
  };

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

  private applySummaryTotalsStyles() {
    this.gridOptions.summary?.totalItems?.forEach((item) => {
      item.cssClass = [item.cssClass, 'overall-total'].join(' ');
    });
  }

  onSelectionChanged(event: { selectedRowKeys: string[]; selectedRowsData: any[] }) {
    if (event?.selectedRowKeys?.length) {
      this.selectedRowEvent.emit(event.selectedRowsData);
    }
  }

  private applyReadOnlyColumnStyles() {
    this.gridOptions.columns.forEach((column: dxDataGridColumn) => {
      column.cssClass = addOrRemoveReadOnlyCSS(
        this.gridOptions.editing?.allowUpdating && column.allowEditing,
        column.cssClass
      );
    });
  }

  onToolbarPreparing(e: { toolbarOptions: dxToolbarOptions }) {
    if (this.gridOptions.toolbarOptions?.visible) {
      e.toolbarOptions.items = [...this.gridOptions.toolbarOptions.items];
    }
  }

  onToolbarItemClicked(e) {
    if (this.gridOptions.toolbarOptions.toolbarItemClicked) {
      this.gridOptions.toolbarOptions.toolbarItemClicked(e);
    }
  }

  onCellClick = (e: { component: dxDataGrid; column: dxDataGridColumn; rowIndex: number }) => {
    const gridInstance = e.component.instance();
    if (
      e.rowIndex !== undefined &&
      e.column.dataField === rowSelectorColumn.dataField &&
      gridInstance.getSelectedRowKeys().length === 1 &&
      gridInstance.getSelectedRowKeys()[0] === gridInstance.getKeyByRowIndex(e.rowIndex)
    ) {
      gridInstance.clearSelection();
      gridInstance.repaintRows([e.rowIndex]);
    }
  };
}
