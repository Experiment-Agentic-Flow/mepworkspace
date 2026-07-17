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
    @Output() keydown = new EventEmitter<KeyboardEvent>();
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

    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedValue = onChange.mock.calls[0][0] as string;
    expect(emittedValue).toMatch(/2024-01-01T.*Z$/);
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

    expect(component.currentValue).toMatch(/2025-12-31T.*Z$/);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toMatch(/2025-12-31T.*Z$/);
  });

  it('should extract ISO value from CustomEvent with detail.target.value', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: { target: { value: '2025-03-10' } } }));
    component.onInputBlur();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toMatch(/2025-03-10T.*Z$/);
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

    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedValue = onChange.mock.calls[0][0] as string;
    // Verify ISO 8601 UTC format, timezone-aware (date may shift by 1 day due to timezone)
    expect(emittedValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    // Verify the date is within 1 day of the input
    const parsed = new Date(emittedValue);
    const inputDate = new Date('2025-07-04');
    const timeDiff = Math.abs(parsed.getTime() - inputDate.getTime());
    expect(timeDiff).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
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

    // First node has a non-string value (skipped), second has a string -> converted to UTC
    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedValue = onChange.mock.calls[0][0] as string;
    // Verify ISO 8601 UTC format, timezone-aware
    expect(emittedValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const parsed = new Date(emittedValue);
    const inputDate = new Date('2025-08-20');
    const timeDiff = Math.abs(parsed.getTime() - inputDate.getTime());
    expect(timeDiff).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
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

    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedValue = onChange.mock.calls[0][0] as string;
    // Verify ISO 8601 UTC format, timezone-aware
    expect(emittedValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const parsed = new Date(emittedValue);
    const inputDate = new Date('2025-11-11');
    const timeDiff = Math.abs(parsed.getTime() - inputDate.getTime());
    expect(timeDiff).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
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

    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedValue = onChange.mock.calls[0][0] as string;
    // Verify ISO 8601 UTC format, timezone-aware
    expect(emittedValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const parsed = new Date(emittedValue);
    const inputDate = new Date('2025-09-01');
    const timeDiff = Math.abs(parsed.getTime() - inputDate.getTime());
    expect(timeDiff).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
  });

  it('should call default onTouched no-op when no callback is registered', () => {
    // Verify the default () => undefined does not throw
    expect(() => component.onInputBlur()).not.toThrow();
  });

  it('should return empty string when no value path resolves', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.writeValue('2025-10-10T00:00:00.000Z');

    const event = new Event('inputChange');
    Object.defineProperty(event, 'composedPath', { configurable: true, value: () => [] });
    Object.defineProperty(event, 'target', { configurable: true, value: null });

    component.onInputChange(event);
    component.onInputBlur();

    expect(onChange).not.toHaveBeenCalled();
    expect(component.currentValue).toBe('2025-10-10T00:00:00.000Z');
  });

  // ---------------------------------------------------------------------------
  // valueChange output
  // ---------------------------------------------------------------------------

  it('should emit valueChange with UTC datetime string on blur after input change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.onInputChange(new CustomEvent('inputChange', { detail: '2026-04-27' }));
    expect(emitSpy).not.toHaveBeenCalled();
    component.onInputBlur();

    expect(emitSpy).toHaveBeenCalledTimes(1);
    const emittedValue = emitSpy.mock.calls[0][0] as string;
    // Verify ISO 8601 UTC format, timezone-aware
    expect(emittedValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const parsed = new Date(emittedValue);
    const inputDate = new Date('2026-04-27');
    const timeDiff = Math.abs(parsed.getTime() - inputDate.getTime());
    expect(timeDiff).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
  });

  it('should not emit onChange before blur for non-empty inputChange values', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: '2026-04-27' }));

    expect(onChange).not.toHaveBeenCalled();

    component.onInputBlur();

    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedValue = onChange.mock.calls[0][0] as string;
    // Verify ISO 8601 UTC format, timezone-aware
    expect(emittedValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const parsed = new Date(emittedValue);
    const inputDate = new Date('2026-04-27');
    const timeDiff = Math.abs(parsed.getTime() - inputDate.getTime());
    expect(timeDiff).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
  });

  it('should keep currentValue unchanged while typing partial date before blur', () => {
    component.writeValue('');

    component.onInputChange(new CustomEvent('inputChange', { detail: '202-04-01' }));

    expect(component.currentValue).toBe('');
  });

  it('should suppress valueChange when detail is empty from incomplete or invalid typing', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.writeValue('2026-04-27T00:00:00.000Z');

    component.onInputChange(new CustomEvent('inputChange', { detail: '' }));
    component.onInputBlur();

    expect(emitSpy).not.toHaveBeenCalled();
    expect(component.currentValue).toBe('2026-04-27T00:00:00.000Z');
  });

  it('should emit empty string on blur when input was explicitly cleared', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.writeValue('2026-04-27T00:00:00.000Z');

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

  // ---------------------------------------------------------------------------
  // UTC conversion integration tests
  // ---------------------------------------------------------------------------

  it('should convert YYYY-MM-DD date string to ISO UTC datetime on blur', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: '2027-07-28' }));
    component.onInputBlur();

    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedValue = onChange.mock.calls[0][0] as string;
    // Verify ISO 8601 UTC format
    expect(emittedValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    // Verify date is within 1 day (timezone-aware)
    const parsed = new Date(emittedValue);
    const inputDate = new Date('2027-07-28');
    const timeDiff = Math.abs(parsed.getTime() - inputDate.getTime());
    expect(timeDiff).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
  });

  it('should keep empty string as empty string (no UTC conversion)', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: '' }));
    component.onInputBlur();

    // Empty string should not be converted
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should handle date strings at various dates with UTC conversion', () => {
    const testDates = ['2024-01-15', '2024-06-20', '2024-12-31'];
    
    testDates.forEach((dateStr) => {
      const onChange = jest.fn();
      component.registerOnChange(onChange);

      component.onInputChange(new CustomEvent('inputChange', { detail: dateStr }));
      component.onInputBlur();

      expect(onChange).toHaveBeenCalledTimes(1);
      const emittedValue = onChange.mock.calls[0][0] as string;
      // Verify ISO 8601 UTC format
      expect(emittedValue).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      // Verify date is within 1 day of input
      const parsed = new Date(emittedValue);
      const inputDate = new Date(dateStr);
      const timeDiff = Math.abs(parsed.getTime() - inputDate.getTime());
      expect(timeDiff).toBeLessThanOrEqual(24 * 60 * 60 * 1000);
    });
  });

  // ---------------------------------------------------------------------------
  // onInputKeydown — Enter key handling
  // ---------------------------------------------------------------------------

  it('should commit pending value when Enter key is pressed', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: '2025-05-15' }));

    const enterKeyEvent = new KeyboardEvent('keydown', { key: 'Enter' });
    const preventDefaultSpy = jest.spyOn(enterKeyEvent, 'preventDefault');
    component.onInputKeydown(enterKeyEvent);

    expect(onChange).toHaveBeenCalledTimes(1);
    const emittedValue = onChange.mock.calls[0][0] as string;
    expect(emittedValue).toMatch(/2025-05-15T.*Z$/);
    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('should call onTouched when Enter key commits the value', () => {
    const onTouched = jest.fn();
    component.registerOnTouched(onTouched);

    component.onInputChange(new CustomEvent('inputChange', { detail: '2025-05-15' }));

    const enterKeyEvent = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onInputKeydown(enterKeyEvent);

    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  it('should not commit value when non-Enter key is pressed', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.onInputChange(new CustomEvent('inputChange', { detail: '2025-05-15' }));

    const tabKeyEvent = new KeyboardEvent('keydown', { key: 'Tab' });
    component.onInputKeydown(tabKeyEvent);

    expect(onChange).not.toHaveBeenCalled();
    // Value should still be pending
    expect(component.hasPendingInput).toBe(true);
  });

  it('should handle Enter key when no pending input', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    const enterKeyEvent = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onInputKeydown(enterKeyEvent);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('should commit empty value when Enter is pressed after clearing the input', () => {
    const onChange = jest.fn();
    component.registerOnChange(onChange);

    component.writeValue('2025-05-15T00:00:00.000Z');
    fixture.detectChanges();

    component.onInputChange(
      new CustomEvent('inputChange', {
        detail: { inputType: 'deleteContentBackward', target: { value: '' } },
      })
    );

    const enterKeyEvent = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onInputKeydown(enterKeyEvent);

    expect(onChange).toHaveBeenCalledWith('');
  });
});

