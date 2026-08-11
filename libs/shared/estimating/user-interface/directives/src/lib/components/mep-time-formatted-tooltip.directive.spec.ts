import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ElementRef, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { MEPTimeFormattedTooltipDirective } from './mep-time-formatted-tooltip.directive';
import { ValueToTimeConverter } from '../services/value-to-time-converter';
import { By } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';

@Component({
  template: `
    <div
      mepTimeFormattedTooltip
      [cellValue]="cellValue"
      [unitPropertyPath]="unitPropertyPath"
      [gridRowData]="gridRowData"
      [useUnit]="useUnit"
    >
      Test Content
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestHostComponent {
  cellValue: string | undefined;
  unitPropertyPath: string | undefined;
  gridRowData: any;
  useUnit: boolean = true;
}

describe('MEPTimeFormattedTooltipDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;
  let directiveElement: ElementRef;
  let valueToTimeConverterSpy;

  beforeEach(() => {
    valueToTimeConverterSpy = MockService(ValueToTimeConverter);
    spyOnAllFunctions(valueToTimeConverterSpy);
    valueToTimeConverterSpy.formatValueToHoursAndMinutes.mockImplementation((cellValue, laborUnit) => {
      return `${cellValue} formatted for ${laborUnit}`;
    });

    TestBed.configureTestingModule({
      declarations: [TestHostComponent, MEPTimeFormattedTooltipDirective],
      providers: [{ provide: ValueToTimeConverter, useValue: valueToTimeConverterSpy }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    directiveElement = fixture.debugElement.query(By.directive(MEPTimeFormattedTooltipDirective));
  });

  it('should create the directive', () => {
    const directive = fixture.debugElement.query(By.directive(MEPTimeFormattedTooltipDirective));
    expect(directive).toBeTruthy();
  });

  it('should not set tooltip when cellValue is null or undefined', () => {
    component.cellValue = undefined;
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBeNull();
    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).not.toHaveBeenCalled();
  });

  it('should set tooltip with only decimal format when cell value is 0 and useUnit is true', () => {
    component.cellValue = '0';
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBe('0.000');
    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).not.toHaveBeenCalled();
  });

  it('should set tooltip with only decimal format when unitPropertyPath is not provided and useUnit', () => {
    component.cellValue = '10.5';
    component.unitPropertyPath = undefined;
    component.gridRowData = { someProperty: 2 };
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.500');
    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).not.toHaveBeenCalled();
  });

  it('should set tooltip with only decimal format when gridRowData is not provided and useUnit', () => {
    component.cellValue = '10.5';
    component.unitPropertyPath = 'laborQuantity';
    component.gridRowData = undefined;
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.500');
    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).not.toHaveBeenCalled();
  });

  it('should use formatValueToHoursAndMinutes-conversion function when all inputs are provided and valid', () => {
    component.cellValue = '10.5';
    component.unitPropertyPath = 'laborQuantity';
    component.gridRowData = { laborQuantity: 2 };
    component.useUnit = true;
    fixture.detectChanges();

    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).toHaveBeenCalledWith(10.5, 2, true);
    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.5 formatted for 2');
  });

  [null, undefined].forEach((unitTestValue) => {
    it(`should use formatValueToHoursAndMinutes-conversion function when all inputs are provided and valid but labor unit is ${unitTestValue}`, () => {
      component.cellValue = '10.5';
      component.unitPropertyPath = 'laborQuantity';
      component.gridRowData = { laborQuantity: unitTestValue };
      component.useUnit = true;
      fixture.detectChanges();

      expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).toHaveBeenCalledWith(10.5, 1, true);
      expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.5 formatted for 1');
    });
  });

  it('should handle nested paths in unitPropertyPath', () => {
    component.cellValue = '10.5';
    component.unitPropertyPath = 'itemProps.laborQuantity';
    component.gridRowData = {
      itemProps: {
        laborQuantity: 3,
      },
    };
    component.useUnit = true;
    fixture.detectChanges();

    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).toHaveBeenCalledWith(10.5, 3, true);
    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.5 formatted for 3');
  });

  it('should handle missing nested property and use decimal format instead', () => {
    component.cellValue = '10.5';
    component.unitPropertyPath = 'itemProps.missingProperty';
    component.gridRowData = {
      itemProps: {},
    };
    fixture.detectChanges();

    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.500');
    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).not.toHaveBeenCalled();
  });

  it('should update tooltip when inputs change', () => {
    component.cellValue = '10.5';
    component.unitPropertyPath = 'laborQuantity';
    component.gridRowData = { laborQuantity: 2 };
    component.useUnit = true;
    fixture.detectChanges();

    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).toHaveBeenCalledWith(10.5, 2, true);
    expect(directiveElement.nativeElement.getAttribute('title')).toBe('10.5 formatted for 2');

    component.cellValue = '20.25';
    component.gridRowData = { laborQuantity: 4 };
    component.useUnit = true;
    fixture.detectChanges();

    expect(valueToTimeConverterSpy.formatValueToHoursAndMinutes).toHaveBeenCalledWith(20.25, 4, true);
    expect(directiveElement.nativeElement.getAttribute('title')).toBe('20.25 formatted for 4');
  });
});
