jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-number-input',
    standalone: true,
    template: '',
  })
  class ModusWcNumberInput {
    @Input() autoComplete?: string;
    @Input() bordered?: boolean;
    @Input() currencySymbol?: string;
    @Input() customClass?: string;
    @Input() disabled = false;
    @Input() feedback?: unknown;
    @Input() inputId?: string;
    @Input() inputTabIndex?: number;
    @Input() label?: string;
    @Input() max?: number;
    @Input() min?: number;
    @Input() name?: string;
    @Input() placeholder?: string;
    @Input() readOnly = false;
    @Input() required = false;
    @Input() size?: string;
    @Input() step?: number;
    @Input() type?: string;
    @Input() value = '';

    @Output() inputChange = new EventEmitter<CustomEvent<InputEvent> | Event>();
    @Output() inputBlur = new EventEmitter<void>();
  }

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-input-label',
    standalone: true,
    template: '',
  })
  class ModusWcInputLabel {}

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-input-feedback',
    standalone: true,
    template: '',
  })
  class ModusWcInputFeedback {}

  return { ModusWcNumberInput, ModusWcInputLabel, ModusWcInputFeedback };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcNumber } from './fabui-modus-wc-number.component';

describe('FabuiModusWcNumber', () => {
  let fixture: ComponentFixture<FabuiModusWcNumber>;
  let component: FabuiModusWcNumber;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcNumber],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcNumber);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ---------------------------------------------------------------------------
  // Creation
  // ---------------------------------------------------------------------------

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // ControlValueAccessor — writeValue
  // ---------------------------------------------------------------------------

  it('should set currentValue when writeValue is called with a string', () => {
    component.writeValue('42');

    expect(component.currentValue).toBe('42');
  });

  it('should coerce a number to string when writeValue is called with a number', () => {
    component.writeValue(99);

    expect(component.currentValue).toBe('99');
  });

  it('should set currentValue to empty string when writeValue is called with null', () => {
    component.writeValue(null);

    expect(component.currentValue).toBe('');
  });

  // ---------------------------------------------------------------------------
  // ControlValueAccessor — setDisabledState
  // ---------------------------------------------------------------------------

  it('should set isDisabled to true when setDisabledState is called with true', () => {
    component.setDisabledState(true);

    expect(component.isDisabled).toBe(true);
  });

  it('should set isDisabled to false when setDisabledState is called with false', () => {
    component.setDisabledState(true);
    component.setDisabledState(false);

    expect(component.isDisabled).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // ControlValueAccessor — registerOnChange / registerOnTouched
  // ---------------------------------------------------------------------------

  it('should call registered onChange when value changes', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { value: '10' } } })
    );

    expect(onChange).toHaveBeenCalledWith('10');
  });

  it('should call registered onTouched when input blurs', () => {
    const onTouched = jest.fn();
    component.registerOnTouched(onTouched);

    component.onInputBlur();

    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------------------------
  // onInputChange — string value extraction paths
  // ---------------------------------------------------------------------------

  it('should extract value from CustomEvent detail.target.value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { value: '25' } } })
    );

    expect(component.currentValue).toBe('25');
    expect(onChange).toHaveBeenCalledWith('25');
  });

  it('should extract value from CustomEvent composedPath when detail has no target', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: '7' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('7');
  });

  it('should skip non-string composedPath nodes and use first string value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: 42 }, { value: '100' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('100');
  });

  it('should fall through to composedPath when CustomEvent detail is null', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: null });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: '5' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('5');
  });

  it('should extract value from plain Event target.value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', {
      configurable: true,
      value: { value: '3' },
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('3');
  });

  it('should return empty string when no value path resolves', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', { configurable: true, value: null });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('');
  });

  it('should call default onTouched no-op when no callback is registered', () => {
    expect(() => component.onInputBlur()).not.toThrow();
  });

  // ---------------------------------------------------------------------------
  // valueChange output
  // ---------------------------------------------------------------------------

  it('should emit valueChange with string value on input change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { value: '99' } } })
    );

    expect(emitSpy).toHaveBeenCalledWith('99');
  });

  it('should emit valueChange with empty string when no value resolves', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', { configurable: true, value: null });

    component.onInputChange(event);

    expect(emitSpy).toHaveBeenCalledWith('');
  });
});
