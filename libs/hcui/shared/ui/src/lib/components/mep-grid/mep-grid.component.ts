import {
  AfterViewInit,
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
import { addOrRemoveReadOnlyCSS, MEPColumnOptions } from './options/column-options';
import { MEPTemplateDirective } from './templates/mep-template.directive';
import { MEPGridOptions } from './options/grid-options';
import * as $ from 'jquery';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';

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

  constructor(private componentFactoryResolver: ComponentFactoryResolver) { }

  ngOnInit() {
    if (!this.gridOptions?.columns) throw new Error('invalid grid configuration. columns options missing');

    this.loadCustomCellTemplates(this.gridOptions.columns);
    this.applySummaryTotalsStyles();
    this.applyReadOnlyColumnStyles();
  }

  ngAfterViewInit() {
    this.dxGrid.instance.on('contentReady', this.onContentReady);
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

  onCellClick(event: { key: string, column: any }) {
    if (this.gridOptions.editSelectHybrid && event?.column?.allowEditing) {
      // Clicked on an editable cell; select its row
      const cancelCellEdit = !this.dxGrid.instance.isRowSelected(event.key);

      this.dxGrid.instance.selectRows([event.key], false);

      if (cancelCellEdit) {  // Cancel cell edit if row was freshly selected
        setTimeout(() => {
          this.dxGrid.instance.closeEditCell();
        });
      }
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
}
