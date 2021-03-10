import { Component, Input } from '@angular/core';
import { async, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPGridComponent } from './mep-grid.component';
import { DevextremeTestDoublesModule, DxDataGridTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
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
import { dxDataGridColumn } from 'devextreme/ui/data_grid';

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
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule, DevextremeTestDoublesModule],
      declarations: [
        MEPGridComponent,
        ContentHostDirective,
        MockCellTemplateComponent,
        MockComponent(CommonHeaderCellTemplatesComponent),
        MockComponent(CommonCellTemplatesComponent),
        MockDirective(MEPGridOptionsDirective),
        MockDirective(MEPTemplateDirective),
        GridWrapperComponent,
      ],
      providers: [],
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
    });
  });

  describe('grouping', () => {
    it(`should not clear groupings when the grid is not configured`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{ columns: [{}], editing: {} };

      const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent))
        .componentInstance as DxDataGridTestDoubleComponent;
      const clearGroupingSpy = spyOn(dxGrid.instance, 'clearGrouping');

      component.groupByColumns = ['material'];
      fixture.detectChanges();

      expect(clearGroupingSpy).not.toHaveBeenCalled();
    });

    it(`should clear groupings when the grid is configured`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{ columns: [{}], editing: {} };

      const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent))
        .componentInstance as DxDataGridTestDoubleComponent;

      const clearGroupingSpy = spyOn(dxGrid.instance, 'clearGrouping');
      fixture.detectChanges();

      component.groupByColumns = ['material'];

      expect(clearGroupingSpy).toHaveBeenCalled();
    });

    it(`should setup the grid based on the groupByColumns input`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{ columns: [{}], editing: {} };

      const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent))
        .componentInstance as DxDataGridTestDoubleComponent;

      const columnOptionSpy = spyOn(dxGrid.instance, 'columnOption');
      fixture.detectChanges();

      component.groupByColumns = ['material', 'vendor'];

      expect(columnOptionSpy).toHaveBeenCalledTimes(2);
    });

    it('should disable editing/updating grid while grouping applied', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [{ customCellTemplate: { templateName: 'cell-template', component: MockCellTemplateComponent } }],
        editing: { allowUpdating: true },
      };
      fixture.detectChanges();

      component.dxGrid.editing = { allowUpdating: true };
      component.dxGrid.columns = [];

      component.groupByColumns = ['material', 'vendor'];
      fixture.detectChanges();

      const templateElement = fixture.debugElement
        .query(By.directive(MockCellTemplateComponent))
        .injector.get(MockCellTemplateComponent);

      expect(component.dxGrid.editing.allowUpdating).toBeFalsy();
      expect(component.isGroupingApplied).toBeTruthy();
      expect(templateElement.isGroupingApplied).toBeTruthy();
    });

    it('should disable editing/updating grid while grouping applied', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [{ customCellTemplate: { templateName: 'cell-template', component: MockCellTemplateComponent } }],
        editing: { allowUpdating: true },
      };
      fixture.detectChanges();

      component.dxGrid.editing = { allowUpdating: true };
      component.dxGrid.columns = [];

      component.groupByColumns = ['material', 'vendor'];
      fixture.detectChanges();

      const templateElement = fixture.debugElement
        .query(By.directive(MockCellTemplateComponent))
        .injector.get(MockCellTemplateComponent);

      expect(component.dxGrid.editing.allowUpdating).toBeFalsy();
      expect(component.isGroupingApplied).toBeTruthy();
      expect(templateElement.isGroupingApplied).toBeTruthy();
    });

    it('should add readonly styles for editing column when grouping applied', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [{}],
        editing: { allowUpdating: true },
      };
      fixture.detectChanges();

      component.dxGrid.editing = { allowUpdating: true };
      component.dxGrid.columns = [
        {
          dataField: 'material',
          allowEditing: false,
        },
        {
          dataField: 'vendor',
          allowEditing: true,
        },
      ];
      spyOn(component.dxGrid.instance, 'columnOption');

      component.groupByColumns = ['material', 'vendor'];
      fixture.detectChanges();

      expect(component.dxGrid.editing.allowUpdating).toBeFalsy();
      expect(component.isGroupingApplied).toBeTruthy();
      expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('vendor', 'cssClass', 'read-only-cell');
    });

    it('should remove readonly styles for editing column when no grouping applied', () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = <any>{
        columns: [{}],
        editing: { allowUpdating: true },
      };
      fixture.detectChanges();

      component.dxGrid.editing = { allowUpdating: false };
      component.dxGrid.columns = [
        {
          dataField: 'material',
          allowEditing: false,
        },
        {
          dataField: 'vendor',
          allowEditing: true,
          cssClass: 'read-only-cell',
        },
      ];
      spyOn(component.dxGrid.instance, 'columnOption');

      component.groupByColumns = [];
      fixture.detectChanges();

      expect(component.dxGrid.editing.allowUpdating).toBeTruthy();
      expect(component.dxGrid.instance.columnOption).toHaveBeenCalledWith('vendor', 'cssClass', '');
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

  it('should emit when onSelectionChanged is called ', () => {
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
            cssClass: 'custom-class',
          },
          {
            allowEditing: false,
          },
          {
            allowEditing: true,
            cssClass: 'editing-class',
          },
        ],
      };
      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('custom-class read-only-cell');
      expect(columns[1].cssClass).toEqual('read-only-cell');
      expect(columns[2].cssClass).toEqual('editing-class');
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
            allowEditing: false,
          },
          {
            allowEditing: true,
            cssClass: 'editing-class',
          },
        ],
      };
      fixture.detectChanges();

      const columns = fixture.componentInstance.gridOptions.columns;
      expect(columns[0].cssClass).toEqual('custom-class read-only-cell');
      expect(columns[1].cssClass).toEqual('read-only-cell');
      expect(columns[2].cssClass).toEqual('editing-class read-only-cell');
    });
  });
});
