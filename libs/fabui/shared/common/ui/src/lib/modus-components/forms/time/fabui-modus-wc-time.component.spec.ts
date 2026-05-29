jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-time-input',
    standalone: true,
    template: '',
  })
  class ModusWcTimeInput {
    @Input() autoComplete?: string;
    @Input() bordered?: boolean;
    @Input() customClass?: string;
    @Input() datalistId?: string;
    @Input() datalistOptions: string[] = [];
    @Input() disabled = false;
    @Input() feedback?: unknown;
    @Input() inputId?: string;
    @Input() inputTabIndex?: number;
    @Input() label?: string;
    @Input() max?: string;
    @Input() min?: string;
    @Input() name?: string;
    @Input() readOnly = false;
    @Input() required = false;
    @Input() showSeconds?: boolean;
    @Input() size?: string;
    @Input() step?: number;
    @Input() value = '';

    @Output() inputChange = new EventEmitter<CustomEvent<Event> | Event>();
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

  return { ModusWcTimeInput, ModusWcInputLabel, ModusWcInputFeedback };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcTime } from './fabui-modus-wc-time.component';

describe('FabuiModusWcTime', () => {
  let fixture: ComponentFixture<FabuiModusWcTime>;
  let component: FabuiModusWcTime;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcTime],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcTime);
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

  it('should set currentValue when writeValue is called with a time string', () => {
    component.writeValue('14:30');

    expect(component.currentValue).toBe('14:30');
  });

  it('should set currentValue when writeValue is called with a time string including seconds', () => {
    component.writeValue('09:05:30');

    expect(component.currentValue).toBe('09:05:30');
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
      new CustomEvent('inputChange', { detail: { target: { value: '08:00' } } })
    );

    expect(onChange).toHaveBeenCalledWith('08:00');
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

  it('should extract time value from CustomEvent detail.target.value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { value: '23:59' } } })
    );

    expect(component.currentValue).toBe('23:59');
    expect(onChange).toHaveBeenCalledWith('23:59');
  });

  it('should extract time value from CustomEvent composedPath when detail has no target', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: '12:00' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('12:00');
  });

  it('should skip non-string composedPath nodes and use first string value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: null }, { value: '06:30' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('06:30');
  });

  it('should fall through to composedPath when CustomEvent detail is null', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: null });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: '15:45' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('15:45');
  });

  it('should extract time value from plain Event target.value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', {
      configurable: true,
      value: { value: '18:00' },
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('18:00');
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

  it('should emit valueChange with time string on input change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { value: '10:30' } } })
    );

    expect(emitSpy).toHaveBeenCalledWith('10:30');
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
