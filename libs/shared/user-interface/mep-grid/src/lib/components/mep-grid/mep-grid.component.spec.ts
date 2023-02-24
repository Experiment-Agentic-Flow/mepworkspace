import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPGridComponent } from './mep-grid.component';
import {
  DevextremeTestDoublesModule,
  DxDataGridTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MockComponent, MockDirective } from 'ng-mocks';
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
import { rowSelectorColumn, MEPColumnOptions, createColumnOptions } from './options/column-options';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import DataSource from 'devextreme/data/data_source';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import CustomStore from 'devextreme/data/custom_store';
import { createGridOptions } from './options/grid-options';
import { of } from 'rxjs';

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
    it('should emit when onSelectionChanged is called', () => {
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

      component.onSelectionChanged(row);

      fixture.detectChanges();
      expect(component.selectedRowEvent.emit).toHaveBeenCalledWith(row.selectedRowsData);
    });

    [
      { event: undefined },
      { event: { selectedRowsData: [] } },
      { event: { selectedRowKeys: [], selectedRowsData: [] } },
    ].forEach((testCase) => {
      it('should not emit when onSelectionChanged is called and event has no selected row data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const component = fixture.componentInstance;
        component.gridOptions = <any>{
          columns: [{}],
          editing: {},
          toolbarOptions: { showColumnGrouping: false },
          filterRow: {},
        };

        spyOn(component.selectedRowEvent, 'emit');

        component.onSelectionChanged(<any>testCase.event);

        fixture.detectChanges();
        expect(component.selectedRowEvent.emit).not.toHaveBeenCalled();
      });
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
    describe('onToolbarPreparing', () => {
      it(`should set the grids toolbar to the mep toolbar if toolbar is visible`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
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
        fixture.detectChanges();

        const gridToolbar = {
          toolbarOptions: {
            items: [],
          },
        };
        fixture.componentInstance.onToolbarPreparing(gridToolbar);

        expect(gridToolbar.toolbarOptions.items).toEqual([{ template: '123456', location: 'after' }]);
      });

      it(`should not set the grid toolbar if visible is false`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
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
        fixture.detectChanges();

        const gridToolbar = {
          toolbarOptions: {
            items: [],
          },
        };
        fixture.componentInstance.onToolbarPreparing(gridToolbar);

        expect(gridToolbar.toolbarOptions.items).toEqual([]);
      });

      it(`should not set the grid toolbar if toolbarOptions is null`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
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
        fixture.detectChanges();

        const gridToolbar = {
          toolbarOptions: {
            items: [],
          },
        };
        fixture.componentInstance.onToolbarPreparing(gridToolbar);

        expect(gridToolbar.toolbarOptions.items).toEqual([]);
      });

      it(`should not set the grid toolbar if tool bar options not provided`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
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
        fixture.detectChanges();

        const gridToolbar = {
          toolbarOptions: {
            items: [],
          },
        };
        fixture.componentInstance.onToolbarPreparing(gridToolbar);

        expect(gridToolbar.toolbarOptions.items).toEqual([]);
      });

      it(`should set the grid toolbar if column picker it is defined`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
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
        fixture.detectChanges();

        const gridToolbar = {
          toolbarOptions: {
            items: [],
          },
        };
        fixture.componentInstance.onToolbarPreparing(gridToolbar);

        expect(gridToolbar.toolbarOptions.items).toEqual([{ template: '123456', id: 'columnPicker' }]);
      });

      it(`should set the grid toolbar if columnGrouping it's defined`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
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
            showColumnGrouping: true,
          },
          filterRow: {},
        };
        fixture.detectChanges();

        const gridToolbar = {
          toolbarOptions: {
            items: [],
          },
        };
        fixture.componentInstance.onToolbarPreparing(gridToolbar);

        expect(gridToolbar.toolbarOptions.items).toEqual([{ template: '123456', id: 'columnGrouping' }]);
      });
    });

    describe('onToolbarItemClicked', () => {
      it(`should call the toolbarItemclicked method on the toolbarOptions`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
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

        spyOn(fixture.componentInstance.gridOptions.toolbarOptions, 'toolbarItemClicked');
        fixture.detectChanges();

        fixture.componentInstance.onToolbarItemClicked('');

        expect(fixture.componentInstance.gridOptions.toolbarOptions.toolbarItemClicked).toHaveBeenCalled();
      });
    });
  });

  describe('Row Selector', () => {
    it('should show the row selecor column when grid have single selection and showRowSelector enabled', () => {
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

    it('should ignore non-datsource change events', () => {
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
      it('should show when the datasource is replaced with an empty datsource', () => {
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
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.showColumnPicker = true;
    });
    describe('Toolbar button', () => {
      it('should NOT show when the picker is disabled', () => {
        component.gridOptions.toolbarOptions.showColumnPicker = false;
        fixture.detectChanges();
        const grid = queryDxGrid();

        // Act
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Assert
        expect(toolbarEventArg.toolbarOptions.items).not.toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ id: columnPickerActionId })])
        );
      });

      it('should be positioned in the left side of the toolbar', () => {
        fixture.detectChanges();
        const grid = queryDxGrid();

        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(jasmine.objectContaining({ id: columnPickerActionId, location: 'before' }));
      });

      it('should display the column picker image', () => {
        fixture.detectChanges();
        const grid = queryDxGrid();

        // Act
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Assert
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
        expect(columnPickerItem).toEqual(
          jasmine.objectContaining({
            id: columnPickerActionId,
            template: 'customAction',
            imageSrc: 'assets/shared/images/column-picker.svg',
          })
        );
      });

      it('should open the toolbar popup containing the column picker when clicked', () => {
        fixture.detectChanges();
        const grid = queryDxGrid();
        const toolbarEventArg = { toolbarOptions: { items: [] } };

        // Act
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Assert
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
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

        fixture.detectChanges();
        const grid = queryDxGrid();

        // Act
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Assert
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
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
        fixture.detectChanges();

        const grid = queryDxGrid();
        fixture.componentInstance.dxGridElementRef.nativeElement = <any>{ offsetHeight: 200 };

        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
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
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.instance.getVisibleColumns = () => [];

        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Act
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        // Assert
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
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.instance.getVisibleColumns = () => [{ name: 'columnA' }];
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Act
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        // Assert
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
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.instance.getVisibleColumns = () => [{ name: 'columnA' }, { name: 'columnB' }];
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Act
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        // Assert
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
        fixture.detectChanges();

        component.dxGrid = <any>{
          instance: {
            on: jasmine.createSpy('on'),
            getVisibleColumns: (key: any) => {
              if (key === null) {
                return [{ name: 'columnA' }];
              } else if (key === 0) {
                return [{ name: 'columnA' }, { name: 'columnB', isBand: true }];
              }
              return [];
            },
          },
        };

        const toolbarEventArg = { toolbarOptions: { items: [] } };
        fixture.componentInstance.onToolbarPreparing(toolbarEventArg);

        // Act
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        // Assert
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
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.instance = { getVisibleColumns: () => [{ name: 'columnA' }] } as any;
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Act
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        // Assert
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
        fixture.detectChanges();

        const grid = queryDxGrid();
        grid.instance.getVisibleColumns = () => [];
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Act
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnPickerActionId);
        columnPickerItem.itemClicked();

        // Assert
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
      component.gridOptions.toolbarOptions.visible = true;
      component.gridOptions.toolbarOptions.showColumnGrouping = true;
    });

    describe('Toolbar button', () => {
      it('should NOT show when the grouping selection is disabled', () => {
        component.gridOptions.toolbarOptions.showColumnGrouping = false;
        fixture.detectChanges();
        const grid = queryDxGrid();

        // Act
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Assert
        expect(toolbarEventArg.toolbarOptions.items).not.toEqual(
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

        fixture.detectChanges();
        const grid = queryDxGrid();

        // Act
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Assert
        const columnPickerItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnGroupingActionId);
        expect(columnPickerItem).toEqual(
          jasmine.objectContaining({
            id: 'columnGrouping',
            tooltipText: 'translated-tooltip',
          })
        );
      });

      it('should be positioned in the left side of the toolbar', () => {
        fixture.detectChanges();
        const grid = queryDxGrid();

        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        const columnGroupingItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(
          jasmine.objectContaining({ id: columnGroupingActionId, location: 'before' })
        );
      });

      it('should display the grouping selection image', () => {
        fixture.detectChanges();
        const grid = queryDxGrid();

        // Act
        const toolbarEventArg = { toolbarOptions: { items: [] } };
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Assert
        const columnGroupingItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnGroupingActionId);
        expect(columnGroupingItem).toEqual(
          jasmine.objectContaining({
            id: columnGroupingActionId,
            template: 'customAction',
            imageSrc: 'assets/shared/images/grouping.svg',
          })
        );
      });

      it('should open the toolbar popup containing the column picker when clicked', () => {
        fixture.detectChanges();
        const grid = queryDxGrid();
        const toolbarEventArg = { toolbarOptions: { items: [] } };

        // Act
        grid.onToolbarPreparing.next(toolbarEventArg);

        // Assert
        const columnGroupingItem = toolbarEventArg.toolbarOptions.items.find((i) => i.id === columnGroupingActionId);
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
      component.allGroups = [{ id: 'supplier', name: 'supplier' }];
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

      expect(component.gridOptions.grouping.onGroupingSelectionChanged).toHaveBeenCalledWith(['supplier']);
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

  describe('onItemClicked', () => {
    [
      { template: 'deleteAction', key: 'delete' },
      { template: 'editAction', key: 'edit' },
      { template: 'createAction', key: 'create' },
      { template: 'addAction', key: 'add' },
      { template: 'selectAction', key: 'select' },
      { template: 'customAction', key: 'custom' },
    ].forEach((testCase) => {
      it(`should emit the toolbarItemClicked event when ${testCase.key} is clicked`, fakeAsync(() => {
        const toolbarItem = <any>{
          location: 'after',
          template: testCase.template,
          disableItem$: of(false),
          tooltipText: 'dont eat yellow snow',
          itemClicked: jasmine.createSpy('itemClicked'),
        };
        const fixture = TestBed.createComponent(MEPGridComponent);
        const component = fixture.componentInstance;
        component.gridOptions = <any>{
          columns: [],
          toolbarOptions: {
            showColumnGrouping: false,
            items: [toolbarItem],
            toolbarItemClicked: jasmine.createSpy('toolbarItemClicked'),
          },
          trimValues: false,
          filterRow: {},
        };

        fixture.detectChanges();
        tick(100);

        component.onItemClicked(testCase.key, toolbarItem);

        expect(toolbarItem.itemClicked).toHaveBeenCalledWith(toolbarItem);
        expect(fixture.componentInstance.gridOptions.toolbarOptions.toolbarItemClicked).toHaveBeenCalledTimes(1);
      }));
    });

    it(`should set activeItemId if another toolbarItem is clicked`, fakeAsync(() => {
      const toolbarItem = <any>{
        id: 'newId',
        location: 'after',
        template: 'template',
        disableItem$: of(false),
        tooltipText: 'dont eat yellow snow',
        itemClicked: jasmine.createSpy('itemClicked'),
      };
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
          items: [toolbarItem],
        },
        trimValues: false,
        filterRow: {},
      };

      fixture.detectChanges();
      tick(100);

      component.onItemClicked('key', toolbarItem);

      expect(component.activeItemId).toEqual(toolbarItem.id);
    }));

    it(`should set activeActionPopupTarget and if another toolbarItem is clicked`, fakeAsync(() => {
      const toolbarItem = <any>{
        id: 'newId',
        location: 'after',
        template: 'template',
        disableItem$: of(false),
        tooltipText: 'dont eat yellow snow',
        itemClicked: jasmine.createSpy('itemClicked'),
        showPopupOnClick: true
      };
      const actionElement = {};
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
          items: [toolbarItem],
        },
        trimValues: false,
        filterRow: {},
      };

      fixture.detectChanges();
      tick(100);

      component.onItemClicked('key', toolbarItem, actionElement);

      expect(component.activeActionPopupTarget).toEqual(actionElement);
    }));
  });

  describe('onActionPopupHidden', () => {
    it(`should set activeItemId and activeActionPopupTarget with undefined`, fakeAsync(() => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
      };

      fixture.detectChanges();
      tick(100);

      component.onActionPopupHidden();

      expect(component.activeItemId).toEqual(undefined);
      expect(component.activeActionPopupTarget).toEqual(undefined);
    }));
  });

  describe('onActionPopupShowing', () => {
    it(`should set activeItemId and activeActionPopupTarget with undefined`, fakeAsync(() => {
      const contentElement = {
        style: { padding: undefined },
      };
      const args = { component: { _$content: [{ style: {padding: undefined} }], content: () => contentElement } };

      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
      };

      fixture.detectChanges();
      tick(100);

      component.onActionPopupShowing(args);

      expect(args.component['_$content'][0].style.padding).toEqual('0');
      expect(args.component.content().style.padding).toEqual('0');
    }));
  });

  describe('isCellManuallyChanged', () => {
    it('should return cell manually changed status', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.isGroupingApplied = false;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
        extensionMethods: {
          isCellManuallyChanged() {
            return true;
          },
        },
      };

      expect(component.isCellManuallyChanged(<any>{})).toBeTruthy();
    });

    it('should return cell manually changed status as if grouping applied', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.isGroupingApplied = true;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
        extensionMethods: {
          isCellManuallyChanged() {
            return true;
          },
        },
      };

      expect(component.isCellManuallyChanged(<any>{})).toBeFalsy();
    });

    it('should return cell manually changed status as false if extension methods not defined', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
      };
      expect(component.isCellManuallyChanged(<any>{})).toBeFalsy();
    });
  });

  describe('showCellNotification', () => {
    it('should provide notification option to show in grid cell', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
        extensionMethods: {
          showCellNotification: () => <any>{ visible: true },
        },
      };

      expect(component.showCellNotification(<any>{})).toEqual(<any>{ visible: true });
    });

    it('should return notification option as undefined if there is no extension method', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
      };
      expect(component.showCellNotification(<any>{})).toBeUndefined();
    });
  });

  describe('loadCellLookupData', () => {
    it('should call loadCellLookupData from gridOptions.extensionMethods', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
        extensionMethods: {
          loadCellLookupData: () => <any>{},
        },
      };

      expect(component.loadCellLookupData(<any>{})).toEqual(<any>{});
    });

    it('should return loadCellLookupData as undefined if there is no extension method', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [],
        toolbarOptions: {
          showColumnGrouping: false,
        },
        trimValues: false,
        filterRow: {},
      };
      expect(component.loadCellLookupData(<any>{})).toBeUndefined();
    });
  });
});
