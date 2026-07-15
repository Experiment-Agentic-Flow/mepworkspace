import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IInputFeedbackProp, ModusSize } from '@trimble-oss/moduswebcomponents';
import { ISelectOption } from '@trimble-oss/moduswebcomponents';
import { ModusWcSelect } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';
import { FabuiModusWcFeedback } from '../feedback/fabui-modus-wc-feedback.component';

export type { ISelectOption };

/**
 * Thin wrapper around `<modus-wc-select>` that implements `ControlValueAccessor`.
 *
 * Form value is a `string` matching the `value` of the selected option.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-select [formControl]="statusControl" label="Status" [options]="statusOptions" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-select',
  standalone: true,
  imports: [ModusWcSelect, FabuiModusWcLabel, FabuiModusWcFeedback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-select.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcSelect),
      multi: true,
    },
  ],
  template: `
    @if (customLabel()) {
      <fabui-modus-wc-label
        [labelText]="customLabel()"
        [forId]="inputId()"
        [required]="required()"
        [size]="size()"
      />
    }
    <modus-wc-select
      [bordered]="bordered()"
      [customClass]="customClass()"
      [disabled]="isDisabled"
      [feedback]="feedback()"
      [inputId]="inputId()"
      [inputTabIndex]="inputTabIndex()"
      [label]="label()"
      [name]="name()"
      [options]="resolvedOptions()"
      [required]="required()"
      [size]="size()"
      [value]="currentValue()"
      (inputChange)="onInputChange($event)"
      (inputBlur)="onInputBlur()"
    ></modus-wc-select>
    @if (customFeedback()) {
      <fabui-modus-wc-feedback
        [level]="customFeedback()!.level"
        [message]="customFeedback()!.message"
        [size]="size()"
      />
    }
  `,
})
export class FabuiModusWcSelect implements ControlValueAccessor {
  // ---- modus-wc-select input mirrors ----
  bordered = input<boolean | undefined>(undefined);
  customClass = input<string | undefined>(undefined);
  feedback = input<IInputFeedbackProp | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  name = input<string | undefined>(undefined);
  options = input<ISelectOption[]>([]);
  emptyOptionLabel = input<string | undefined>(undefined);
  required = input(false);
  size = input<ModusSize | undefined>(undefined);
  /** Sets the initial/controlled value when not using a form control. */
  value = input<string | undefined>(undefined);

  // ---- Angular wrapper label/feedback (uses FabuiModusWcLabel / FabuiModusWcFeedback) ----
  /** Renders a `<fabui-modus-wc-label>` above the select. Takes precedence over `label` for Angular-controlled styling. */
  customLabel = input<string | undefined>(undefined);
  /** Renders a `<fabui-modus-wc-feedback>` below the select. Takes precedence over `feedback` for Angular-controlled styling. */
  customFeedback = input<IInputFeedbackProp | undefined>(undefined);

  // ---- Output ----
  /** Emits the selected option value string whenever the selection changes. */
  valueChange = output<string>();

  // ---- Internal state ----
  private readonly _internalValue = signal('');
  readonly currentValue = computed(() => this.value() ?? this._internalValue());
  readonly resolvedOptions = computed<ISelectOption[]>(() => {
    const source = this.options();
    const emptyOptionLabel = this.emptyOptionLabel();

    if (!emptyOptionLabel) {
      return source;
    }

    if (source.length === 0) {
      return [{ label: emptyOptionLabel, value: '' }];
    }

    const first = source[0];
    if (first?.value === '') {
      return [{ ...first, label: emptyOptionLabel }, ...source.slice(1)];
    }

    return [{ label: emptyOptionLabel, value: '' }, ...source];
  });
  isDisabled = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  // ---- ControlValueAccessor ----

  writeValue(value: string | null): void {
    this._internalValue.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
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
    const value = extractStringValue(event);
    this._internalValue.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
  }

  onInputBlur(): void {
    this.onTouched();
  }
}

/**
 * Extracts the string value from a `modus-wc-select` `inputChange` event.
 * The web component sets `target.value` before emitting, so `event.target.value` is reliable.
 */
function extractStringValue(event: CustomEvent<InputEvent> | Event): string {
  if (event instanceof CustomEvent) {
    const detail = event.detail as InputEvent | null | undefined;
    if (detail && typeof detail === 'object') {
      const targetValue = (detail as { target?: { value?: string } }).target?.value;
      if (typeof targetValue === 'string') {
        return targetValue;
      }
    }
    for (const node of event.composedPath()) {
      const nodeValue = (node as { value?: unknown }).value;
      if (typeof nodeValue === 'string') {
        return nodeValue;
      }
    }
  }
  const targetValue = (event.target as { value?: string } | null)?.value;
  return typeof targetValue === 'string' ? targetValue : '';
}
