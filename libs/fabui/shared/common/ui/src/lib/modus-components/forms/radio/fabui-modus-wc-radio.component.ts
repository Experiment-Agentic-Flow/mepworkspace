import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IInputFeedbackProp, ModusSize } from '@trimble-oss/moduswebcomponents';
import { ModusWcRadio } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';
import { FabuiModusWcFeedback } from '../feedback/fabui-modus-wc-feedback.component';

/**
 * Thin wrapper around `<modus-wc-radio>` that implements `ControlValueAccessor`.
 *
 * Form value is a `boolean` reflecting the checked state of this individual radio button.
 * For a radio group where multiple buttons share a selection, use `name` to group them
 * and manage the selected value at the form-group level.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-radio [formControl]="selectedControl" label="Option A" name="group" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-radio',
  standalone: true,
  imports: [ModusWcRadio, FabuiModusWcLabel, FabuiModusWcFeedback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-radio.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcRadio),
      multi: true,
    },
  ],
  template: `
    <div class="fabui-control-row">
      <modus-wc-radio
        [customClass]="customClass()"
        [disabled]="isDisabled"
        [inputId]="inputId()"
        [inputTabIndex]="inputTabIndex()"
        [label]="label()"
        [name]="name()"
        [required]="required()"
        [size]="size()"
        [value]="currentValue"
        (inputChange)="onInputChange($event)"
        (inputBlur)="onInputBlur()"
      ></modus-wc-radio>
      @if (customLabel()) {
        <fabui-modus-wc-label
          [labelText]="customLabel()"
          [forId]="inputId()"
          [required]="required()"
          [size]="size()"
        />
      }
    </div>
    @if (customFeedback()) {
      <fabui-modus-wc-feedback
        [level]="customFeedback()!.level"
        [message]="customFeedback()!.message"
        [size]="size()"
      />
    }
  `,
})
export class FabuiModusWcRadio implements ControlValueAccessor {
  // ---- modus-wc-radio input mirrors ----
  customClass = input<string | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  name = input<string | undefined>(undefined);
  required = input(false);
  size = input<ModusSize | undefined>(undefined);

  /**
   * The value this radio button represents within a radio group.
   *
   * When provided, the component operates in **group mode**:
   * - `writeValue(groupValue)` sets the checked state to `groupValue === radioValue()`
   * - `onInputChange` emits the `radioValue()` string (not a boolean) when checked,
   *   updating the shared `FormControl` to the selected option value.
   *
   * When omitted, the component operates in **boolean mode** (single standalone radio).
   *
   * Usage in a radio group with reactive forms:
   * ```html
   * @for (mode of modes; track mode) {
   *   <fabui-modus-wc-radio
   *     name="myGroup"
   *     [label]="mode"
   *     [radioValue]="mode"
   *     formControlName="myGroup"
   *   ></fabui-modus-wc-radio>
   * }
   * ```
   */
  radioValue = input<string | undefined>(undefined);

  // ---- Angular wrapper label/feedback (uses FabuiModusWcLabel / FabuiModusWcFeedback) ----
  /** Renders a `<fabui-modus-wc-label>` inline beside the radio button. */
  customLabel = input<string | undefined>(undefined);
  /** Renders a `<fabui-modus-wc-feedback>` below the radio row. */
  customFeedback = input<IInputFeedbackProp | undefined>(undefined);

  // ---- Output ----
  /** In single/boolean mode: emits the checked boolean. In group mode: emits the radioValue string when checked. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  valueChange = output<any>();

  // ---- Internal state ----
  currentValue = false;
  isDisabled = false;

  private readonly cdr = inject(ChangeDetectorRef);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private onChange: (value: any) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  // ---- ControlValueAccessor ----

  writeValue(value: string | boolean | null): void {
    const rv = this.radioValue();
    if (rv !== undefined) {
      // Group mode: checked when the incoming group value matches this radio's value.
      this.currentValue = value === rv;
    } else {
      // Boolean mode: treat as a standalone checked/unchecked radio.
      this.currentValue = typeof value === 'boolean' ? value : !!value;
    }
    this.cdr.markForCheck();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
    this.cdr.markForCheck();
  }

  // ---- Event handlers ----

  onInputChange(event: CustomEvent<InputEvent> | Event): void {
    const checked = extractCheckedValue(event);
    const rv = this.radioValue();

    if (rv !== undefined) {
      // Group mode: only propagate the change when this radio becomes checked.
      this.currentValue = checked;
      if (checked) {
        this.onChange(rv);
        this.valueChange.emit(rv);
      }
    } else {
      // Boolean mode.
      this.currentValue = checked;
      this.onChange(checked);
      this.valueChange.emit(checked);
    }
  }

  onInputBlur(): void {
    this.onTouched();
  }
}

/**
 * Extracts the boolean `checked` state from a `modus-wc-radio` `inputChange` event.
 * The web component emits the raw `InputEvent`; we traverse multiple paths defensively.
 */
function extractCheckedValue(event: CustomEvent<InputEvent> | Event): boolean {
  if (event instanceof CustomEvent) {
    const detail = event.detail as InputEvent | null | undefined;
    if (detail && typeof detail === 'object') {
      const checked = (detail as { target?: { checked?: unknown } }).target?.checked;
      if (typeof checked === 'boolean') {
        return checked;
      }
    }
    for (const node of event.composedPath()) {
      const checked = (node as { checked?: unknown }).checked;
      if (typeof checked === 'boolean') {
        return checked;
      }
    }
  }
  return (event.target as HTMLInputElement | null)?.checked ?? false;
}
