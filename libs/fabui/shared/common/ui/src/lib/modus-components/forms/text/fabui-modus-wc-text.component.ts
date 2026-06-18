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
import {
  AutocompleteTypes,
  IInputFeedbackProp,
  ModusSize,
  TextFieldTypes,
} from '@trimble-oss/moduswebcomponents';
import { ModusWcTextInput } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';
import { FabuiModusWcFeedback } from '../feedback/fabui-modus-wc-feedback.component';

type AutoCapitalize = 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';
type EnterKeyHint = 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';

/**
 * Thin wrapper around `<modus-wc-text-input>` that implements `ControlValueAccessor`.
 *
 * Form value is always a string or empty string when blank.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-text [formControl]="nameControl" label="Name" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-text',
  standalone: true,
  imports: [ModusWcTextInput, FabuiModusWcLabel, FabuiModusWcFeedback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-text.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcText),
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
    <modus-wc-text-input
      [autoCapitalize]="autoCapitalize()"
      [autoComplete]="autoComplete()"
      [autoCorrect]="autoCorrect()"
      [bordered]="bordered()"
      [clearAriaLabel]="clearAriaLabel()"
      [customClass]="customClass()"
      [disabled]="isDisabled"
      [enterkeyhint]="enterkeyhint()"
      [feedback]="feedback()"
      [includeClear]="includeClear()"
      [includeSearch]="includeSearch()"
      [inputId]="inputId()"
      [inputTabIndex]="inputTabIndex()"
      [label]="label()"
      [maxLength]="maxLength()"
      [minLength]="minLength()"
      [name]="name()"
      [pattern]="pattern()"
      [placeholder]="placeholder()"
      [readOnly]="readOnly()"
      [required]="required()"
      [size]="size()"
      [type]="type()"
      [value]="currentValue"
      (inputChange)="onInputChange($event)"
      (inputFocus)="onInputFocus()"
      (inputBlur)="onInputBlur()"
    ></modus-wc-text-input>
    @if (customFeedback()) {
      <fabui-modus-wc-feedback
        [level]="customFeedback()!.level"
        [message]="customFeedback()!.message"
        [size]="size()"
      />
    }
  `,
})
export class FabuiModusWcText implements ControlValueAccessor {
  // ---- modus-wc-text-input input mirrors ----
  autoCapitalize = input<AutoCapitalize | undefined>(undefined);
  autoComplete = input<AutocompleteTypes | undefined>(undefined);
  autoCorrect = input<'on' | 'off' | undefined>(undefined);
  bordered = input<boolean | undefined>(undefined);
  clearAriaLabel = input<string | undefined>(undefined);
  customClass = input<string | undefined>(undefined);
  enterkeyhint = input<EnterKeyHint | undefined>(undefined);
  feedback = input<IInputFeedbackProp | undefined>(undefined);
  includeClear = input<boolean | undefined>(undefined);
  includeSearch = input<boolean | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  maxLength = input<number | undefined>(undefined);
  minLength = input<number | undefined>(undefined);
  name = input<string | undefined>(undefined);
  pattern = input<string | undefined>(undefined);
  placeholder = input<string | undefined>(undefined);
  readOnly = input(false);
  required = input(false);
  size = input<ModusSize | undefined>(undefined);
  type = input<TextFieldTypes | undefined>(undefined);
  /** Sets the initial/controlled value of the input when not using a form control. */
  value = input<string | undefined>(undefined);

  // ---- Angular wrapper label/feedback (uses FabuiModusWcLabel / FabuiModusWcFeedback) ----
  /** Renders a `<fabui-modus-wc-label>` above the input. */
  customLabel = input<string | undefined>(undefined);
  /** Renders a `<fabui-modus-wc-feedback>` below the input. */
  customFeedback = input<IInputFeedbackProp | undefined>(undefined);

  // ---- Output ----
  /** Emits the string value whenever it changes. */
  valueChange = output<string>();
  /** Emits when the input gains focus. */
  inputFocus = output<void>();
  /** Emits when the input loses focus. */
  inputBlur = output<void>();

  // ---- Internal state ----
  currentValue = '';
  isDisabled = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== undefined) {
        this.currentValue = v;
        this.cdr.markForCheck();
      }
    });
  }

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

  onInputFocus(): void {
    this.inputFocus.emit();
  }

  onInputBlur(): void {
    this.onTouched();
    this.inputBlur.emit();
  }
}

/**
 * Extracts the string value from a `modus-wc-text-input` `inputChange` event.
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
