import { Component } from '@angular/core';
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

@Component({ selector: 'mock-cell-template' })
class MockCellTemplateComponent { }

@Component({ selector: 'mock-edit-cell-template' })
class MockEditCellTemplateComponent { }

@Component({ selector: 'mock-header-cell-template' })
class MockHeaderCellTemplateComponent { }

@Component({
  selector: 'wrapper-component',
  template: `
    <mep-grid>
      <div *mepCellTemplate="let cell of 'custom-cell-template'">
        customized text
      </div>
    </mep-grid>
  `
})
class GridWrapperComponent { }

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
        GridWrapperComponent
      ],
      providers: []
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
      dataSource: [{ itemDescription: 'item description 1' }, { itemDescription: 'item description 2' }]
    };
    fixture.detectChanges();
    expect(fixture.componentInstance.dxGrid.dataSource).toEqual([
      { itemDescription: 'item description 1' },
      { itemDescription: 'item description 2' }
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
        expect(commonHeaderCellTemplates.currencySymbol).toBe('$');
      });
    });

    describe('custom templates', () => {
      it(`should create the cell template and configure the cellTemplate name`, () => {
        const fixture = TestBed.createComponent(MEPGridComponent);
        fixture.componentInstance.gridOptions = <any>{
          columns: [{ customCellTemplate: { templateName: 'cell-template', component: MockCellTemplateComponent } }]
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
            { customEditCellTemplate: { templateName: 'edit-cell-template', component: MockEditCellTemplateComponent } }
          ]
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
                component: MockHeaderCellTemplateComponent
              }
            }
          ]
        };
        fixture.detectChanges();

        const templateElement = fixture.debugElement.query(By.directive(MockHeaderCellTemplateComponent));
        expect(templateElement).toBeTruthy();
        expect(fixture.componentInstance.gridOptions.columns[0].headerCellTemplate).toEqual('header-cell-template');
      });
    });
  });

  describe('grouping', () => {
    it(`should not clear groupings when the grid is not configured`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{ columns: [{}] };

      const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).componentInstance as DxDataGridTestDoubleComponent;
      const clearGroupingSpy = spyOn(dxGrid.instance, 'clearGrouping');
      component.groupByColumns = ['material'];
      fixture.detectChanges();

      expect(clearGroupingSpy).not.toHaveBeenCalled();
    })

    it(`should clear groupings when the grid is configured`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{ columns: [{}] };

      const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).componentInstance as DxDataGridTestDoubleComponent;
      component.dxGrid = <any>dxGrid;

      const clearGroupingSpy = spyOn(dxGrid.instance, 'clearGrouping');
      component.groupByColumns = ['material'];
      fixture.detectChanges();

      expect(clearGroupingSpy).toHaveBeenCalled();
    })

    it(`should setup the grid based on the groupByColumns input`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{ columns: [{}] };

      const dxGrid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).componentInstance as DxDataGridTestDoubleComponent;
      component.dxGrid = <any>dxGrid;

      const columnOptionSpy = spyOn(dxGrid.instance, 'columnOption');
      component.groupByColumns = ['material', 'vendor'];
      fixture.detectChanges();

      expect(columnOptionSpy).toHaveBeenCalledTimes(2);
    })
  });

  xdescribe('column summaries', () => {
    it(`should setup grid summaries based on the specified column configuration`, () => {
      const fixture = TestBed.createComponent(MEPGridComponent);
      fixture.componentInstance.gridOptions = <any>{
        columns: [
          { datafield: 'col-1', summaryDecimalPlaces: 2 },
          { datafield: 'col-2' },
          { datafield: 'col-3', summaryDecimalPlaces: 3 },
        ]
      };
      fixture.detectChanges();

      const groupItems = fixture.componentInstance.dxGrid.summary.groupItems;
      const groupItemsCols = groupItems.map(gi => gi.column);
      console.log('Here 1'); //!!!
      console.dir(groupItemsCols); //!!!
      expect(groupItemsCols).toEqual([{ column: 'col-1' }, { column: 'col-2' }]);
    });
  });
});
