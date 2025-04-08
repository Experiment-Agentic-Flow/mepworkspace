import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ElementRef } from '@angular/core';
import { MEPLaborCustomTooltipDirective } from './mep-labor-custom-toolip.directive';
import { LaborDecimalConversion } from '@hcworkspace/shared/utilities/labor';
import { By } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';

@Component({
  template: `
    <div 
      mepLaborCustomTooltip
      [laborValue]="laborValue"
      [laborUnitPath]="laborUnitPath"
      [rowData]="rowData">
      Test Content
    </div>
  `
})
class TestHostComponent {
  laborValue: string | undefined;
  laborUnitPath: string | undefined;
  rowData: any;
}

describe('MEPLaborCustomTooltipDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;
  let directiveElement: ElementRef;
  let laborDecimalConversionSpy;

  beforeEach(async () => {
    laborDecimalConversionSpy = MockService(LaborDecimalConversion);
    spyOnAllFunctions(laborDecimalConversionSpy);
    laborDecimalConversionSpy.getLaborCustomToolTip.mockImplementation((laborValue, laborUnit) => {
      return `${laborValue} formatted for ${laborUnit}`;
    });

    await TestBed.configureTestingModule({
      declarations: [TestHostComponent, MEPLaborCustomTooltipDirective],
      providers: [
        { provide: LaborDecimalConversion, useValue: laborDecimalConversionSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    directiveElement = fixture.debugElement.query(By.directive(MEPLaborCustomTooltipDirective));
  });

  it('should create the directive', () => {
    const directive = fixture.debugElement.query(By.directive(MEPLaborCustomTooltipDirective));
    expect(directive).toBeTruthy();
  });

  it('should not set tooltip when laborValue is null or undefined', () => {
    component.laborValue = undefined;
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBeNull();
    expect(laborDecimalConversionSpy.getLaborCustomToolTip).not.toHaveBeenCalled();
  });

  it('should set tooltip with only decimal format when labor value is 0', () => {
    component.laborValue = '0';
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBe('0.000');
    expect(laborDecimalConversionSpy.getLaborCustomToolTip).not.toHaveBeenCalled();
  });

  it('should set tooltip with only decimal format when laborUnitPath is not provided', () => {
    component.laborValue = '10.5';
    component.laborUnitPath = undefined;
    component.rowData = { someProperty: 2 };
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.500');
    expect(laborDecimalConversionSpy.getLaborCustomToolTip).not.toHaveBeenCalled();
  });

  it('should set tooltip with only decimal format when rowData is not provided', () => {
    component.laborValue = '10.5';
    component.laborUnitPath = 'laborQuantity';
    component.rowData = undefined;
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.500');
    expect(laborDecimalConversionSpy.getLaborCustomToolTip).not.toHaveBeenCalled();
  });

  it('should use laborDecimalConversion when all inputs are provided and valid', () => {
    component.laborValue = '10.5';
    component.laborUnitPath = 'laborQuantity';
    component.rowData = { laborQuantity: 2 };
    fixture.detectChanges();

    expect(laborDecimalConversionSpy.getLaborCustomToolTip).toHaveBeenCalledWith(10.5, 2);
    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.5 formatted for 2');
  });

  it('should handle nested paths in laborUnitPath', () => {
    component.laborValue = '10.5';
    component.laborUnitPath = 'itemProps.laborQuantity';
    component.rowData = {
      itemProps: {
        laborQuantity: 3
      }
    };
    fixture.detectChanges();

    expect(laborDecimalConversionSpy.getLaborCustomToolTip).toHaveBeenCalledWith(10.5, 3);
    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.5 formatted for 3');
  });

  it('should handle missing nested property and use decimal format instead', () => {
    component.laborValue = '10.5';
    component.laborUnitPath = 'itemProps.missingProperty';
    component.rowData = {
      itemProps: {}
    };
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.500');
    expect(laborDecimalConversionSpy.getLaborCustomToolTip).not.toHaveBeenCalled();
  });

  it('should update tooltip when inputs change', () => {
    component.laborValue = '10.5';
    component.laborUnitPath = 'laborQuantity';
    component.rowData = { laborQuantity: 2 };
    fixture.detectChanges();

    expect(laborDecimalConversionSpy.getLaborCustomToolTip).toHaveBeenCalledWith(10.5, 2);
    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.5 formatted for 2');

    component.laborValue = '20.25';
    component.rowData = { laborQuantity: 4 };
    fixture.detectChanges();

    expect(laborDecimalConversionSpy.getLaborCustomToolTip).toHaveBeenCalledWith(20.25, 4);
    expect(directiveElement.nativeElement.getAttribute('title')).toBe('20.25 formatted for 4');
  });
});