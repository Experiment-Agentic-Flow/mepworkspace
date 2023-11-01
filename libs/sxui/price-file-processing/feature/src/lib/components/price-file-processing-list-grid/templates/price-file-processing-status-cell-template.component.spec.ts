import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PriceFileProcessingStatusCellTemplateComponent } from './price-file-processing-status-cell-template.component';
import { Directive, Input } from '@angular/core';

describe('PriceFileProcessingStatusCellTemplateComponent', () => {
  let component: PriceFileProcessingStatusCellTemplateComponent;
  let fixture: ComponentFixture<PriceFileProcessingStatusCellTemplateComponent>;
  const columnMockData = [
    {
      value: 'Failed',
      percentage: 0,
      expectedClass: 'price-file-processing-failed',
    },
    {
      value: 'Completed',
      percentage: 50,
      expectedClass: 'price-file-processing-warning',
    },
    {
      value: 'Completed',
      percentage: 100,
      expectedClass: 'price-file-processing-completed',
    }
  ];

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PriceFileProcessingStatusCellTemplateComponent, DxTemplateStubDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceFileProcessingStatusCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getStatusColorClass', () => {
    columnMockData.forEach((testData) => {
      it(`should get the class for value : ${testData.value}`, () => {
        const fixture = TestBed.createComponent(PriceFileProcessingStatusCellTemplateComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.value, testData.percentage);
        expect(result).toEqual(testData.expectedClass);
      });
    });
  });
});
