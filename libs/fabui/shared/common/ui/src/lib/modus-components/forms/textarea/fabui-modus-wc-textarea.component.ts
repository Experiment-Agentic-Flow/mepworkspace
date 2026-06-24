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
import { ModusWcTextarea } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';
import { FabuiModusWcFeedback } from '../feedback/fabui-modus-wc-feedback.component';

type EnterKeyHint = 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';

/**
 * Thin wrapper around `<modus-wc-textarea>` that implements `ControlValueAccessor`.
 *
 * Form value is always a string or empty string when blank.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-textarea [formControl]="notesControl" label="Notes" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-textarea',
  standalone: true,
  imports: [ModusWcTextarea, FabuiModusWcLabel, FabuiModusWcFeedback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-textarea.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcTextarea),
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
    <modus-wc-textarea
      [autoCorrect]="autoCorrect()"
      [bordered]="bordered()"
      [customClass]="customClass()"
      [disabled]="isDisabled"
      [enterkeyhint]="enterkeyhint()"
      [feedback]="feedback()"
      [inputId]="inputId()"
      [inputTabIndex]="inputTabIndex()"
      [label]="label()"
      [maxLength]="maxLength()"
      [minLength]="minLength()"
      [name]="name()"
      [placeholder]="placeholder()"
      [readonly]="readOnly()"
      [required]="required()"
      [rows]="rows()"
      [size]="size()"
      [value]="currentValue"
      (inputChange)="onInputChange($event)"
      (inputBlur)="onInputBlur()"
    ></modus-wc-textarea>
    @if (customFeedback()) {
      <fabui-modus-wc-feedback
        [level]="customFeedback()!.level"
        [message]="customFeedback()!.message"
        [size]="size()"
      />
    }
  `,
})
export class FabuiModusWcTextarea implements ControlValueAccessor {
  // ---- modus-wc-textarea input mirrors ----
  autoCorrect = input<'on' | 'off' | undefined>(undefined);
  bordered = input<boolean | undefined>(undefined);
  customClass = input<string | undefined>(undefined);
  enterkeyhint = input<EnterKeyHint | undefined>(undefined);
  feedback = input<IInputFeedbackProp | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  maxLength = input<number | undefined>(undefined);
  minLength = input<number | undefined>(undefined);
  name = input<string | undefined>(undefined);
  placeholder = input<string | undefined>(undefined);
  readOnly = input(false);
  required = input(false);
  rows = input<number | undefined>(undefined);
  size = input<ModusSize | undefined>(undefined);

  // ---- Angular wrapper label/feedback (uses FabuiModusWcLabel / FabuiModusWcFeedback) ----
  /** Renders a `<fabui-modus-wc-label>` above the textarea. */
  customLabel = input<string | undefined>(undefined);
  /** Renders a `<fabui-modus-wc-feedback>` below the textarea. */
  customFeedback = input<IInputFeedbackProp | undefined>(undefined);

  // ---- Output ----
  /** Emits the string value whenever it changes. */
  valueChange = output<string>();

  // ---- Internal state ----
  currentValue = '';
  isDisabled = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  // ---- ControlValueAccessor ----

  writeValue(value: string | null): void {
    this.currentValue = value ?? '';
    this.cdr.markForCheck();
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
    this.currentValue = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  onInputBlur(): void {
    this.onTouched();
  }
}

/**
 * Extracts the string value from a `modus-wc-textarea` `inputChange` event.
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
