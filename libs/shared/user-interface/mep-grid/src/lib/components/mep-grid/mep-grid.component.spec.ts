import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPGridComponent } from './mep-grid.component';
import {
  DevextremeTestDoublesModule,
  DxDataGridTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MockComponent, MockDirective } from 'ng-mocks';
import { CommonHeaderCellTemplatesComponent } from './templates/common/common-header-cell-templates.component';
import { CommonCellTemplatesComponent } from './templates/common/common-cell-templates.component';
import { CommonModule } from '@angular/common';
import { ContentHostDirective } from './templates/content-host.directive';
import { MEPGridOptionsDirective } from './configuration/mep-grid-options.directive';
import { By } from '@angular/platform-browser';
import { MEPTemplateDirective } from './templates/mep-template.directive';
import { BaseCellTemplateComponent } from './templates/common/base-cell-template.component';
import {
  createExtensionMethods,
  defaultMEPExtensionMethods,
  MEPExtensionMethods,
} from './extensions/extension-methods';
import { MepToolbarComponent, ToolbarTemplatesComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { rowSelectorColumn, MEPColumnOptions, defaultColumnOptions, createColumnOptions } from './options/column-options';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import DataSource from 'devextreme/data/data_source';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import CustomStore from 'devextreme/data/custom_store';
import { createGridOptions } from './options/grid-options';
import { Column } from './../../models/column-type';
import { CellPreparedEvent } from "devextreme/ui/data_grid";
import { DxElement } from "devextreme/core/element";

@Component({ selector: 'mock-cell-template' })
class MockCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({ selector: 'mock-edit-cell-template' })
class MockEditCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({ selector: 'mock-header-cell-template' })
class MockHeaderCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({ selector: 'mep-mock-group-cell-template' })
class MockGroupCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'wrapper-component',
  template: `
    <mep-grid>
      <div *mepTemplate="let data of 'custom-template'">customized text</div>
    </mep-grid>
  `,
})
class GridWrapperComponent {}

describe('MEPGridComponent', () => {
  let fixture: ComponentFixture<MEPGridComponent>;
  let component: MEPGridComponent;

  const queryDxGrid = () => {
    return fixture.debugElement
      .query(By.directive(DxDataGridTestDoubleComponent))
      .injector.get(DxDataGridTestDoubleComponent);
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule, TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [
        MEPGridComponent,
        GridWrapperComponent,
        ContentHostDirective,
        MockComponent(CommonHeaderCellTemplatesComponent),
        MockComponent(CommonCellTemplatesComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(MEPGridOptionsDirective),
        MockDirective(MEPTemplateDirective),
        MockComponent(ToolbarTemplatesComponent),
        MockComponent(MepInfographicComponent),
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should set the grid datasource', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    fixture.componentInstance.gridOptions = <any>{
      columns: [{}],
      toolbarOptions: { showColumnGrouping: false },
      dataSource: [{ itemDescription: 'item description 1' }, { itemDescription: 'item description 2' }],
      filterRow: {},
    };
    fixture.detectChanges();
    expect(fixture.componentInstance.dxGrid.dataSource).toEqual([
      { itemDescription: 'item description 1' },
      { itemDescription: 'item description 2' },
    ]);
  });

  it('should expose the underlying dxGrid', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    fixture.componentInstance.gridOptions = <any>{
      columns: [{}],
      toolbarOptions: { showColumnGrouping: false },
      filterRow: {},
    };
    fixture.detectChanges();

    expect(fixture.componentInstance.dxGrid).toBeDefined();
  });

  it('should throw an error if the grid config does not contain any column options', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    expect(() => fixture.detectChanges()).toThrow();
  });

  it('should have the spinner enabled initially', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    expect(fixture.componentInstance.isLoadPanelDisabled).toEqual(false);
  });

  describe('Templates', () => {
    describe('common templates', () => {
      it(`should load common cell templates`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement.query(By.directive(CommonCellTemplatesComponent));
        expect(commonCellTemplates).toBeTruthy();
      });

      it(`should load common header cell templates`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement.query(By.directive(CommonCellTemplatesComponent));
        expect(commonCellTemplates).toBeTruthy();
      });

      it(`should configure the common cell header templates with the specified currency symbol`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{
          currencySymbol: '$',
          columns: [{}],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const commonHeaderCellTemplates = fixture.debugElement
          .query(By.directive(CommonHeaderCellTemplatesComponent))
          .injector.get(CommonHeaderCellTemplatesComponent);
        expect(commonHeaderCellTemplates.currencySymbol).toEqual('$');
      });

      it(`should configure the common cell templates with the specified extension methods`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{
          extensionMethods: createExtensionMethods(),
          columns: [{}],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement
          .query(By.directive(CommonCellTemplatesComponent))
          .injector.get(CommonCellTemplatesComponent);
        expect(commonCellTemplates.extensionMethods).toEqual(defaultMEPExtensionMethods);
      });
    });

    describe('custom templates', () => {
      it(`should create the cell template and configure the cellTemplate name`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{ customCellTemplate: { templateName: 'cell-template', component: MockCellTemplateComponent } }],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].cellTemplate).toEqual('cell-template');
      });

      it(`should create the cell template and configure the cellTemplate name for child column`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              columns: [
                { customCellTemplate: { templateName: 'cell-template', component: MockCellTemplateComponent } },
              ],
            },
          ],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect((fixture.componentInstance.gridOptions.columns[0].columns[0] as MEPColumnOptions).cellTemplate).toEqual(
          'cell-template'
        );
      });

      it(`should create the editCellTemplate and configure the editCellTemplate name`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              customEditCellTemplate: { templateName: 'edit-cell-template', component: MockEditCellTemplateComponent },
            },
          ],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockEditCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].editCellTemplate).toEqual('edit-cell-template');
      });

      it(`should create the editCellTemplate and configure the editCellTemplate name for child column`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              columns: [
                {
                  customEditCellTemplate: {
                    templateName: 'edit-cell-template',
                    component: MockEditCellTemplateComponent,
                  },
                },
              ],
            },
          ],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockEditCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(
          (fixture.componentInstance.gridOptions.columns[0].columns[0] as MEPColumnOptions).editCellTemplate
        ).toEqual('edit-cell-template');
      });

      it(`should create the headerCellTemplate and configure the headerCellTemplate name`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              customHeaderCellTemplate: {
                templateName: 'header-cell-template',
                component: MockHeaderCellTemplateComponent,
              },
            },
          ],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockHeaderCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].headerCellTemplate).toEqual('header-cell-template');
      });

      it(`should create the headerCellTemplate and configure the headerCellTemplate name for child column`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              columns: [
                {
                  customHeaderCellTemplate: {
                    templateName: 'header-cell-template',
                    component: MockHeaderCellTemplateComponent,
                  },
                },
              ],
            },
          ],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockHeaderCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(
          (fixture.componentInstance.gridOptions.columns[0].columns[0] as MEPColumnOptions).headerCellTemplate
        ).toEqual('header-cell-template');
      });

      it(`should create the cell template with extension methods`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{ customCellTemplate: { templateName: 'cell-template', component: MockCellTemplateComponent } }],
          extensionMethods: createExtensionMethods(),
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement
          .query(By.directive(MockCellTemplateComponent))
          .injector.get(MockCellTemplateComponent);
        expect(templateElement.extensionMethods).toEqual(defaultMEPExtensionMethods);
      });

      it(`should create the editCellTemplate with extension methods`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              customEditCellTemplate: { templateName: 'edit-cell-template', component: MockEditCellTemplateComponent },
            },
          ],
          extensionMethods: createExtensionMethods(),
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement
          .query(By.directive(MockEditCellTemplateComponent))
          .injector.get(MockEditCellTemplateComponent);
        expect(templateElement.extensionMethods).toEqual(defaultMEPExtensionMethods);
      });

      it(`should create the headerCellTemplate with extension methods`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              customHeaderCellTemplate: {
                templateName: 'header-cell-template',
                component: MockHeaderCellTemplateComponent,
              },
            },
          ],
          toolbarOptions: { showColumnGrouping: false },
          extensionMethods: createExtensionMethods(),
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement
          .query(By.directive(MockHeaderCellTemplateComponent))
          .injector.get(MockHeaderCellTemplateComponent);
        expect(templateElement.extensionMethods).toEqual(defaultMEPExtensionMethods);
      });

      it(`should create the groupCellTemplate and configure the groupCellTemplate name`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              customGroupCellTemplate: {
                templateName: 'groupedHeaderCell',
                component: MockGroupCellTemplateComponent,
              },
            },
          ],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockGroupCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].groupCellTemplate).toEqual('groupedHeaderCell');
      });
    });
  });

  describe('Summary totals', () => {
    it('should add the totals label within the footer', fakeAsync(() => {
      const grid = document.createElement('div');
      const totalFooter = document.createElement('div');
      totalFooter.className = 'dx-datagrid-total-footer';
      const totalLabelContainer = document.createElement('div');
      totalLabelContainer.className = 'dx-datagrid-content';
      totalFooter.append(totalLabelContainer);
      grid.append(totalFooter);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        summary: { totalsLabelText: 'Totals' },
        columns: [],
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.detectChanges();

      fixture.componentInstance.onGridContentReady(contentReadyEventArgs);
      tick(5);

      expect(totalLabelContainer.innerText).toEqual('Totals');
      expect(totalLabelContainer.children.length).toEqual(1);
      expect(totalLabelContainer.children[0].className).toEqual('overall-total-label');
    }));

    it('should not add the totals label within the footer when the event element does not have the proper class set', fakeAsync(() => {
      const grid = document.createElement('div');
      const totalFooter = document.createElement('div');
      totalFooter.className = 'dx-datagrid-total-footer';
      const totalLabelContainer = document.createElement('div');
      totalLabelContainer.className = 'dx-datagrid-new-content';
      totalFooter.append(totalLabelContainer);
      grid.append(totalFooter);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        summary: { totalsLabelText: 'Totals' },
        columns: [],
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.detectChanges();

      fixture.componentInstance.onGridContentReady(contentReadyEventArgs);
      tick(5);

      expect(totalLabelContainer.innerText).toEqual('');
    }));

    it('should not add the totals label within the footer when summary in null', fakeAsync(() => {
      const grid = document.createElement('div');
      const totalFooter = document.createElement('div');
      totalFooter.className = 'dx-datagrid-total-footer';
      const totalLabelContainer = document.createElement('div');
      totalLabelContainer.className = 'dx-datagrid-content';
      totalFooter.append(totalLabelContainer);
      grid.append(totalFooter);
      const contentReadyEventArgs = {
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        summary: null,
        columns: [],
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.detectChanges();

      fixture.componentInstance.onGridContentReady(contentReadyEventArgs);
      tick(5);

      expect(totalLabelContainer.innerText).toEqual('');
    }));

    it('should apply the overall totals styling in addition to any custom styling that has been defined for summary total items', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const options = <any>{
        columns: [],
        summary: {
          totalItems: [{ cssClass: 'custom-class' }],
        },
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.componentInstance.gridOptions = options;
      fixture.detectChanges();

      expect(options.summary.totalItems[0].cssClass).toEqual('custom-class overall-total');
    });
  });

  describe('Selection change', () => {
    it('should emit when onSelectionChanged is called and update isRowSelected', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [{}],
        editing: {},
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };

      spyOn(component.selectedRowEvent, 'emit');

      const row = <any>{
        selectedRowKeys: '12',
        selectedRowsData: [],
      };
      component.isRowSelected = false;

      component.onSelectionChanged(row);

      fixture.detectChanges();
      expect(component.selectedRowEvent.emit).toHaveBeenCalledWith(row.selectedRowsData);
      expect(component.isRowSelected).toBeTrue();
    });

    [
      { event: undefined },
      { event: { selectedRowsData: [] } },
      { event: { selectedRowKeys: [], selectedRowsData: [] } },
    ].forEach((testCase) => {
      it('should not emit when onSelectionChanged is called and event has no selected row data and update isRowSelected', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const component = fixture.componentInstance;
        component.gridOptions = <any>{
          columns: [{}],
          editing: {},
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };

        spyOn(component.selectedRowEvent, 'emit');
        component.isRowSelected = true;

        component.onSelectionChanged(<any>testCase.event);

        fixture.detectChanges();
        expect(component.selectedRowEvent.emit).not.toHaveBeenCalled();
        expect(component.isRowSelected).toBeFalse();
      });
    });
  });

  describe('should deal with column header tooltips via onCellPrepared', () => {
    it('should addEventListener when expected', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [] as MEPColumnOptions[],
        editing: {},
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };

      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const column2 = createColumnOptions({ caption: 'caption2', dataField: 'quantity' });

      component.gridOptions.columns.push(column1);
      component.gridOptions.columns.push(column2);

      fixture.detectChanges();
      
      const cellElement = document.createElement('div');

      const cellPreparedEventWrongType = { rowType: '', columnIndex: 0, cellElement: <any>cellElement } as CellPreparedEvent;
      const cellPreparedEventBadColumn = { rowType: 'header', columnIndex: 3, cellElement: <any>cellElement } as CellPreparedEvent;
      const cellPreparedEvent = { rowType: 'header', columnIndex: 1, cellElement: <any>cellElement } as CellPreparedEvent;
      
      spyOn(cellElement, 'addEventListener');

      component.onCellPrepared(cellPreparedEventWrongType);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEventBadColumn);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEvent);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.gridOptions.showColumnHeaderTooltips = true;
      component.onCellPrepared(cellPreparedEvent);
      expect(cellElement.addEventListener).toHaveBeenCalled();
    });

    it('should mouseOverCellHandler', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const cellElement = document.createElement('div');

      spyOn(component, 'setElementTooltipFromColumn');
      component.mouseOverCellHandler(cellElement, column1);
      expect(component.setElementTooltipFromColumn).toHaveBeenCalled();
    });       

    it('should setElementTooltipFromColumn', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const column2 = createColumnOptions({ caption: 'caption2', dataField: 'quantity', columnHeaderTooltip: 'tooltip2' });
      const cellElement = document.createElement('div');
      let tooltip = '';

      component.setElementTooltipFromColumn(cellElement, undefined);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBeFalsy();
      
      component.setElementTooltipFromColumn(cellElement, column1);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBe('caption1');

      component.setElementTooltipFromColumn(cellElement, column2);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBe('tooltip2');
    }); 
  });

  describe('should deal with column header tooltips via onCellPrepared', () => {
    it('should addEventListener when expected', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [] as MEPColumnOptions[],
        editing: {},
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };

      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const column2 = createColumnOptions({ caption: 'caption2', dataField: 'quantity' });

      component.gridOptions.columns.push(column1);
      component.gridOptions.columns.push(column2);

      fixture.detectChanges();
      
      const cellElement = document.createElement('div');

      const cellPreparedEventWrongType = { rowType: '', columnIndex: 0, cellElement: <any>cellElement } as CellPreparedEvent;
      const cellPreparedEventBadColumn = { rowType: 'header', columnIndex: 3, cellElement: <any>cellElement } as CellPreparedEvent;
      const cellPreparedEvent = { rowType: 'header', columnIndex: 1, cellElement: <any>cellElement } as CellPreparedEvent;
      
      spyOn(cellElement, 'addEventListener');

      component.onCellPrepared(cellPreparedEventWrongType);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEventBadColumn);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.onCellPrepared(cellPreparedEvent);
      expect(cellElement.addEventListener).not.toHaveBeenCalled();

      component.gridOptions.showColumnHeaderTooltips = true;
      component.onCellPrepared(cellPreparedEvent);
      expect(cellElement.addEventListener).toHaveBeenCalled();
    });

    it('should mouseOverCellHandler', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const cellElement = document.createElement('div');

      spyOn(component, 'setElementTooltipFromColumn');
      component.mouseOverCellHandler(cellElement, column1);
      expect(component.setElementTooltipFromColumn).toHaveBeenCalled();
    });       

    it('should setElementTooltipFromColumn', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      const column1 = createColumnOptions({ caption: 'caption1', dataField: 'description' });
      const column2 = createColumnOptions({ caption: 'caption2', dataField: 'quantity', columnHeaderTooltip: 'tooltip2' });
      const cellElement = document.createElement('div');
      let tooltip = '';

      component.setElementTooltipFromColumn(cellElement, undefined);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBeFalsy();
      
      component.setElementTooltipFromColumn(cellElement, column1);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBe('caption1');

      component.setElementTooltipFromColumn(cellElement, column2);
      tooltip = cellElement.getAttribute('title');
      expect(tooltip).toBe('tooltip2');
    }); 
  });

  describe('Summary read only cell', () => {
    it('should apply read only class for disable column editing', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        editing: {
          allowUpdating: true,
        },
        columns: [
          {
            allowEditing: false,
          },
        ],
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('read-only-cell');
    });

    it('should apply read only class for all column when grid allow updating false', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        editing: {
          allowUpdating: false,
        },
        columns: [
          {
            allowEditing: false,
            cssClass: 'custom-class',
          },
          {
            allowEditing: true,
          },
        ],
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('custom-class read-only-cell');
      expect(columns[1].cssClass).toEqual('read-only-cell');
    });
  });

  describe('Toolbar', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.dxGrid = <any>{
        instance: {
          on: jasmine.createSpy('on'),
          option: jasmine.createSpy('option'),
          repaint: jasmine.createSpy('repaint'),
          getVisibleColumns: jasmine.createSpy('getVisibleColumns').and.returnValue([{ name: 'itemId' }]),
          element: jasmine.createSpy('element').and.returnValue({
            querySelector: jasmine.createSpy('querySelector'),
          }),
        },
      };
    });
    describe('prepareToolbar', () => {
      it('should put the searchPanel to the left side of the toolbar if is visible', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              dataField: 'itemId',
            },
          ],
          toolbarOptions: {
            items: [{ template: '123456', location: 'after' }],
            visible: true,
          },
          searchPanel: { visible: true },
          filterRow: {},
        };
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        expect(toolbarArgs.items).toEqual([
          { name: 'searchPanel', location: 'before', locateInMenu: 'never', sortIndex: 40 },
          { template: '123456', location: 'after' },
        ]);
      });

      it('should set the grids toolbar to the mep toolbar if toolbar is visible', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              dataField: 'itemId',
            },
          ],
          toolbarOptions: {
            items: [{ template: '123456', location: 'after' }],
            visible: true,
          },
          filterRow: {},
        };
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        expect(toolbarArgs.items).toEqual([{ template: '123456', location: 'after' }]);
      });

      it('should not set the grid toolbar if visible is false', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              name: 'itemId',
            },
          ],
          toolbarOptions: {
            items: [{ template: '123456' }],
            visible: false,
          },
          filterRow: {},
        };
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.repaint).not.toHaveBeenCalled();
      });

      it('should not set the grid toolbar if toolbarOptions is null', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              name: 'itemId',
            },
          ],
          toolbarOptions: null,
          filterRow: {},
        };
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.repaint).not.toHaveBeenCalled();
      });

      it('should not set the grid toolbar if tool bar options not provided', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              dataField: 'itemId',
            },
          ],
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.repaint).not.toHaveBeenCalled();
      });

      it('should set the grid toolbar if column picker it is defined', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              name: 'itemId',
            },
          ],
          toolbarOptions: {
            items: [{ template: '123456', id: 'columnPicker' }],
            visible: true,
            showColumnPicker: true,
          },
          filterRow: {},
        };
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        expect(toolbarArgs.items).toEqual([{ id: 'columnPicker', template: '123456' }]);
      });

      it('should set the grid toolbar if columnGrouping its defined', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [
            {
              name: 'itemId',
            },
          ],
          toolbarOptions: {
            items: [{ template: '123456', id: 'columnGrouping' }],
            visible: true,
          },
          filterRow: {},
        };
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        expect(toolbarArgs.items).toEqual([{ id: 'columnGrouping', template: '123456' }]);
      });

      it('should add custom class and id to the toolbar element', () => {
        component.gridOptions = <any>{
          toolbarOptions: {
            items: [{ template: '123456', id: 'columnGrouping' }],
            visible: true,
            elementAttr: {
              class: 'custom-toolbar-class',
              id: 'custom-toolbar-id',
            },
          },
        };
        const toolbarElementMock: HTMLElement = document.createElement('div');
        component.dxGrid.instance.element().querySelector = jasmine.createSpy().and.returnValue(toolbarElementMock);
        component.ngAfterViewInit();

        expect(toolbarElementMock.classList.contains('custom-toolbar-class')).toBe(true);
        expect(toolbarElementMock.id).toBe('custom-toolbar-id');
      });

      it('should not add custom class and id if toolbar element does not exist', () => {
        component.gridOptions = <any>{
          toolbarOptions: {
            items: [{ template: '123456', id: 'columnGrouping' }],
            visible: true,
            elementAttr: {
              class: 'custom-toolbar-class',
              id: 'custom-toolbar-id',
            },
          },
        };
        component.dxGrid.instance.element().querySelector = jasmine.createSpy().and.returnValue(null);
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.element().querySelector).toHaveBeenCalled();
      });

      it('should not add custom class and id if elementAttr is not provided', () => {
        component.gridOptions = <any>{
          toolbarOptions: {
            items: [{ template: '123456', id: 'columnGrouping' }],
            visible: true,
          },
        };
        component.dxGrid.instance.element().querySelector = jasmine.createSpy().and.returnValue('div');
        component.ngAfterViewInit();

        expect(component.dxGrid.instance.element().querySelector).toHaveBeenCalled();
      });
    });

    describe('onToolbarItemClicked', () => {
      it('should call the toolbarItemClicked method on the toolbarOptions', () => {
        component.gridOptions = <any>{
          editing: {
            allowUpdating: false,
          },
          columns: [{ itemId: 'dataField' }],
          toolbarOptions: {
            items: [{ template: '123456' }],
            visible: true,
            toolbarItemClicked() {},
          },
          filterRow: {},
        };

        spyOn(component.gridOptions.toolbarOptions, 'toolbarItemClicked');
        fixture.detectChanges();
        component.onToolbarItemClicked('');

        expect(component.gridOptions.toolbarOptions.toolbarItemClicked).toHaveBeenCalled();
      });
    });
  });

  describe('Row Selector', () => {
    it('should show the row selector column when grid have single selection and showRowSelector enabled', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.columns[0].dataField).toEqual(rowSelectorColumn.dataField);
    });

    it('should deselect the currently selected row when clicked', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const gridOptions = <any>{
        columns: [
          {
            name: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      component.gridOptions = gridOptions;
      fixture.detectChanges();

      const gridInstance = {
        getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue(['id-1']),
        clearSelection: jasmine.createSpy('clearSelection'),
        repaintRows: jasmine.createSpy('repaintRows'),
        getKeyByRowIndex: jasmine.createSpy('getKeyByRowIndex').withArgs(1).and.returnValue('id-1'),
      };
      const args = <any>{
        rowIndex: 1,
        column: { name: 'rowSelector' },
        component: {
          instance() {
            return gridInstance;
          },
        },
      };
      component.onCellClick(args);
      expect(args.component.instance().clearSelection).toHaveBeenCalled();
      expect(args.component.instance().repaintRows).toHaveBeenCalledWith([1]);
    });

    [{ rowIndex: undefined }, { rowIndex: 1 }].forEach((testCase) => {
      it('should not change the currently selected row when user clicks off the grid', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const component = fixture.componentInstance;
        const gridOptions = <any>{
          columns: [
            {
              dataField: 'itemId',
            },
          ],
          selection: {
            showRowSelector: true,
            mode: 'single',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        component.gridOptions = gridOptions;
        fixture.detectChanges();

        const gridInstance = {
          getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue(['id-1']),
          clearSelection: jasmine.createSpy('clearSelection'),
          repaintRows: jasmine.createSpy('repaintRows'),
          getKeyByRowIndex: jasmine.createSpy('getKeyByRowIndex').withArgs(1).and.returnValue('id-1'),
        };
        const args = <any>{
          rowIndex: testCase.rowIndex,
          column: null,
          component: {
            instance() {
              return gridInstance;
            },
          },
        };
        component.onCellClick(args);
        expect(args.component.instance().clearSelection).not.toHaveBeenCalled();
        expect(args.component.instance().repaintRows).not.toHaveBeenCalled();
      });
    });

    it('should not clear selection when rowselector cell click of row which is not already selected row', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const gridOptions = <any>{
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      component.gridOptions = gridOptions;
      fixture.detectChanges();

      const gridInstance = {
        getSelectedRowKeys: jasmine.createSpy('getSelectedRowKeys').and.returnValue(['id-1']),
        clearSelection: jasmine.createSpy('clearSelection'),
        repaintRows: jasmine.createSpy('repaintRows'),
        getKeyByRowIndex: jasmine.createSpy('getKeyByRowIndex').withArgs(1).and.returnValue('id-2'),
      };
      const args = <any>{
        rowIndex: 1,
        column: { dataField: 'rowSelector' },
        component: {
          instance() {
            return gridInstance;
          },
        },
      };
      component.onCellClick(args);
      expect(args.component.instance().clearSelection).not.toHaveBeenCalled();
      expect(args.component.instance().repaintRows).not.toHaveBeenCalled();
    });

    it('should NOT deselect the currently selected row when another column is clicked', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      const gridOptions = <any>{
        columns: [
          {
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      component.gridOptions = gridOptions;
      fixture.detectChanges();

      const gridInstance = {
        clearSelection: jasmine.createSpy('clearSelection'),
        repaintRows: jasmine.createSpy('repaintRows'),
      };
      const args = <any>{
        rowIndex: 1,
        column: { dataField: 'other column' },
        component: {
          instance() {
            return gridInstance;
          },
        },
      };
      component.onCellClick(args);
      expect(args.component.instance().clearSelection).not.toHaveBeenCalled();
      expect(args.component.instance().repaintRows).not.toHaveBeenCalled();
    });
  });

  describe('noDataInfoGraphic', () => {
    it('should NOT show when there is no configuration', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [{}],
        dataSource: [],
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.detectChanges();

      const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(noDataPlaceholder).toBeNull();
    });

    it('should ignore non-datasource change events', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [{}],
        dataSource: [{ itemDescription: 'item description 1' }],
        noDataInfoGraphic: {
          imageSrc: 'noData.svg',
          message: 'no data',
          title: 'no data title',
          showOnlyOnInitialLoad: false,
        },
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };

      spyOn(fixture.componentInstance, 'getFilterValues');

      fixture.detectChanges();

      fixture.componentInstance.gridOptions.dataSource = [];
      fixture.componentInstance.dxGrid.onOptionChanged.emit(<any>{
        fullName: 'Other than datasource change',
        value: fixture.componentInstance.gridOptions.dataSource,
      });

      fixture.detectChanges();
      const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

      expect(noDataPlaceholder).toBeNull();
    });

    describe('Initial load', () => {
      it('should show when the datsource has NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: [],
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
        expect(noDataPlaceholder.message).toEqual('no data');
        expect(noDataPlaceholder.imageSrc).toEqual('noData.svg');
        expect(noDataPlaceholder.title).toEqual('no data title');
      });

      it('should NOT show when the datsource has data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: [{ itemDescription: 'item description 1' }],
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the datasource finishes loading and has NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource([]);
        let dataSourceDataChangedCallBack;
        dataSource.on = jasmine.createSpy('on').and.callFake((eventName, eventCallBack) => {
          dataSourceDataChangedCallBack = eventCallBack;
        });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jasmine.createSpy('totalCount').and.returnValue(0),
        } as any;

        dataSourceDataChangedCallBack();
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the datasource finishes loading and has data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource([]);
        let dataSourceDataChangedCallBack;
        dataSource.on = jasmine.createSpy('on').and.callFake((eventName, eventCallBack) => {
          dataSourceDataChangedCallBack = eventCallBack;
        });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jasmine.createSpy('totalCount').and.returnValue(1),
        } as any;

        dataSourceDataChangedCallBack();
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the custom store finishes loading and has NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new CustomStore(<any>{}) as any;
        let dataSourceDataChangedCallBack;
        dataSource.on = jasmine.createSpy('on').and.callFake((loaded, eventCallBack) => {
          dataSourceDataChangedCallBack = eventCallBack;
        });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jasmine.createSpy('totalCount').and.returnValue(0),
        } as any;

        dataSourceDataChangedCallBack();
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the custom store finishes loading and has data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new CustomStore();
        let dataSourceDataChangedCallBack;
        dataSource.on = jasmine.createSpy('on').and.callFake((loaded, eventCallBack) => {
          dataSourceDataChangedCallBack = eventCallBack;
        });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jasmine.createSpy('totalCount').and.returnValue(1),
        } as any;

        dataSourceDataChangedCallBack();
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });
    });

    describe('Reload', () => {
      it('should show when the datasource is replaced with an empty datasource', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: [{ itemDescription: 'item description 1' }],
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };

        spyOn(fixture.componentInstance, 'getFilterValues');

        fixture.detectChanges();

        fixture.componentInstance.gridOptions.dataSource = [];
        fixture.componentInstance.dxGrid.onOptionChanged.emit(<any>{
          fullName: 'dataSource',
          value: fixture.componentInstance.gridOptions.dataSource,
        });

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the datasource is replaced with an empty datsource and has been configured to show on inital load ONLY', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: [{ itemDescription: 'item description 1' }],
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
            showOnlyOnInitialLoad: true,
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        
        spyOn(fixture.componentInstance, 'getFilterValues');

        fixture.detectChanges();
        fixture.componentInstance.gridOptions.dataSource = [];
        fixture.componentInstance.dxGrid.onOptionChanged.emit(<any>{
          fullName: 'dataSource',
          value: fixture.componentInstance.gridOptions.dataSource,
        });

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the datasource finishes re-loading with NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource([]);
        let dataSourceDataChangedCallBack;
        dataSource.on = jasmine.createSpy('on').and.callFake((eventName, eventCallBack) => {
          dataSourceDataChangedCallBack = eventCallBack;
        });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jasmine
            .createSpy('totalCount')
            .and.returnValue(1) // first call has data
            .and.returnValue(0), // second call does not have data
        } as any;

        dataSourceDataChangedCallBack(); // initial load
        dataSourceDataChangedCallBack(); // re-load

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement
          .query(By.directive(MepInfographicComponent))
          .injector.get(MepInfographicComponent);

        expect(noDataPlaceholder).toBeDefined();
      });

      it('should NOT show when the datasource finishes re-loading with NO data and has been configured to show on inital load ONLY', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource([]);
        let dataSourceDataChangedCallBack;
        dataSource.on = jasmine.createSpy('on').and.callFake((eventName, eventCallBack) => {
          dataSourceDataChangedCallBack = eventCallBack;
        });
        fixture.componentInstance.gridOptions = <any>{
          columns: [{}],
          dataSource: dataSource,
          noDataInfoGraphic: {
            imageSrc: 'noData.svg',
            message: 'no data',
            title: 'no data title',
            showOnlyOnInitialLoad: true,
          },
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jasmine
            .createSpy('totalCount')
            .and.returnValue(1) // first call has data
            .and.returnValue(0), // second call does not have data
        } as any;

        dataSourceDataChangedCallBack(); // initial load
        dataSourceDataChangedCallBack(); // re-load

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });
    });
  });

  describe('Column picker', () => {
    const columnPickerActionId = 'columnPicker';
    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = createGridOptions({
        columns: [{}],
        dataSource: [],
      });
      component.dxGrid = <any>{
        instance: {
          on: jasmine.createSpy('on'),
          option: jasmine.createSpy('option'),
          repaint: jasmine.createSpy('repaint'),
          getVisibleColumns: jasmine.createSpy('getVisibleColumns').and.returnValue([{ name: 'itemId' }]),
          element: jasmine.createSpy('element').and.returnValue({
            querySelector: jasmine.createSpy('querySelector'),
          }),
        },
      };
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.showColumnPicker = true;
    });
    describe('Toolbar button', () => {
      it('should NOT show when the picker is disabled', () => {
        component.gridOptions.toolbarOptions.showColumnPicker = false;
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];

        expect(toolbarArgs.items).not.toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ id: columnPickerActionId })])
        );
      });

      it('should be positioned in the left side of the toolbar', () => {
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(jasmine.objectContaining({ id: columnPickerActionId, location: 'before' }));
      });

      it('should display the column picker image', () => {
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(
          jasmine.objectContaining({
            id: columnPickerActionId,
            template: 'customAction',
            imageSrc: 'assets/shared/images/column-picker.svg',
          })
        );
      });

      it('should open the toolbar popup containing the column picker when clicked', () => {
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(
          jasmine.objectContaining({
            id: columnPickerActionId,
            showPopupOnClick: true,
            popupTemplateRef: component.columnPickerTemplate,
          })
        );
      });

      it('should display a translated tooltip', () => {
        const transloco = TestBed.inject(TranslocoService);

        transloco.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('mepGrid.toolbar.showHideColumns')
          .and.returnValue('translated-tooltip');

        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];

        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(
          jasmine.objectContaining({
            id: 'columnPicker',
            tooltipText: 'translated-tooltip',
          })
        );
      });
    });

    describe('Sizing', () => {
      it('should set the maximum height of the picker based on the initial size of the grid that takes into account a static toolbar offset of 45px', () => {
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.onContentReady.emit({ element: { offsetHeight: 100 } });

        expect(component.columnPickerMaxHeight).toEqual('55px');
      });

      it('should set the maximum height of the picker based on the current size of the grid when clicking on the column picker button, that takes into account a static toolbar offset of 45px', () => {
        const dxGridElementRefSpy = jasmine.createSpyObj('dxGridElementRef', ['nativeElement']);
        dxGridElementRefSpy.nativeElement = {
          offsetHeight: 200,
        };
        component.dxGridElementRef = dxGridElementRefSpy;
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerMaxHeight).toEqual('155px');
      });

      it('should set the maximum height of the picker based on the re-sized grid that takes into account a static toolbar offset of 45px', () => {
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.onContentReady.emit({ element: { offsetHeight: 100 } });
        fixture.componentInstance.dxGridElementRef.nativeElement = <any>{ offsetHeight: 200 };

        window.dispatchEvent(new Event('resize'));

        expect(component.columnPickerMaxHeight).toEqual('155px');
      });
    });

    describe('Configuration', () => {
      it('should exclude columns that are configured NOT to be shown in the column chooser', () => {
        component.gridOptions.columns = [
          {
            dataField: 'columnA',
            showInColumnChooser: true,
          },
          {
            dataField: 'columnB',
            showInColumnChooser: false,
          },
        ];
        const dxGridElementRefSpy = jasmine.createSpyObj('dxGridElementRef', ['nativeElement']);
        dxGridElementRefSpy.nativeElement = {
          offsetHeight: 200,
        };
        component.dxGridElementRef = dxGridElementRefSpy;
        component.dxGrid.instance.getVisibleColumns = () => [];
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems).not.toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ key: 'columnB' })])
        );
      });

      it('should exclude columns that are configured NOT to be visible', () => {
        component.gridOptions.columns = [
          {
            name: 'columnA',
            visible: true,
          },
          {
            name: 'columnB',
            visible: false,
          },
        ];
        const dxGridElementRefSpy = jasmine.createSpyObj('dxGridElementRef', ['nativeElement']);
        dxGridElementRefSpy.nativeElement = {
          offsetHeight: 200,
        };
        component.dxGridElementRef = dxGridElementRefSpy;
        component.dxGrid.instance.getVisibleColumns = () => [{ name: 'columnA' }];
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems).not.toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ key: 'columnB' })])
        );
      });

      it('should show columns that have been hidden as de-selected', () => {
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: '',
            name: 'columnB',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: '',
            name: 'columnC',
            showInColumnChooser: true,
            visible: true,
          },
        ];
        const dxGridElementRefSpy = jasmine.createSpyObj('dxGridElementRef', ['nativeElement']);
        dxGridElementRefSpy.nativeElement = {
          offsetHeight: 200,
        };
        component.dxGridElementRef = dxGridElementRefSpy;
        component.dxGrid.instance.getVisibleColumns = () => [{ name: 'columnA' }, { name: 'columnB' }];
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems.filter((c) => !c.isSelected)).toEqual([
          jasmine.objectContaining({ key: 'columnC' }),
        ]);
      });

      it('should show also band columns that have been hidden as de-selected', () => {
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: '',
            name: 'columnBand',
            showInColumnChooser: true,
            visible: true,
            columns: [
              {
                caption: '',
                name: 'columnC',
                showInColumnChooser: true,
                visible: true,
              },
              {
                caption: '',
                name: 'columnD',
                showInColumnChooser: true,
                visible: true,
              },
            ],
          },
        ];
        const dxGridElementRefSpy = jasmine.createSpyObj('dxGridElementRef', ['nativeElement']);
        dxGridElementRefSpy.nativeElement = {
          offsetHeight: 200,
        };
        component.dxGridElementRef = dxGridElementRefSpy;
        component.dxGrid.instance.getVisibleColumns = ((key: any) => {
          if (key === null) {
            return [{ name: 'columnA' }];
          } else if (key === 0) {
            return [{ name: 'columnA' }, { name: 'columnB', isBand: true }];
          }
          return [];
        }) as any;
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems.filter((c) => c.key === 'columnBand')).toEqual([
          { key: 'columnBand', text: '', isSelected: false },
        ]);
      });

      it('should show columns that are currently visible as selected', () => {
        component.gridOptions.columns = [
          {
            caption: '',
            name: 'columnA',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: '',
            name: 'columnB',
            showInColumnChooser: true,
            visible: true,
          },
        ];
        const dxGridElementRefSpy = jasmine.createSpyObj('dxGridElementRef', ['nativeElement']);
        dxGridElementRefSpy.nativeElement = {
          offsetHeight: 200,
        };
        component.dxGridElementRef = dxGridElementRefSpy;
        component.dxGrid.instance.getVisibleColumns = () => [{ name: 'columnA' }];
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems.filter((c) => c.isSelected)).toEqual([
          jasmine.objectContaining({ key: 'columnA' }),
        ]);
      });

      it('should provide the columns alphabetically sorted', () => {
        component.gridOptions.columns = [
          {
            caption: 'columnC',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: 'columnA',
            showInColumnChooser: true,
            visible: true,
          },
          {
            caption: 'columnB',
            showInColumnChooser: true,
            visible: true,
          },
        ];
        const dxGridElementRefSpy = jasmine.createSpyObj('dxGridElementRef', ['nativeElement']);
        dxGridElementRefSpy.nativeElement = {
          offsetHeight: 200,
        };
        component.dxGridElementRef = dxGridElementRefSpy;
        component.dxGrid.instance.getVisibleColumns = () => [];
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        expect(component.columnPickerItems.map((c) => c.text)).toEqual(['columnA', 'columnB', 'columnC']);
      });
    });

    describe('Columns selected', () => {
      it('should show columns that have been selected', () => {
        fixture.detectChanges();
        component.dxGrid.instance.beginUpdate = jasmine.createSpy('beginUpdate');
        component.dxGrid.instance.endUpdate = jasmine.createSpy('endUpdate');
        component.dxGrid.instance.columnOption = jasmine.createSpy('columnOption');

        // Act
        component.onColumnPickerSelectionChanged({
          selection: [
            { key: 'columnA', isSelected: true },
            { key: 'columnB', isSelected: true },
          ] as any,
        });

        // Assert
        expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[0]).toEqual('columnA');
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[2]).toEqual(true);
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[0]).toEqual('columnB');
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[2]).toEqual(true);
        expect(component.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
      });
    });

    describe('Columns deselected', () => {
      it('should hide columns that have been de-selected', () => {
        fixture.detectChanges();
        component.dxGrid.instance.beginUpdate = jasmine.createSpy('beginUpdate');
        component.dxGrid.instance.endUpdate = jasmine.createSpy('endUpdate');
        component.dxGrid.instance.columnOption = jasmine.createSpy('columnOption');

        // Act
        component.onColumnPickerSelectionChanged({
          selection: [
            { key: 'columnA', isSelected: false },
            { key: 'columnB', isSelected: false },
          ] as any,
        });

        // Assert
        expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[0]).toEqual('columnA');
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[2]).toEqual(false);
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[0]).toEqual('columnB');
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[1]).toEqual('visible');
        expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[2]).toEqual(false);
        expect(component.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Grouping Selection Picker', () => {
    const columnGroupingActionId = 'columnGrouping';

    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = createGridOptions({
        columns: [
          {
            dataField: 'itemType',
            name: 'itemType',
            caption: 'Item Type',
            allowGrouping: true,
            customCellTemplate: {
              templateName: 'cell-template',
              component: MockCellTemplateComponent,
            },
          },
          {
            dataField: 'supplier',
            name: 'supplier',
            caption: 'Supplier',
            allowGrouping: true,
          },
          ,
          {
            dataField: 'area',
            name: 'area',
            caption: 'Area',
            allowGrouping: true,
          },
          {
            dataField: 'manufacturer',
            name: 'manufacturer',
            caption: 'Manufacturer',
            allowGrouping: false,
          },
        ],
        dataSource: [],
      });
      component.dxGrid = <any>{
        instance: {
          on: jasmine.createSpy('on'),
          option: jasmine.createSpy('option'),
          repaint: jasmine.createSpy('repaint'),
          getVisibleColumns: jasmine
            .createSpy('getVisibleColumns')
            .and.returnValue([{ name: 'itemType' }, { name: 'supplier' }, { name: 'area' }, { name: 'manufacturer' }]),
          element: jasmine.createSpy('element').and.returnValue({
            querySelector: jasmine.createSpy('querySelector'),
          }),
        },
      };
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.showColumnGrouping = true;
    });

    describe('Toolbar button', () => {
      it('should NOT show when the grouping selection is disabled', () => {
        component.gridOptions.toolbarOptions.showColumnGrouping = false;
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];

        expect(toolbarArgs.items).not.toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ id: columnGroupingActionId })])
        );
      });

      it('should display a translated tooltip', () => {
        const transloco = TestBed.inject(TranslocoService);

        transloco.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('mepGrid.grouping.groupings')
          .and.returnValue('translated-tooltip');

        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnPickerItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnPickerItem).toEqual(
          jasmine.objectContaining({
            id: 'columnGrouping',
            tooltipText: 'translated-tooltip',
          })
        );
      });

      it('should be positioned in the left side of the toolbar', () => {
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnGroupingItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(
          jasmine.objectContaining({ id: columnGroupingActionId, location: 'before' })
        );
      });

      it('should display the grouping selection image', () => {
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnGroupingItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(
          jasmine.objectContaining({
            id: columnGroupingActionId,
            template: 'customAction',
            imageSrc: 'assets/shared/images/grouping.svg',
          })
        );
      });

      it('should open the toolbar popup containing the column picker when clicked', () => {
        component.ngAfterViewInit();

        const toolbarArgs = (component.dxGrid.instance.option as any as jasmine.Spy).calls.argsFor(0)[1];
        const columnGroupingItem = toolbarArgs.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(
          jasmine.objectContaining({
            id: columnGroupingActionId,
            showPopupOnClick: true,
            popupTemplateRef: component.columnGroupingTemplate,
          })
        );
      });

      describe('Grouping selection change', () => {
        it('should emit event while grouping selection change', () => {
          fixture.detectChanges();
          component.groupByColumns = ['itemType', 'supplier'];
          spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

          component.onGroupingChanged();

          expect(component.gridOptions.grouping.onGroupingSelectionChanged).toHaveBeenCalledWith([
            'itemType',
            'supplier',
          ]);
        });

        it('should apply column grouping while grouping selection change', () => {
          fixture.detectChanges();
          component.groupByColumns = ['itemType', 'supplier'];
          component.gridOptions.grouping = {};
          component.dxGrid = <any>{
            instance: {
              columnOption: jasmine.createSpy('columnOption'),
              beginUpdate: jasmine.createSpy('beginUpdate'),
              endUpdate: jasmine.createSpy('endUpdate'),
            },
          };

          component.onGroupingChanged();

          expect(component.dxGrid.instance.beginUpdate).toHaveBeenCalledTimes(1);
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[0]).toEqual('itemType');
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[1]).toEqual('groupIndex');
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(0)[2]).toEqual(0);
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[0]).toEqual('supplier');
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[1]).toEqual('groupIndex');
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(1)[2]).toEqual(1);
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(2)[0]).toEqual('area');
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(2)[1]).toEqual('groupIndex');
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(2)[2]).toEqual(undefined);
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(3)[0]).toEqual(undefined);
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(3)[1]).toEqual(undefined);
          expect((component.dxGrid.instance.columnOption as jasmine.Spy).calls.argsFor(3)[2]).toEqual(undefined);

          expect(component.dxGrid.instance.endUpdate).toHaveBeenCalledTimes(1);
        });

        it('should apply column grouping while grouping selection change', () => {
          fixture.detectChanges();
          component.groupByColumns = ['itemType', 'supplier'];
          component.gridOptions.grouping = {};
          component.dxGrid = <any>{
            instance: {
              columnOption: jasmine.createSpy('columnOption'),
              beginUpdate: jasmine.createSpy('beginUpdate'),
              endUpdate: jasmine.createSpy('endUpdate'),
            },
          };

          component.onGroupingChanged();
          fixture.detectChanges();

          const templateElement = fixture.debugElement
            .query(By.directive(MockCellTemplateComponent))
            .injector.get(MockCellTemplateComponent);
          expect(templateElement.isGroupingApplied).toEqual(true);
        });
      });
    });
  });

  describe('Load Grouping Selection From State Storage', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [
          {
            dataField: 'itemType',
            caption: 'Item Type',
            allowGrouping: true,
            customCellTemplate: {
              templateName: 'cell-template',
              component: MockCellTemplateComponent,
            },
          },
        ],
        grouping: { onGroupingSelectionChanged() {} },
        toolbarOptions: { showColumnGrouping: false },
        filterRow: {},
      };
      fixture.detectChanges();
    });

    it('should emit an grouping selection change event', () => {
      component.allGroups = [
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ];
      component.dxGrid = <any>{
        instance: {
          on: jasmine.createSpy('on'),
          getVisibleColumns: () => {
            return [
              {
                name: 'itemType',
                groupIndex: 1,
              },
              {
                name: 'supplier',
                groupIndex: 0,
              },
              {
                name: 'itemDescription',
              },
            ];
          },
        },
      };
      spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

      component.gridOptions.toolbarOptions.showColumnGrouping = true;
      component.ngAfterViewInit();

      expect(component.gridOptions.grouping.onGroupingSelectionChanged).toHaveBeenCalledWith(['supplier', 'itemType']);
    });

    it('should set grouping applied on custom components', () => {
      component.allGroups = [
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ];
      component.dxGrid = <any>{
        instance: {
          on: jasmine.createSpy('on'),
          getVisibleColumns: () => {
            return [
              {
                name: 'itemType',
                groupIndex: 1,
              },
              {
                name: 'supplier',
                groupIndex: 0,
              },
              {
                name: 'itemDescription',
              },
            ];
          },
        },
      };
      spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

      component.gridOptions.toolbarOptions.showColumnGrouping = true;
      component.ngAfterViewInit();

      const customComponent = fixture.debugElement
        .query(By.directive(MockCellTemplateComponent))
        .injector.get(MockCellTemplateComponent);
      expect(component.isGroupingApplied).toBeTruthy();
      expect(customComponent.isGroupingApplied).toBeTruthy();
    });

    it('should show selected groupings in selection popup if column have allow grouping enabled', () => {
      component.gridOptions.columns = [
        {
          name: 'itemType',
          caption: 'itemType',
          allowGrouping: true,
          visible: true,
        },
        {
          name: 'supplier',
          caption: 'supplier',
          allowGrouping: true,
          visible: true,
        },
        {
          name: 'itemDescription',
          caption: 'itemDescription',
          visible: true,
        },
      ];

      component.dxGrid = <any>{
        instance: {
          on: jasmine.createSpy('on'),
          getVisibleColumns: () => {
            return [
              {
                name: 'itemType',
                groupIndex: 1,
              },
              {
                name: 'supplier',
                groupIndex: 0,
              },
              {
                name: 'itemDescription',
              },
            ];
          },
          option: jasmine.createSpy('option'),
          repaint: jasmine.createSpy('repaint'),
          element: jasmine.createSpy('element').and.returnValue({
            querySelector: jasmine.createSpy('querySelector'),
          }),
        },
      };
      spyOn(component.gridOptions.grouping, 'onGroupingSelectionChanged');

      component.gridOptions.toolbarOptions.showColumnGrouping = true;
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.items =  [{ template: '123456', location: 'after' }];

      component.ngAfterViewInit();

      expect(component.gridOptions.grouping.onGroupingSelectionChanged).toHaveBeenCalledWith(['supplier', 'itemType']);
      expect(component.allGroups).toEqual([
        { id: 'itemType', name: 'itemType' },
        { id: 'supplier', name: 'supplier' },
      ]);
    });
  });

  describe('onRowUpdating', () => {
    let fixture: ComponentFixture<MEPGridComponent>;
    let component: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: { showColumnGrouping: false },
        trimValues: false,
        filterRow: {},
      };
      fixture.detectChanges();
    });

    it('should trim the values', () => {
      component.gridOptions.trimValues = true;
      const event = { newData: { catalogNumber: '  dummy value with space   ' } };
      const key = Object.keys(event.newData)[0];
      component.onRowUpdating(event);
      expect(event.newData[key]).toBe('dummy value with space');
    });

    it('should not trim the values if they are not of string type', () => {
      component.gridOptions.trimValues = true;
      const event = { newData: { catalogNumber: 123 } };
      const key = Object.keys(event.newData)[0];
      component.onRowUpdating(event);
      expect(event.newData[key]).toBe(123);
    });

    it('should trim the values when grid cell contains more input fields', () => {
      component.gridOptions.trimValues = true;
      const event = { newData: { catalogNumber: [' value 1 ', ' value 2 ', ' value 3 '] } };
      const key = Object.keys(event.newData)[0];
      component.onRowUpdating(event);
      expect(event.newData[key]).toEqual(['value 1', 'value 2', 'value 3']);
    });

    it('should not trim the values', () => {
      const event = { newData: { catalogNumber: '  dummy value with space   ' } };
      const key = Object.keys(event.newData)[0];
      component.onRowUpdating(event);
      expect(event.newData[key]).toBe('  dummy value with space   ');
    });
  });

  describe('Filter Row', () => {
    it('should configure the filter row descriptions', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: { showColumnGrouping: false },
        trimValues: false,
        filterRow: {},
      };
      fixture.detectChanges();

      expect(component.gridOptions.filterRow.operationDescriptions.contains).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.notContains).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.startsWith).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.endsWith).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.equal).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.notEqual).toBeDefined();
      expect(component.gridOptions.filterRow.resetOperationText).toBeDefined();
      expect(component.gridOptions.filterRow.showAllText).toBeDefined();
    });
  });

  describe('getFilterValues', () => {
    beforeEach(async () => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.dxGrid = {
        instance: {
          getDataSource: () => ({ store: () => Promise.resolve({ load: () => Promise.resolve([]) }) }),
          getVisibleColumns: () => [],
        },
      } as any;
    });

    it('should return an empty map when no columns have filters', () => {
      const result = component.getFilterValues();
      expect(result.size).toBe(0);
    });

    it('should return the column caption with "(Blanks)" if the value is null', () => {
      const column = { caption: 'Column B', filterValues: [null] };
      const dataSource = { store: () => ({}) };
      const dxGrid = { instance: { getDataSource: () => dataSource, getVisibleColumns: () => [column] } };
      component.dxGrid = dxGrid as any;

      const expected = new Map<string, string[]>();
      expected.set('Column B', ['Column B (Blanks)']);

      const result = component.getFilterValues();
      expect(result).toEqual(expected);
    });
  });

  describe('clearFilter', () => {
    let column: Column;

    beforeEach(() => {
      fixture = TestBed.createComponent(MEPGridComponent);
      component = fixture.componentInstance;
      component.dxGrid = <any>{
        instance: {
          columnOption: () => {},
          refresh: () => {},
          clearFilter: () => {},
          getDataSource() {
            return {
              store: () => ({
                load: () => Promise.resolve([]),
              }),
            };
          },
        },
      };
      column = {
        filterType: 'exclude',
        filterValues: ['value1', 'value2', 'value3'],
        dataField: 'column1',
        caption: 'column1',
      };
    });

    it('should clear the filter when no arguments are passed', () => {
      spyOn(component.dxGrid.instance, 'clearFilter');

      component.clearFilter();

      expect(component.dxGrid.instance.clearFilter).toHaveBeenCalled();
    });

    it('should set columnValue to null when it includes "(Blanks)"', () => {
      spyOn(component.dxGrid.instance, 'clearFilter');

      component.clearFilter(null, '(Blanks)');

      expect(component.dxGrid.instance.clearFilter).toHaveBeenCalled();
    });

    it('should update the filter values and emit the filterChangedEvent when columnName and columnValue are passed', () => {
      component.dxGrid.instance.getVisibleColumns = () => [column];
      const allFilterValues = [{ key: 'value1' }, { key: 'value2' }, { key: 'value3' }];

      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback(allFilterValues);
        return Promise.resolve(result);
      });
      component.dxGrid.instance.columnOption = () => {
        return column;
      };
      spyOn(component.dxGrid.instance, 'refresh');
      spyOn(component.filterChangedEvent, 'emit');

      component.clearFilter('column1', 'value2');

      expect(component.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.filterChangedEvent.emit).toHaveBeenCalledWith(new Map<string, string[]>([['column1', []]]));
    });

    it('should reset filterValues to null if all excluded values have been removed', () => {
      column.filterValues = ['value1', 'value2'];
      component.dxGrid.instance.getVisibleColumns = () => [column];
      const allFilterValues = [{ key: 'value1' }, { key: 'value2' }, { key: 'value3' }];

      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback(allFilterValues);
        return Promise.resolve(result);
      });
      component.dxGrid.instance.columnOption = () => {
        return column;
      };
      spyOn(component.dxGrid.instance, 'refresh');
      spyOn(component.filterChangedEvent, 'emit');

      component.clearFilter('column1', 'value2');

      expect(component.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.filterChangedEvent.emit).toHaveBeenCalledWith(
        new Map<string, string[]>([['column1', ['value3']]])
      );
    });

    it('should add columnValue to filterValues if it is not already included', () => {
      column.filterValues = ['value1', 'value2'];
      component.dxGrid.instance.getVisibleColumns = () => [column];
      const allFilterValues = [{ key: 'value1' }, { key: 'value2' }, { key: 'value3' }, { key: 'value4' }];

      spyOn(Promise.prototype, 'then').and.callFake((callback) => {
        const result = callback(allFilterValues);
        return Promise.resolve(result);
      });
      component.dxGrid.instance.columnOption = () => {
        return column;
      };
      spyOn(component.dxGrid.instance, 'refresh');
      spyOn(component.filterChangedEvent, 'emit');

      component.clearFilter('column1', 'value3');

      expect(component.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.filterChangedEvent.emit).toHaveBeenCalledWith(
        new Map<string, string[]>([['column1', ['value4']]])
      );
    });

    it('should remove the columnValue from filterValues when filterType is not exclude', () => {
      column.filterType = 'include';
      column.filterValues = ['value1', 'value2'];
      component.dxGrid.instance.getVisibleColumns = () => [column];

      component.dxGrid.instance.columnOption = () => {
        return column;
      };
      spyOn(component.dxGrid.instance, 'refresh');
      spyOn(component.filterChangedEvent, 'emit');

      component.clearFilter('column1', 'value1');

      expect(component.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.filterChangedEvent.emit).toHaveBeenCalledWith(
        new Map<string, string[]>([['column1', ['value2']]])
      );
    });
  });
});
