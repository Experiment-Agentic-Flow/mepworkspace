import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-date',
    standalone: true,
    template: '',
  })
  class ModusWcDate {
    @Input() label = '';
    @Input() name = '';
    @Input() inputId = '';
    @Input() value = '';
    @Input() format = '';
    @Input() min?: string;
    @Input() max?: string;
    @Input() required = false;
    @Input() disabled = false;
    @Input() readOnly = false;

    @Output() inputChange = new EventEmitter<CustomEvent<InputEvent> | Event>();
    @Output() inputBlur = new EventEmitter<void>();
  }

  return { ModusWcDate };
});

import { FabDatePickerComponent } from './fab-date-picker.component';

describe('FabDatePickerComponent', () => {
  let fixture: ComponentFixture<FabDatePickerComponent>;
  let component: FabDatePickerComponent;

  const setInput = <T>(name: string, value: T): void => {
    fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabDatePickerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FabDatePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should resolve explicit format when provided', () => {
    setInput('format', 'yyyy-mm-dd');

    expect(component.resolvedFormat()).toBe('yyyy-mm-dd');
  });

  it('should resolve format from locale when no explicit format is provided', () => {
    const languageDescriptor = Object.getOwnPropertyDescriptor(window.navigator, 'language');

    Object.defineProperty(window.navigator, 'language', {
      configurable: true,
      value: 'en-US',
    });
    expect(component.resolvedFormat()).toBe('mm-dd-yyyy');

    Object.defineProperty(window.navigator, 'language', {
      configurable: true,
      value: 'en-GB',
    });
    expect(component.resolvedFormat()).toBe('dd-mm-yyyy');

    if (languageDescriptor) {
      Object.defineProperty(window.navigator, 'language', languageDescriptor);
    }
  });

  it('should write and format incoming value', () => {
    setInput('format', 'dd-mm-yyyy');

    component.writeValue(new Date(2024, 0, 5));

    expect(component.displayValue).toBe('05-01-2024');
  });

  it('should return formatted picker value and undefined for null', () => {
    setInput('format', 'yyyy-mm-dd');

    expect(component.toPickerValue(new Date(2024, 10, 3))).toBe('2024-11-03');
    expect(component.toPickerValue(null)).toBeUndefined();
  });

  it('should set disabled state via ControlValueAccessor', () => {
    component.setDisabledState(true);
    expect(component.disabled).toBe(true);

    component.setDisabledState(false);
    expect(component.disabled).toBe(false);
  });

  it('should commit parsed yyyy-mm-dd value from string detail', () => {
    setInput('format', 'yyyy-mm-dd');
    const onChange = jest.fn();
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.registerOnChange(onChange);
    component.onInputChange(new CustomEvent('inputChange', { detail: '2024-02-29' }));

    expect(component.displayValue).toBe('2024-02-29');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 1, 29));
    expect(emitSpy).toHaveBeenCalledWith(new Date(2024, 1, 29));
  });

  it('should parse mm-dd-yyyy and dd/mm/yyyy formats', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    // modus-wc-date always emits ISO (yyyy-mm-dd) regardless of display format
    setInput('format', 'mm-dd-yyyy');
    component.onInputChange(new CustomEvent('inputChange', { detail: '2024-12-31' }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 11, 31));

    setInput('format', 'dd/mm/yyyy');
    component.onInputChange(new CustomEvent('inputChange', { detail: '2024-12-31' }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 11, 31));
  });

  it('should parse mmm dd, yyyy and reject invalid date text', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    // modus-wc-date always emits ISO (yyyy-mm-dd) even when display format is mmm dd, yyyy
    setInput('format', 'mmm dd, yyyy');
    component.onInputChange(new CustomEvent('inputChange', { detail: '2024-02-20' }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 1, 20));

    component.onInputChange(new CustomEvent('inputChange', { detail: 'not-a-date' }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should reject unknown non-empty format and commit null on blur', () => {
    const onChange = jest.fn();
    const onTouched = jest.fn();

    component.registerOnChange(onChange);
    component.registerOnTouched(onTouched);

    // Non-ISO text cannot be parsed and should flag invalid input
    setInput('format', 'unsupported-format');
    component.onInputChange(new CustomEvent('inputChange', { detail: 'Feb 10, 2024' }));

    expect(onChange).not.toHaveBeenCalled();

    component.onInputBlur();

    expect(onChange).toHaveBeenCalledWith(null);
    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  it('should commit null for empty values without setting invalid typed input', () => {
    const onChange = jest.fn();
    const onTouched = jest.fn();

    component.registerOnChange(onChange);
    component.registerOnTouched(onTouched);

    component.onInputChange(new CustomEvent('inputChange', { detail: '   ' }));
    component.onInputBlur();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(null);
    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  it('should update reactive form control state when committing value', () => {
    const control = new FormControl<Date | null>(null);
    const setValueSpy = jest.spyOn(control, 'setValue');
    const markAsDirtySpy = jest.spyOn(control, 'markAsDirty');
    const markAsTouchedSpy = jest.spyOn(control, 'markAsTouched');

    setInput('formControl', control);
    setInput('format', 'yyyy/mm/dd');

    component.onInputChange(new CustomEvent('inputChange', { detail: '2024/01/15' }));
    component.onInputBlur();

    expect(setValueSpy).toHaveBeenCalledWith(new Date(2024, 0, 15), { emitEvent: false });
    expect(markAsDirtySpy).toHaveBeenCalledTimes(1);
    expect(markAsTouchedSpy).toHaveBeenCalledTimes(1);
  });

  it('should read value from detail.target and detail.currentTarget', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);
    setInput('format', 'yyyy-mm-dd');

    component.onInputChange(
      new CustomEvent('inputChange', {
        detail: { target: { value: '2024-03-10' } },
      })
    );
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 2, 10));

    component.onInputChange(
      new CustomEvent('inputChange', {
        detail: { currentTarget: { value: '2024-03-11' } },
      })
    );
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 2, 11));
  });

  it('should read value from detail.composedPath and event.composedPath', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);
    setInput('format', 'yyyy-mm-dd');

    const detailPathEvent = new CustomEvent('inputChange', {
      detail: {
        composedPath: () => [{ value: '2024-03-12' }],
      },
    });
    component.onInputChange(detailPathEvent);
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 2, 12));

    const eventPathEvent = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(eventPathEvent, 'composedPath', {
      configurable: true,
      value: () => [{ value: '2024-03-13' }],
    });
    component.onInputChange(eventPathEvent);
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 2, 13));
  });

  it('should read value from non-custom event paths, target and currentTarget', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);
    setInput('format', 'yyyy-mm-dd');

    const pathEvent = new Event('inputChange');
    Object.defineProperty(pathEvent, 'composedPath', {
      configurable: true,
      value: () => [{ value: '2024-03-14' }],
    });
    component.onInputChange(pathEvent);
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 2, 14));

    const targetEvent = new Event('inputChange');
    Object.defineProperty(targetEvent, 'composedPath', {
      configurable: true,
      value: () => [],
    });
    Object.defineProperty(targetEvent, 'target', {
      configurable: true,
      value: { value: '2024-03-15' },
    });
    component.onInputChange(targetEvent);
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 2, 15));

    const currentTargetEvent = new Event('inputChange');
    Object.defineProperty(currentTargetEvent, 'composedPath', {
      configurable: true,
      value: () => [],
    });
    Object.defineProperty(currentTargetEvent, 'target', {
      configurable: true,
      value: null,
    });
    Object.defineProperty(currentTargetEvent, 'currentTarget', {
      configurable: true,
      value: { value: '2024-03-16' },
    });
    component.onInputChange(currentTargetEvent);
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 2, 16));
  });

  it('should return null for invalid calendar values', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);
    setInput('format', 'yyyy-mm-dd');

    component.onInputChange(new CustomEvent('inputChange', { detail: '2024-13-01' }));
    expect(onChange).not.toHaveBeenCalled();

    component.onInputBlur();
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('should treat malformed numeric-format text as invalid typed input', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const malformedCases: Array<{ format: string; value: string }> = [
      { format: 'yyyy-mm-dd', value: '2024/2' },
      { format: 'mm-dd-yyyy', value: '12-2024' },
      { format: 'dd/mm/yyyy', value: '31/2024' },
    ];

    for (const testCase of malformedCases) {
      setInput('format', testCase.format);
      component.onInputChange(new CustomEvent('inputChange', { detail: testCase.value }));
      component.onInputBlur();
    }

    expect(onChange).toHaveBeenCalledTimes(malformedCases.length);
    expect(onChange).toHaveBeenNthCalledWith(1, null);
    expect(onChange).toHaveBeenNthCalledWith(2, null);
    expect(onChange).toHaveBeenNthCalledWith(3, null);
  });

  it('should return an empty extracted value when custom event detail is null', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: null });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{}, { value: 42 }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(null);
  });
});
