import { Component, Input } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPGridComponent } from './mep-grid.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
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
import { using } from 'jasmine-test-cases';
import { MepToolbarComponent, ToolbarTemplatesComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { rowSelectorColumn } from './options/column-options';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import DataSource from 'devextreme/data/data_source';
import Store from 'devextreme/data/abstract_store';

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
  selector: 'wrapper-component',
  template: `
    <mep-grid>
      <div *mepTemplate="let data of 'custom-template'">customized text</div>
    </mep-grid>
  `,
})
class GridWrapperComponent {}

describe('MEPGridComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [CommonModule, DevextremeTestDoublesModule],
        declarations: [
          MEPGridComponent,
          ContentHostDirective,
          MockCellTemplateComponent,
          MockComponent(CommonHeaderCellTemplatesComponent),
          MockComponent(CommonCellTemplatesComponent),
          MockComponent(MepToolbarComponent),
          MockDirective(MEPGridOptionsDirective),
          MockDirective(MEPTemplateDirective),
          GridWrapperComponent,
          MockComponent(ToolbarTemplatesComponent),
          MockComponent(MepInfographicComponent),
        ],
        providers: [],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should set the grid datasource', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    fixture.componentInstance.gridOptions = <any>{
      columns: [{}],
      dataSource: [{ itemDescription: 'item description 1' }, { itemDescription: 'item description 2' }],
    };
    fixture.detectChanges();
    expect(fixture.componentInstance.dxGrid.dataSource).toEqual([
      { itemDescription: 'item description 1' },
      { itemDescription: 'item description 2' },
    ]);
  });

  it('should expose the underlying dxGrid', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
    fixture.detectChanges();

    expect(fixture.componentInstance.dxGrid).toBeDefined();
  });

  it('should throw an error if the grid config does not contain any column options', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    expect(() => fixture.detectChanges()).toThrow();
  });

  describe('templates', () => {
    describe('common templates', () => {
      it(`should load common cell templates`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement.query(By.directive(CommonCellTemplatesComponent));
        expect(commonCellTemplates).toBeTruthy();
      });

      it(`should load common header cell templates`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
        fixture.detectChanges();

        const commonCellTemplates = fixture.debugElement.query(By.directive(CommonCellTemplatesComponent));
        expect(commonCellTemplates).toBeTruthy();
      });

      it(`should configure the common cell header templates with the specified currency symbol`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{ currencySymbol: '$', columns: [{}] };
        fixture.detectChanges();

        const commonHeaderCellTemplates = fixture.debugElement
          .query(By.directive(CommonHeaderCellTemplatesComponent))
          .injector.get(CommonHeaderCellTemplatesComponent);
        expect(commonHeaderCellTemplates.currencySymbol).toEqual('$');
      });

      it(`should configure the common cell templates with the specified extension methods`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);

        fixture.componentInstance.gridOptions = <any>{ extensionMethods: createExtensionMethods(), columns: [{}] };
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
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].cellTemplate).toEqual('cell-template');
      });

      it(`should create the editCellTemplate and configure the editCellTemplate name`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [
            {
              customEditCellTemplate: { templateName: 'edit-cell-template', component: MockEditCellTemplateComponent },
            },
          ],
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockEditCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].editCellTemplate).toEqual('edit-cell-template');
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
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockHeaderCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].headerCellTemplate).toEqual('header-cell-template');
      });

      it(`should create the cell template with extension methods`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{ customCellTemplate: { templateName: 'cell-template', component: MockCellTemplateComponent } }],
          extensionMethods: createExtensionMethods(),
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
          extensionMethods: createExtensionMethods(),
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
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockGroupCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].groupCellTemplate).toEqual('groupedHeaderCell');
      });
    });
  });

  describe('grouping', () => {
    it(`should apply grouping based on provided columns`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [
          {
            dataField: 'itemDescription',
            customCellTemplate: {
              templateName: 'cell-template',
              component: MockCellTemplateComponent,
            },
          },
          {
            dataField: 'itemType',
          },
        ],
        extensionMethods: createExtensionMethods(),
      };
      fixture.detectChanges();

      spyOn(component.dxGrid.instance, 'option');

      component.groupByColumns = ['itemType'];
      fixture.detectChanges();

      expect(component.gridOptions.columns[1].groupIndex).toEqual(0);
      expect(component.dxGrid.instance.option).toHaveBeenCalledWith(component.gridOptions);
    });

    it(`should cell template know grouping applied or not`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{
        columns: [
          {
            dataField: 'itemDescription',
            customCellTemplate: {
              templateName: 'cell-template',
              component: MockCellTemplateComponent,
            },
          },
          {
            dataField: 'itemType',
          },
        ],
        extensionMethods: createExtensionMethods(),
      };
      fixture.detectChanges();

      component.dxGrid = undefined;
      component.groupByColumns = ['itemType'];
      fixture.detectChanges();

      const templateElement = fixture.debugElement
        .query(By.directive(MockCellTemplateComponent))
        .injector.get(MockCellTemplateComponent);
      expect(templateElement.isGroupingApplied).toEqual(true);
    });
  });

  describe('summary totals', () => {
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
      fixture.componentInstance.gridOptions = <any>{ summary: { totalsLabelText: 'Totals' }, columns: [] };
      fixture.detectChanges();

      fixture.componentInstance.onContentReady(contentReadyEventArgs);
      tick(5);

      expect(totalLabelContainer.innerText).toEqual('Totals');
      expect(totalLabelContainer.children.length).toEqual(1);
      expect(totalLabelContainer.children[0].className).toEqual('overall-total-label');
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
      fixture.componentInstance.gridOptions = <any>{ summary: null, columns: [] };
      fixture.detectChanges();

      fixture.componentInstance.onContentReady(contentReadyEventArgs);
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
      };
      fixture.componentInstance.gridOptions = options;
      fixture.detectChanges();

      expect(options.summary.totalItems[0].cssClass).toEqual('custom-class overall-total');
    });
  });

  it('should emit when onSelectionChanged is called', () => {
    const fixture = TestBed.createComponent(MEPGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{ columns: [{}], editing: {} };

    spyOn(component.selectedRowEvent, 'emit');

    const row = <any>{
      selectedRowKeys: '12',
      selectedRowsData: [],
    };

    component.onSelectionChanged(row);

    fixture.detectChanges();
    expect(component.selectedRowEvent.emit).toHaveBeenCalledWith(row.selectedRowsData);
  });

  using
    .cases([undefined], [{ selectedRowsData: [] }], [{ selectedRowKeys: '', selectedRowsData: [] }])
    .it('should not emit when onSelectionChanged is called and event is not defined ', (event) => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{ columns: [{}], editing: {} };

      spyOn(component.selectedRowEvent, 'emit');

      component.onSelectionChanged(event);

      fixture.detectChanges();
      expect(component.selectedRowEvent.emit).not.toHaveBeenCalled();
    });

  describe('summary read only cell', () => {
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
      };
      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('custom-class read-only-cell');
      expect(columns[1].cssClass).toEqual('read-only-cell');
    });
  });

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
            dataField: 'itemId',
          },
        ],
        toolbarOptions: {
          items: [{ template: '123456' }],
          visible: false,
        },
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
        toolbarOptions: undefined,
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
      };

      spyOn(fixture.componentInstance.gridOptions.toolbarOptions, 'toolbarItemClicked');
      fixture.detectChanges();

      fixture.componentInstance.onToolbarItemClicked('');

      expect(fixture.componentInstance.gridOptions.toolbarOptions.toolbarItemClicked).toHaveBeenCalled();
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
            dataField: 'itemId',
          },
        ],
        selection: {
          showRowSelector: true,
          mode: 'single',
        },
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
        column: { dataField: 'rowSelector' },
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
        rowIndex: undefined,
        column: undefined,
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
      };

      fixture.detectChanges();
      fixture.componentInstance.gridOptions.dataSource = [];
      fixture.componentInstance.gridOptions.onOptionChanged({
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
        };

        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the datasource finishes loading and has NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource(new Store());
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
        const dataSource = new DataSource(new Store());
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
        };
        fixture.detectChanges();
        fixture.componentInstance.gridOptions.dataSource = [];
        fixture.componentInstance.gridOptions.onOptionChanged({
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
        };
        fixture.detectChanges();
        fixture.componentInstance.gridOptions.dataSource = [];
        fixture.componentInstance.gridOptions.onOptionChanged({
          fullName: 'dataSource',
          value: fixture.componentInstance.gridOptions.dataSource,
        });
  
        fixture.detectChanges();
        const noDataPlaceholder = fixture.debugElement.query(By.directive(MepInfographicComponent));

        expect(noDataPlaceholder).toBeNull();
      });

      it('should show when the datasource finishes re-loading with NO data', () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        const dataSource = new DataSource(new Store());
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
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jasmine.createSpy('totalCount')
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
        const dataSource = new DataSource(new Store());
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
        };
        fixture.componentInstance.gridOptions.dataSource;
        fixture.detectChanges();

        fixture.componentInstance.dxGrid.instance = {
          totalCount: jasmine.createSpy('totalCount')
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
});
