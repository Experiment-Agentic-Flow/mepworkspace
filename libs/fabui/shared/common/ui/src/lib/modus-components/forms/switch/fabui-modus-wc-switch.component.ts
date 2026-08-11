import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IInputFeedbackProp, ModusSize } from '@trimble-oss/moduswebcomponents';
import { ModusWcSwitch } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';
import { FabuiModusWcFeedback } from '../feedback/fabui-modus-wc-feedback.component';

/**
 * Thin wrapper around `<modus-wc-switch>` that implements `ControlValueAccessor`.
 *
 * Form value is a `boolean` reflecting the toggled state.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-switch [formControl]="enabledControl" [label]="'Enable feature'" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-switch',
  standalone: true,
  imports: [ModusWcSwitch, FabuiModusWcLabel, FabuiModusWcFeedback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-switch.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcSwitch),
      multi: true,
    },
  ],
  template: `
    <div class="fabui-control-row">
      <modus-wc-switch
        [customClass]="customClass()"
        [disabled]="isDisabled"
        [indeterminate]="indeterminate()"
        [inputId]="inputId()"
        [inputTabIndex]="inputTabIndex()"
        [label]="label()"
        [name]="name()"
        [required]="required()"
        [size]="size()"
        [value]="currentValue"
        (inputChange)="onInputChange($event)"
        (inputBlur)="onInputBlur()"
      ></modus-wc-switch>
      @if (customLabel()) {
        <fabui-modus-wc-label
          [labelText]="customLabel()"
          [forId]="inputId()"
          [required]="required()"
          [size]="$any(size())"
        />
      }
    </div>
    @if (customFeedback()) {
      <fabui-modus-wc-feedback
        [level]="customFeedback()!.level"
        [message]="customFeedback()!.message"
        [size]="$any(size())"
      />
    }
  `,
})
export class FabuiModusWcSwitch implements ControlValueAccessor {
  // ---- modus-wc-switch input mirrors ----
  customClass = input<string | undefined>(undefined);
  indeterminate = input(false);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  name = input<string | undefined>(undefined);
  required = input(false);
  size = input<ModusSize | 'xs' | undefined>(undefined);
  /** Sets the initial/controlled value of the switch when not using a form control. */
  value = input<boolean | undefined>(undefined);

  // ---- Angular wrapper label/feedback (uses FabuiModusWcLabel / FabuiModusWcFeedback) ----
  /** Renders a `<fabui-modus-wc-label>` inline beside the switch. */
  customLabel = input<string | undefined>(undefined);
  /** Renders a `<fabui-modus-wc-feedback>` below the switch row. */
  customFeedback = input<IInputFeedbackProp | undefined>(undefined);

  // ---- Output ----
  /** Emits the boolean toggled state whenever the value changes. */
  valueChange = output<boolean>();

  // ---- Internal state ----
  currentValue = false;
  isDisabled = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private onChange: (value: boolean) => void = () => undefined;
  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== undefined) {
        this.currentValue = v;
        this.cdr.markForCheck();
      }
    });
  }

  private onTouched: () => void = () => undefined;

  // ---- ControlValueAccessor ----

  writeValue(value: boolean | null): void {
    this.currentValue = value ?? false;
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: boolean) => void): void {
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
    const value = extractCheckedValue(event);
    this.currentValue = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  onInputBlur(): void {
    this.onTouched();
  }
}

/**
 * Extracts the boolean `checked` state from a `modus-wc-switch` `inputChange` event.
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
