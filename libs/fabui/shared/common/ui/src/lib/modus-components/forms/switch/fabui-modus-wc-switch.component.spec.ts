jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-switch',
    standalone: true,
    template: '',
  })
  class ModusWcSwitch {
    @Input() customClass?: string;
    @Input() disabled = false;
    @Input() indeterminate = false;
    @Input() inputId?: string;
    @Input() inputTabIndex?: number;
    @Input() label?: string;
    @Input() name?: string;
    @Input() required = false;
    @Input() size?: string;
    @Input() value = false;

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

  return { ModusWcSwitch, ModusWcInputLabel, ModusWcInputFeedback };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcSwitch } from './fabui-modus-wc-switch.component';

describe('FabuiModusWcSwitch', () => {
  let fixture: ComponentFixture<FabuiModusWcSwitch>;
  let component: FabuiModusWcSwitch;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcSwitch],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcSwitch);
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

  it('should set currentValue to true when writeValue is called with true', () => {
    component.writeValue(true);

    expect(component.currentValue).toBe(true);
  });

  it('should set currentValue to false when writeValue is called with false', () => {
    component.writeValue(true);
    component.writeValue(false);

    expect(component.currentValue).toBe(false);
  });

  it('should set currentValue to false when writeValue is called with null', () => {
    component.writeValue(null);

    expect(component.currentValue).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // value input
  // ---------------------------------------------------------------------------

  it('should leave currentValue unchanged when value input is not set', () => {
    expect(component.currentValue).toBe(false);
  });

  it('should sync currentValue when value input is set', () => {
    fixture.componentRef.setInput('value', true);
    fixture.detectChanges();

    expect(component.currentValue).toBe(true);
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

    component.onInputChange(new CustomEvent('inputChange', { detail: { target: { checked: true } } }));

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('should call registered onTouched when input blurs', () => {
    const onTouched = jest.fn();
    component.registerOnTouched(onTouched);

    component.onInputBlur();

    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------------------------
  // onInputChange — boolean checked extraction paths
  // ---------------------------------------------------------------------------

  it('should extract checked=true from CustomEvent detail.target.checked', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: { target: { checked: true } } }));

    expect(component.currentValue).toBe(true);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('should extract checked=false from CustomEvent detail.target.checked', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.writeValue(true);
    component.onInputChange(new CustomEvent('inputChange', { detail: { target: { checked: false } } }));

    expect(component.currentValue).toBe(false);
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('should extract checked from CustomEvent composedPath when detail has no target', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ checked: true }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('should skip non-boolean composedPath nodes and use first boolean', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ checked: undefined }, { checked: false }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('should fall through to event.target.checked for a plain Event', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'target', {
      configurable: true,
      value: { checked: true },
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('should return false when no checked path resolves', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'target', { configurable: true, value: null });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('should call default onTouched no-op when no callback is registered', () => {
    expect(() => component.onInputBlur()).not.toThrow();
  });

  // ---------------------------------------------------------------------------
  // valueChange output
  // ---------------------------------------------------------------------------

  it('should emit valueChange with true when switch is toggled on', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(new CustomEvent('inputChange', { detail: { target: { checked: true } } }));

    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('should emit valueChange with false when switch is toggled off', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    const event = new Event('inputChange');
    Object.defineProperty(event, 'target', { configurable: true, value: null });

    component.onInputChange(event);

    expect(emitSpy).toHaveBeenCalledWith(false);
  });

  // ---------------------------------------------------------------------------
  // ControlValueAccessor — NG_VALUE_ACCESSOR token
  // ---------------------------------------------------------------------------

  it('should register itself as ControlValueAccessor via NG_VALUE_ACCESSOR token', () => {
    const accessor = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

    expect(accessor).toBeTruthy();
  });
});
