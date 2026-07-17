jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-date',
    standalone: true,
    template: '',
  })
  class ModusWcDate {
    @Input() bordered?: boolean;
    @Input() customClass?: string;
    @Input() disabled = false;
    @Input() feedback?: unknown;
    @Input() format?: string;
    @Input() inputId?: string;
    @Input() inputTabIndex?: number;
    @Input() label?: string;
    @Input() max?: string;
    @Input() min?: string;
    @Input() name?: string;
    @Input() readOnly = false;
    @Input() required = false;
    @Input() showWeekNumbers?: boolean;
    @Input() size?: string;
    @Input() value = '';
    @Input() weekStartDay?: string;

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

  return { ModusWcDate, ModusWcInputLabel, ModusWcInputFeedback };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcDate } from './fabui-modus-wc-date.component';

describe('FabuiModusWcDate', () => {
  let fixture: ComponentFixture<FabuiModusWcDate>;
  let component: FabuiModusWcDate;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcDate],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcDate);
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
    component.writeValue('2024-06-15');

    expect(component.currentValue).toBe('2024-06-15');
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

    component.onInputChange(new CustomEvent('inputChange', { detail: '2024-01-01' }));
    component.onInputBlur();

    expect(onChange).toHaveBeenCalledWith('2024-01-01');
  });

  it('should call registered onTouched when input blurs', () => {
    const onTouched = jest.fn();
    component.registerOnTouched(onTouched);

    component.onInputBlur();

    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------------------------
  // onInputChange — ISO value extraction paths
  // ---------------------------------------------------------------------------

  it('should extract ISO value from CustomEvent with string detail', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: '2025-12-31' }));
    expect(component.currentValue).toBe('');
    component.onInputBlur();

    expect(component.currentValue).toBe('2025-12-31');
    expect(onChange).toHaveBeenCalledWith('2025-12-31');
  });

  it('should extract ISO value from CustomEvent with detail.target.value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: { target: { value: '2025-03-10' } } }));
    component.onInputBlur();

    expect(onChange).toHaveBeenCalledWith('2025-03-10');
  });

  it('should extract ISO value from CustomEvent composedPath nodes', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: '2025-07-04' }],
    });

    component.onInputChange(event);
    component.onInputBlur();

    expect(onChange).toHaveBeenCalledWith('2025-07-04');
  });

  it('should return empty string from CustomEvent when composedPath yields no string values', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: {} });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: 42 }, { value: '2025-08-20' }],
    });

    component.onInputChange(event);
    component.onInputBlur();

    // First node has a non-string value (skipped), second has a string
    expect(onChange).toHaveBeenCalledWith('2025-08-20');
  });

  it('should fall through to composedPath when CustomEvent detail is null', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new CustomEvent('inputChange', { detail: null });
    Object.defineProperty(event, 'composedPath', {
      configurable: true,
      value: () => [{ value: '2025-11-11' }],
    });

    component.onInputChange(event);
    component.onInputBlur();

    expect(onChange).toHaveBeenCalledWith('2025-11-11');
  });

  it('should extract ISO value from plain Event target.value when composedPath is empty', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', {
      configurable: true,
      value: { value: '2025-09-01' },
    });

    component.onInputChange(event);
    component.onInputBlur();

    expect(onChange).toHaveBeenCalledWith('2025-09-01');
  });

  it('should call default onTouched no-op when no callback is registered', () => {
    // Verify the default () => undefined does not throw
    expect(() => component.onInputBlur()).not.toThrow();
  });

  it('should return empty string when no value path resolves', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.writeValue('2025-10-10');

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', { configurable: true, value: null });

    component.onInputChange(event);
    component.onInputBlur();

    expect(onChange).not.toHaveBeenCalled();
    expect(component.currentValue).toBe('2025-10-10');
  });

  // ---------------------------------------------------------------------------
  // valueChange output
  // ---------------------------------------------------------------------------

  it('should emit valueChange with ISO string on blur after input change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(new CustomEvent('inputChange', { detail: '2026-04-27' }));
    expect(emitSpy).not.toHaveBeenCalled();
    component.onInputBlur();

    expect(emitSpy).toHaveBeenCalledWith('2026-04-27');
  });

  it('should not emit onChange before blur for non-empty inputChange values', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: '2026-04-27' }));

    expect(onChange).not.toHaveBeenCalled();

    component.onInputBlur();

    expect(onChange).toHaveBeenCalledWith('2026-04-27');
  });

  it('should keep currentValue unchanged while typing partial date before blur', () => {
    component.writeValue('');

    component.onInputChange(new CustomEvent('inputChange', { detail: '202-04-01' }));

    expect(component.currentValue).toBe('');
  });

  it('should suppress valueChange when detail is empty from incomplete or invalid typing', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.writeValue('2026-04-27');

    component.onInputChange(new CustomEvent('inputChange', { detail: '' }));
    component.onInputBlur();

    expect(emitSpy).not.toHaveBeenCalled();
    expect(component.currentValue).toBe('2026-04-27');
  });

  it('should emit empty string on blur when input was explicitly cleared', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.writeValue('2026-04-27');

    component.onInputChange(
      new CustomEvent('inputChange', {
        detail: { inputType: 'deleteContentBackward', target: { value: '' } },
      })
    );
    component.onInputBlur();

    expect(emitSpy).toHaveBeenCalledWith('');
    expect(onChange).toHaveBeenCalledWith('');
    expect(component.currentValue).toBe('');
  });

  // ---------------------------------------------------------------------------
  // format input fallback / locale behavior
  // ---------------------------------------------------------------------------

  it('should pass explicit format input through to modus-wc-date regardless of navigator.language', () => {
    const languageSpy = jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');

    fixture.componentRef.setInput('format', 'yyyy-mm-dd');
    fixture.detectChanges();

    const modusDate = fixture.debugElement.query(By.css('modus-wc-date')).componentInstance as {
      format?: string;
    };

    expect(modusDate.format).toBe('yyyy-mm-dd');
    languageSpy.mockRestore();
  });

  it('should default to mm/dd/yyyy when format is undefined and navigator.language is en-US', () => {
    const languageSpy = jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-US');

    fixture.componentRef.setInput('format', undefined);
    fixture.detectChanges();

    const modusDate = fixture.debugElement.query(By.css('modus-wc-date')).componentInstance as {
      format?: string;
    };

    expect(modusDate.format).toBe('mm/dd/yyyy');
    languageSpy.mockRestore();
  });

  it('should default to dd/mm/yyyy when format is undefined and navigator.language is not en-US', () => {
    const languageSpy = jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');

    fixture.componentRef.setInput('format', undefined);
    fixture.detectChanges();

    const modusDate = fixture.debugElement.query(By.css('modus-wc-date')).componentInstance as {
      format?: string;
    };

    expect(modusDate.format).toBe('dd/mm/yyyy');
    languageSpy.mockRestore();
  });
});
