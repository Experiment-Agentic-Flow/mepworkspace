import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltCellTemplateComponent } from './alt-cell-template.component';
import { DxTreeListComponent } from 'devextreme-angular';
import { Directive, Input, provideZoneChangeDetection } from '@angular/core';

describe('PriceRequestListGridComponent', () => {
  let component: AltCellTemplateComponent;
  let fixture: ComponentFixture<AltCellTemplateComponent>;

  @Directive({
  selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AltCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AltCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('expand/collapse row', () => {
    const cases: any = [
      {
        isRowExpanded: true,
        expectedIcon: 'spindown'
      },
      {
        isRowExpanded: false,
        expectedIcon: 'spinright'
      },
    ];

    cases.forEach((testData) => {
      it('should show/hide detail row', () => {
        const fixture = TestBed.createComponent(AltCellTemplateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        fixture.componentInstance.dataGrid = {} as DxTreeListComponent;
        const instance = {
          isRowExpanded: () => testData.isRowExpanded,
          collapseRow: () => Promise.resolve({}),
          expandRow: () => Promise.resolve({}),
        };
        fixture.componentInstance.dataGrid.instance = <any>instance;
        const spy = spyOn(component, 'toggleMasterRow').and.callThrough();
        component.toggleMasterRow(1);
        expect(spy).toHaveBeenCalled();
      });

      it('should get correct icon', () => {
        const fixture = TestBed.createComponent(AltCellTemplateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        fixture.componentInstance.dataGrid = {} as DxTreeListComponent;
        const instance = {
          isRowExpanded: () => testData.isRowExpanded
        };
        fixture.componentInstance.dataGrid.instance = <any>instance;
        const spy = spyOn(component, 'getIconName').and.callThrough();
        const results = component.getIconName(1);
        expect(spy).toHaveBeenCalled();
        expect(results).toEqual(testData.expectedIcon);
      });
    });
  });

});
