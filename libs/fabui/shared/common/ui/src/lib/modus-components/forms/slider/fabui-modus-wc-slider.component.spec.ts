jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-slider',
    standalone: true,
    template: '',
  })
  class ModusWcSlider {
    @Input() customClass?: string;
    @Input() disabled = false;
    @Input() inputId?: string;
    @Input() inputTabIndex?: number;
    @Input() label?: string;
    @Input() max?: number;
    @Input() min?: number;
    @Input() name?: string;
    @Input() required = false;
    @Input() size?: string;
    @Input() step?: number;
    @Input() value = 0;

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

  return { ModusWcSlider, ModusWcInputLabel, ModusWcInputFeedback };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcSlider } from './fabui-modus-wc-slider.component';

describe('FabuiModusWcSlider', () => {
  let fixture: ComponentFixture<FabuiModusWcSlider>;
  let component: FabuiModusWcSlider;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcSlider],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcSlider);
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

  it('should set currentValue when writeValue is called with a number', () => {
    component.writeValue(42);

    expect(component.currentValue).toBe(42);
  });

  it('should set currentValue to 0 when writeValue is called with 0', () => {
    component.writeValue(0);

    expect(component.currentValue).toBe(0);
  });

  it('should set currentValue to 0 when writeValue is called with null', () => {
    component.writeValue(null);

    expect(component.currentValue).toBe(0);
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
      new CustomEvent('inputChange', { detail: { target: { value: '75' } } })
    );

    expect(onChange).toHaveBeenCalledWith(75);
  });

  it('should call registered onTouched when input blurs', () => {
    const onTouched = jest.fn();
    component.registerOnTouched(onTouched);

    component.onInputBlur();

    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------------------------
  // onInputChange — number extraction paths
  // ---------------------------------------------------------------------------

  it('should extract number from CustomEvent detail.target.value string', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { value: '50' } } })
    );

    expect(component.currentValue).toBe(50);
    expect(onChange).toHaveBeenCalledWith(50);
  });

  it('should extract number from CustomEvent composedPath when detail has no target', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: '30' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(30);
  });

  it('should skip non-string composedPath nodes and use first parseable string', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: null }, { value: '20' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(20);
  });

  it('should fall through to composedPath when CustomEvent detail is null', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: null });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: '99' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(99);
  });

  it('should extract number from plain Event target.value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', {
      configurable: true,
      value: { value: '60' },
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(60);
  });

  it('should return 0 when no value path resolves', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', { configurable: true, value: null });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(0);
  });

  it('should return 0 when event.target.value is non-numeric', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', { configurable: true, value: { value: 'not-a-number' } });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(0);
  });

  it('should call default onTouched no-op when no callback is registered', () => {
    expect(() => component.onInputBlur()).not.toThrow();
  });

  // ---------------------------------------------------------------------------
  // valueChange output
  // ---------------------------------------------------------------------------

  it('should emit valueChange with the numeric value on input change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { value: '80' } } })
    );

    expect(emitSpy).toHaveBeenCalledWith(80);
  });

  it('should emit valueChange with 0 when no value path resolves', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', { configurable: true, value: null });

    component.onInputChange(event);

    expect(emitSpy).toHaveBeenCalledWith(0);
  });

  // ---------------------------------------------------------------------------
  // ControlValueAccessor — NG_VALUE_ACCESSOR token
  // ---------------------------------------------------------------------------

  it('should register itself as ControlValueAccessor via NG_VALUE_ACCESSOR token', () => {
    const accessor = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

    expect(accessor).toBeTruthy();
  });
});
