import {
  AfterContentInit,
  AfterViewInit,
  Component,
  ComponentFactoryResolver,
  ContentChildren,
  Input,
  OnInit,
  QueryList,
  Type,
  ViewChild,
} from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeGbEnglish from '@angular/common/locales/en-GB';
import localeSwissFrench from '@angular/common/locales/fr-CH';
import localeSwissGerman from '@angular/common/locales/de-CH';
import { DxDataGridComponent } from 'devextreme-angular';
import { ContentHostDirective } from './templates/content-host.directive';
import { MEPColumnOptions } from './options/column-options';
import { MEPCellTemplateDirective } from './templates/mep-cell-template.directive';
import { MEPGridOptions } from './options/grid-options';
import { formatNumber } from '@angular/common';
import * as _ from 'lodash';

@Component({
  selector: 'mep-grid',
  templateUrl: './mep-grid.component.html',
  styleUrls: ['./mep-grid.component.scss'],
})
export class MEPGridComponent implements OnInit, AfterViewInit, AfterContentInit {
  @ViewChild('grid') dxGrid: DxDataGridComponent;
  @ViewChild(ContentHostDirective, { static: true }) templateHost: ContentHostDirective;

  @ContentChildren(MEPCellTemplateDirective) customCellTemplateDirectives: QueryList<MEPCellTemplateDirective>;

  @Input() gridOptions: MEPGridOptions;

  @Input() set groupByColumns(groupByColumns: string[]) {
    this._groupByColumns = groupByColumns;
    this.applyColumnGroupings();
  }

  _groupByColumns: string[] = [];
  locale = 'en-US';
  private customCellTemplateComponents = [];
  isGroupingApplied = false;

  constructor(private componentFactoryResolver: ComponentFactoryResolver) {

    this.locale = navigator.language;
    switch (this.locale) {
      case 'en-GB': {
        registerLocaleData(localeGbEnglish);
        break;
      }
      case 'fr-CH': {
        registerLocaleData(localeSwissFrench);
        break;
      }
      case 'de-CH': {
        registerLocaleData(localeSwissGerman);
        break;
      }
      default:
        this.locale = 'en-US';
    }
  }
  private cloneGridOptions: MEPGridOptions;

  ngOnInit() {
    if (!this.gridOptions?.columns) throw new Error('invalid grid configuration. columns options missing');

    this.loadCustomCellTemplates(this.gridOptions.columns);
  }

  ngAfterViewInit() {
    this.cloneGridOptions = _.cloneDeep(this.gridOptions);
  }

  /**
   * Dynamically load any custom templates defined in the specified column options and set
   * the appropriate cellTemplate name to match that of the custom template.
   **/
  private loadCustomCellTemplates(columns: MEPColumnOptions[]) {
    const customCellTemplates: { templateName: string; component: Type<any> }[] = [];
    const groupItems = [];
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

      if (column.summaryDecimalPlaces) {
        let formatFunc = null;
        switch (column.summaryDecimalPlaces) {
          case 2: {
            formatFunc = this.format2DecimalPlaces;
            break;
          }
          case 3: {
            formatFunc = this.format3DecimalPlaces;
            break;
          }
        }

        groupItems.push({
          column: column.dataField,
          summaryType: 'sum',
          alignByColumn: true,
          showInColumn: column.dataField,
          showInGroupFooter: false,
          customizeText: formatFunc,
        });
      }
    });

    const templateViewContainerRef = this.templateHost.viewContainerRef;
    customCellTemplates.forEach((template) => {
      const componentFactory = this.componentFactoryResolver.resolveComponentFactory(template.component);
      const component = templateViewContainerRef.createComponent(componentFactory);
      component.instance.extensionMethods = this.gridOptions.extensionMethods;
      this.customCellTemplateComponents.push(component);
    });

    setTimeout(() => {
      this.dxGrid.summary.groupItems = groupItems;
    });
  }

  format2DecimalPlaces = (e) => {
    return formatNumber(parseFloat(e.value), this.locale, '1.2-2');
  };

  format3DecimalPlaces = (e) => {
    return formatNumber(parseFloat(e.value), this.locale, '1.3-3');
  };

  ngAfterContentInit (){

  }

  applyColumnGroupings() {
    if (this.dxGrid) {
      this.dxGrid.instance.clearGrouping();
      for (let i = 0; i < this._groupByColumns.length; i++) {
        this.dxGrid.instance.columnOption(this._groupByColumns[i], 'groupIndex', i);
      }

      if (this.cloneGridOptions.editing.allowUpdating) {
        this.isGroupingApplied = this._groupByColumns.length > 0;
        this.dxGrid.editing.allowUpdating = !this.isGroupingApplied;
        this.customCellTemplateComponents.forEach((component) => {
          component.instance.isGroupingApplied = this.isGroupingApplied;
        });
      }
    }
  }
}
