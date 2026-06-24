jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-textarea',
    standalone: true,
    template: '',
  })
  class ModusWcTextarea {
    @Input() autoCorrect?: string;
    @Input() bordered?: boolean;
    @Input() customClass?: string;
    @Input() disabled = false;
    @Input() enterkeyhint?: string;
    @Input() feedback?: unknown;
    @Input() inputId?: string;
    @Input() inputTabIndex?: number;
    @Input() label?: string;
    @Input() maxLength?: number;
    @Input() minLength?: number;
    @Input() name?: string;
    @Input() placeholder?: string;
    @Input() readonly = false;
    @Input() required = false;
    @Input() rows?: number;
    @Input() size?: string;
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

  return { ModusWcTextarea, ModusWcInputLabel, ModusWcInputFeedback };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcTextarea } from './fabui-modus-wc-textarea.component';

describe('FabuiModusWcTextarea', () => {
  let fixture: ComponentFixture<FabuiModusWcTextarea>;
  let component: FabuiModusWcTextarea;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcTextarea],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcTextarea);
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
    component.writeValue('some notes');

    expect(component.currentValue).toBe('some notes');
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
      new CustomEvent('inputChange', { detail: { target: { value: 'line one\nline two' } } })
    );

    expect(onChange).toHaveBeenCalledWith('line one\nline two');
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
      new CustomEvent('inputChange', { detail: { target: { value: 'text content' } } })
    );

    expect(component.currentValue).toBe('text content');
    expect(onChange).toHaveBeenCalledWith('text content');
  });

  it('should extract value from CustomEvent composedPath when detail has no target', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: 'from path' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('from path');
  });

  it('should skip non-string composedPath nodes and use first string value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: true }, { value: 'valid' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('valid');
  });

  it('should fall through to composedPath when CustomEvent detail is null', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: null });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: 'fallback' }],
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('fallback');
  });

  it('should extract value from plain Event target.value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', {
      configurable: true,
      value: { value: 'plain event text' },
    });

    component.onInputChange(event);

    expect(onChange).toHaveBeenCalledWith('plain event text');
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

  it('should emit valueChange with the typed string on input change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(
      new CustomEvent('inputChange', { detail: { target: { value: 'my notes' } } })
    );

    expect(emitSpy).toHaveBeenCalledWith('my notes');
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
