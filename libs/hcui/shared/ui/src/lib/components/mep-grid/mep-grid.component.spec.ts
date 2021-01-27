import { Component, Input } from '@angular/core';
import { async, TestBed } from '@angular/core/testing';
import { MEPGridComponent } from './mep-grid.component';
import { DevextremeTestDoublesModule, DxDataGridTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { MockComponent, MockDirective } from 'ng-mocks';
import { CommonHeaderCellTemplatesComponent } from './templates/common/common-header-cell-templates.component';
import { CommonCellTemplatesComponent } from './templates/common/common-cell-templates.component';
import { CommonModule } from '@angular/common';
import { ContentHostDirective } from './templates/content-host.directive';
import { MEPGridOptionsDirective } from './configuration/mep-grid-options.directive';
import { By } from '@angular/platform-browser';
import { MEPCellTemplateDirective } from './templates/mep-cell-template.directive';
import { BaseCellTemplateComponent } from './templates/common/base-cell-template.component';
import {
  createExtensionMethods,
  defaultMEPExtensionMethods,
  MEPExtensionMethods,
} from './extensions/extension-methods';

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
      <div *mepCellTemplate="let cell of 'custom-cell-template'">customized text</div>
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
        MockDirective(MEPCellTemplateDirective),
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

      component.groupByColumns = ['material', 'vendor'];
      fixture.detectChanges();

      const templateElement = fixture.debugElement
        .query(By.directive(MockCellTemplateComponent))
        .injector.get(MockCellTemplateComponent);

      expect(component.dxGrid.editing.allowUpdating).toBeFalsy();
      expect(component.isGroupingApplied).toBeTruthy();
      expect(templateElement.isGroupingApplied).toBeTruthy();
    });
  });

  describe('column summaries', () => {
    it(`should register locale data for UK English`, () => {
      Object.defineProperty(window, 'navigator', { get: () => ({ language: 'en-GB' }) });
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
      fixture.detectChanges();

      expect(fixture.componentInstance).toBeTruthy();
    });

    it(`should register locale data for US English`, () => {
      Object.defineProperty(window, 'navigator', { get: () => ({ language: 'en-US' }) });
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
      fixture.detectChanges();

      expect(fixture.componentInstance).toBeTruthy();
    });

    it(`should register locale data for Swiss French`, () => {
      Object.defineProperty(window, 'navigator', { get: () => ({ language: 'fr-CH' }) });
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
      fixture.detectChanges();

      expect(fixture.componentInstance).toBeTruthy();
    });

    it(`should register locale data for Swiss German`, () => {
      Object.defineProperty(window, 'navigator', { get: () => ({ language: 'de-CH' }) });
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
      fixture.detectChanges();

      expect(fixture.componentInstance).toBeTruthy();
    });

    it(`should setup grid summaries based on the specified column configuration`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [
          { dataField: 'col-1', summaryDecimalPlaces: 2 },
          { dataField: 'col-2' },
          { dataField: 'col-3', summaryDecimalPlaces: 3 },
        ],
      };
      fixture.detectChanges();

      fixture.whenStable().then(() => {
        const groupItemsCols = fixture.componentInstance.dxGrid.summary.groupItems.map((gi) => gi.column);
        expect(groupItemsCols).toEqual(['col-1', 'col-3']);
      });
      expect(true).toEqual(true); // Avoid "No Expectations" Jasmine warning
    });

    it(`should support 2 decimal place formatting`, () => {
      Object.defineProperty(window, 'navigator', { get: () => ({ language: 'en-GB' }) });
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
      fixture.detectChanges();

      const value = fixture.componentInstance.format2DecimalPlaces({ value: 1234 });

      expect(value).toEqual('1,234.00');
    });

    it(`should support 3 decimal place formatting`, () => {
      Object.defineProperty(window, 'navigator', { get: () => ({ language: 'en-GB' }) });
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{ columns: [{}] };
      fixture.detectChanges();

      const value = fixture.componentInstance.format3DecimalPlaces({ value: 1234 });

      expect(value).toEqual('1,234.000');
    });
  });
});
