import {
  Component,
  ComponentFactoryResolver,
  ContentChildren,
  Input,
  OnInit,
  QueryList,
  Type,
  ViewChild
} from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { ContentHostDirective } from './templates/content-host.directive';
import { MEPColumnOptions } from './options/column-options';
import { MEPCellTemplateDirective } from './templates/mep-cell-template.directive';
import { MEPGridOptions } from './options/grid-options';

@Component({
  selector: 'mep-grid',
  templateUrl: './mep-grid.component.html',
  styleUrls: ['./mep-grid.component.scss']
})
export class MEPGridComponent implements OnInit {
  @ViewChild('grid') dxGrid: DxDataGridComponent;
  @ViewChild(ContentHostDirective, { static: true }) templateHost: ContentHostDirective;

  @ContentChildren(MEPCellTemplateDirective) customCellTemplateDirectives: QueryList<MEPCellTemplateDirective>;

  @Input() gridOptions: MEPGridOptions;

  @Input() set columnGroupingDataFields(columnGroupingDataFields: string[]) {
    //!!!
    console.log('mep-grid.component > set groupingIds');
    console.dir(columnGroupingDataFields);

    this._columnGroupingDataFields = columnGroupingDataFields;
    this.applyColumnGroupings();
  }
  get groupingIds() {
    return this._columnGroupingDataFields;
  }

  _columnGroupingDataFields: string[] = [];

  constructor(private componentFactoryResolver: ComponentFactoryResolver) { }

  ngOnInit() {
    if (!this.gridOptions?.columns) throw new Error('invalid grid configuration. columns options missing');

    this.loadCustomCellTemplates(this.gridOptions.columns);
  }

  /**
   * Dynamically load any custom templates defined in the specified column options and set 
   * the appropriate cellTemplate name to match that of the custom template.
   **/
  private loadCustomCellTemplates(columns: MEPColumnOptions[]) {
    const customCellTemplates: { templateName: string; component: Type<any> }[] = [];
    columns.forEach(column => {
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
    customCellTemplates.forEach(template => {
      const component = this.componentFactoryResolver.resolveComponentFactory(template.component);
      templateViewContainerRef.createComponent(component);
    });
  }

  applyColumnGroupings() {
    if (this.dxGrid) {
      //!!!
      console.log('mep-grid.component > applyColumnGroupings');
      console.dir(this._columnGroupingDataFields);

      this.dxGrid.instance.clearGrouping();
      for (let i = 0; i < this._columnGroupingDataFields.length; i++) {
        this.dxGrid.instance.columnOption(this._columnGroupingDataFields[i], 'groupIndex', i);
      }
    }
  }
}
