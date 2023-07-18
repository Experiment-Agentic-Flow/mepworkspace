import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuotesAndOrdersStatusCellTemplateComponent } from './quotes-and-orders-status-cell-template.component';
import { Directive, Input } from '@angular/core';

describe('QuotesAndOrdersStatusCellTemplateComponent', () => {
  let component: QuotesAndOrdersStatusCellTemplateComponent;
  let fixture: ComponentFixture<QuotesAndOrdersStatusCellTemplateComponent>;

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuotesAndOrdersStatusCellTemplateComponent, DxTemplateStubDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(QuotesAndOrdersStatusCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const columnMockData = [
    {
      value: 'Approved',
      expectedClass: 'quotes-orders-approved',
    },
    {
      value: 'Pending',
      expectedClass: 'quotes-orders-pending',
    },
    {
      value: 'Canceled',
      expectedClass: 'quotes-orders-canceled',
    },
    {
      value: 'Declined',
      expectedClass: 'quotes-orders-declined',
    }
  ];

  describe('getStatusColorClass', () => {
    columnMockData.forEach((testData) => {
      it(`should get the class for value : ${testData.value}`, () => {
        const fixture = TestBed.createComponent(QuotesAndOrdersStatusCellTemplateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.value);
        expect(result).toEqual(testData.expectedClass);
      });
    });
  });

});
