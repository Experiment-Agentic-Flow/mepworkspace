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
import { MEPColumnOptions } from './options/column-options';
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

  constructor(private componentFactoryResolver: ComponentFactoryResolver) {}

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
    if (this.dxGrid) {
      this.dxGrid.instance.clearGrouping();
      for (let i = 0; i < this._groupByColumns.length; i++) {
        this.dxGrid.instance.columnOption(this._groupByColumns[i], 'groupIndex', i);
      }

      if (this.gridOptions.editing.allowUpdating) {
        this.isGroupingApplied = this._groupByColumns.length > 0;

        //Disable editing after grouping applied
        this.dxGrid.editing.allowUpdating = !this.isGroupingApplied;
        this.customCellTemplateComponents.forEach((component) => {
          component.instance.isGroupingApplied = this.isGroupingApplied;
        });

        //Add readonly styles after grouping applied. 
        this.dxGrid.columns
          .filter((column: dxDataGridColumn) => column.allowEditing)
          .forEach((column: dxDataGridColumn) => {
            this.dxGrid.instance.columnOption(
              column.dataField,
              'cssClass',
              this.addOrRemoveReadOnlyCSS(this.dxGrid.editing.allowUpdating as boolean, column.cssClass)
            );
          });
      }

      this.applyReadOnlyColumnStyles();
    }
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
      column.cssClass = this.addOrRemoveReadOnlyCSS(
        (this.gridOptions.editing?.allowUpdating && column.allowEditing),
        column.cssClass
      );
    });
  }

  private addOrRemoveReadOnlyCSS(canEdit: boolean, className: string) {
    const classNameList = (className || '').split(' ').filter((c) => c !== 'read-only-cell');

    if (!canEdit) {
      classNameList.push('read-only-cell');
    }

    return classNameList.filter((className) => !!className).join(' ');
  }
}
