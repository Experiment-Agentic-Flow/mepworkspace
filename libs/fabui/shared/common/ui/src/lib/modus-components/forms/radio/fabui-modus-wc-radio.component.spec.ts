jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-radio',
    standalone: true,
    template: '',
  })
  class ModusWcRadio {
    @Input() customClass?: string;
    @Input() disabled = false;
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

  return { ModusWcRadio, ModusWcInputLabel, ModusWcInputFeedback };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcRadio } from './fabui-modus-wc-radio.component';

describe('FabuiModusWcRadio', () => {
  let fixture: ComponentFixture<FabuiModusWcRadio>;
  let component: FabuiModusWcRadio;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcRadio],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcRadio);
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
  // Inputs — disabled
  // ---------------------------------------------------------------------------

  it('should disable the underlying radio when radioDisabled input is true', () => {
    fixture.componentRef.setInput('radioDisabled', true);
    fixture.detectChanges();

    const radio = fixture.debugElement.query(By.css('modus-wc-radio'));
    expect(radio.componentInstance.disabled).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // ControlValueAccessor — registerOnChange / registerOnTouched
  // ---------------------------------------------------------------------------

  it('should call registered onChange when value changes', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { checked: true } } })
    );

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('should call registered onTouched when input blurs', () => {
    const onTouched = jest.fn();
    component.registerOnTouched(onTouched);

    component.onInputBlur();

    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------------------------
  // onInputChange — checked value extraction paths
  // ---------------------------------------------------------------------------

  it('should extract checked=true from CustomEvent detail.target.checked', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { checked: true } } })
    );

    expect(component.currentValue).toBe(true);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('should extract checked=false from CustomEvent detail.target.checked', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);
    component.writeValue(true);

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { checked: false } } })
    );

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

  it('should skip non-boolean composedPath nodes and use first boolean checked', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ checked: 'yes' }, { checked: true }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('should fall through to composedPath when CustomEvent detail is null', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: null });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ checked: true }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('should extract checked from plain Event target.checked', () => {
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
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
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

  it('should emit valueChange with true on input change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { checked: true } } })
    );

    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('should emit valueChange with false on input change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { checked: false } } })
    );

    expect(emitSpy).toHaveBeenCalledWith(false);
  });

  // ---------------------------------------------------------------------------
  // ControlValueAccessor — NG_VALUE_ACCESSOR token
  // ---------------------------------------------------------------------------

  it('should register itself as ControlValueAccessor via NG_VALUE_ACCESSOR token', () => {
    const accessor = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);

    expect(accessor).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // Group mode (radioValue)
  // ---------------------------------------------------------------------------

  describe('group mode', () => {
    it('should set currentValue to true when writeValue matches radioValue', () => {
      fixture.componentRef.setInput('radioValue', 'option-a');
      fixture.detectChanges();

      component.writeValue('option-a');

      expect(component.currentValue).toBe(true);
    });

    it('should set currentValue to false when writeValue does not match radioValue', () => {
      fixture.componentRef.setInput('radioValue', 'option-a');
      fixture.detectChanges();

      component.writeValue('option-b');

      expect(component.currentValue).toBe(false);
    });

    it('should emit radioValue string and call onChange when checked in group mode', () => {
      fixture.componentRef.setInput('radioValue', 'option-a');
      fixture.detectChanges();
      const onChange = jest.fn();
      component.registerOnChange(onChange);

      component.onInputChange(
        new CustomEvent('inputChange', { detail: { target: { checked: true } } })
      );

      expect(onChange).toHaveBeenCalledWith('option-a');
      expect(component.currentValue).toBe(true);
    });

    it('should not call onChange when unchecked in group mode', () => {
      fixture.componentRef.setInput('radioValue', 'option-a');
      fixture.detectChanges();
      const onChange = jest.fn();
      component.registerOnChange(onChange);

      component.onInputChange(
        new CustomEvent('inputChange', { detail: { target: { checked: false } } })
      );

      expect(onChange).not.toHaveBeenCalled();
      expect(component.currentValue).toBe(false);
    });
  });
});
