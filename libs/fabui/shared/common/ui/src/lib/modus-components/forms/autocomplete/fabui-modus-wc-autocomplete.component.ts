import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';

import type { IAutocompleteItem, IInputFeedbackProp, ModusSize } from '@trimble-oss/moduswebcomponents';

import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, take } from 'rxjs/operators';
import { featureScopeFactory, featureScopeName } from '../../../transloco.scope';
import { FabuiModusWcFeedback } from '../feedback/fabui-modus-wc-feedback.component';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';

export interface AutocompleteAssociation {
  id: string;
  name: string;
}

export type SearchAutocompleteItemsFn = (nameFilter?: string) => Observable<AutocompleteAssociation[]>;
export type CreateAutocompleteItemFn = (name: string) => Observable<AutocompleteAssociation>;

const CREATE_PREFIX = '__create__::';

@Component({
  selector: 'fabui-modus-wc-autocomplete',
  standalone: true,
  imports: [FabuiModusWcLabel, FabuiModusWcFeedback],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: FabuiModusWCAutocomplete,
      multi: true,
    },
    { provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true },
  ],
  styleUrls: ['fabui-modus-wc-autocomplete.component.scss'],
  template: `
    @if (customLabel()) {
      <fabui-modus-wc-label [labelText]="customLabel()" [forId]="inputId()" [required]="required()" [size]="size()" />
    }
    <modus-wc-autocomplete
      #autocomplete
      [inputId]="inputId()"
      [label]="label()"
      [placeholder]="placeholder()"
      [bordered]="bordered()"
      [size]="size() ?? 'md'"
      [items]="items()"
      [value]="inputValue()"
      [autoComplete]="'off'"
      [autoCorrect]="'off'"
      [showMenuOnFocus]="true"
      [includeClear]="includeClear()"
      [includeSearch]="includeSearch()"
      [minChars]="0"
      [debounceMs]="0"
      [showSpinner]="isCreating()"
      [disabled]="isDisabled()"
      [required]="required()"
      [feedback]="feedback()"
      (inputFocus)="handleInputFocus()"
      (inputChange)="handleInputChange($event)"
      (itemSelect)="handleItemSelect($event)"
      (clearClick)="handleClear()"
    ></modus-wc-autocomplete>
    @if (customFeedback()) {
      <fabui-modus-wc-feedback
        [level]="customFeedback()!.level"
        [message]="customFeedback()!.message"
        [size]="size()"
      />
    }
  `,
})
export class FabuiModusWCAutocomplete implements ControlValueAccessor {
  // ---- modus-wc-autocomplete input mirrors ----
  readonly label = input<string>('');
  readonly searchFn = input.required<SearchAutocompleteItemsFn>();
  readonly createFn = input<CreateAutocompleteItemFn | null>(null);
  readonly bordered = input<boolean>(true);
  readonly includeClear = input<boolean>(true);
  readonly includeSearch = input<boolean>(true);
  readonly inputId = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<ModusSize | undefined>(undefined);
  readonly required = input(false);
  readonly feedback = input<IInputFeedbackProp | undefined>(undefined);

  // ---- Angular wrapper label/feedback (uses FabuiModusWcLabel / FabuiModusWcFeedback) ----
  /** Renders a `<fabui-modus-wc-label>` above the autocomplete. Takes precedence over `label` for Angular-controlled styling. */
  readonly customLabel = input<string | undefined>(undefined);
  /** Renders a `<fabui-modus-wc-feedback>` below the autocomplete. Takes precedence over `feedback` for Angular-controlled styling. */
  readonly customFeedback = input<IInputFeedbackProp | undefined>(undefined);

  protected readonly inputValue = signal('');
  protected readonly isCreating = signal(false);
  protected readonly isDisabled = signal(false);

  private readonly autocomplete = viewChild<ElementRef<{ closeMenu?: () => Promise<void> }>>('autocomplete');
  private readonly translocoService = inject(TranslocoService);
  private readonly translationScopes = inject(TRANSLOCO_SCOPE);

  private readonly searchTerms = new Subject<string>();
  private readonly suggestions = signal<AutocompleteAssociation[]>([]);
  private readonly newSuffix = signal('new');

  protected readonly items = computed<IAutocompleteItem[]>(() => {
    const typedValue = this.inputValue().trim();
    const suggestions = this.suggestions();
    const base = suggestions.map((s) => ({ label: s.name, value: s.id, visibleInMenu: true }));
    const canCreate =
      this.createFn() &&
      typedValue &&
      !suggestions.some((s) => s.name.trim().toLowerCase() === typedValue.toLowerCase());
    return canCreate
      ? [
          ...base,
          {
            label: `${typedValue} (${this.newSuffix()})`,
            value: `${CREATE_PREFIX}${typedValue}`,
            visibleInMenu: true,
          },
        ]
      : base;
  });

  private onChange: (value: AutocompleteAssociation | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    const translationScopes = Array.isArray(this.translationScopes) ? this.translationScopes : [this.translationScopes];
    const translationScope = translationScopes.find(
      (scope): scope is ProviderScope => typeof scope === 'object' && scope !== null && scope.scope === featureScopeName
    );

    this.translocoService
      .selectTranslate('autocomplete.new', {}, translationScope)
      .pipe(takeUntilDestroyed())
      .subscribe((value) => {
        this.newSuffix.set(value || 'new');
      });

    this.searchTerms
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((nameFilter) => this.searchFn()(nameFilter.trim() || undefined)),
        takeUntilDestroyed()
      )
      .subscribe((results) => this.suggestions.set(results));
  }

  handleInputFocus(): void {
    if (this.inputValue().trim() || this.suggestions().length > 0) return;
    this.searchFn()()
      .pipe(take(1))
      .subscribe((results) => this.suggestions.set(results));
  }

  handleInputChange(event: CustomEvent<InputEvent> | Event): void {
    const value = FabuiModusWCAutocomplete.extractValue(event);
    this.inputValue.set(value);
    this.searchTerms.next(value.trim());
    if (!value.trim()) this.onChange(null);
    this.onTouched();
  }

  handleItemSelect(event: CustomEvent<IAutocompleteItem> | IAutocompleteItem): void {
    const item = event instanceof CustomEvent ? event.detail : event;

    if (item.value.startsWith(CREATE_PREFIX)) {
      const name = item.value.slice(CREATE_PREFIX.length);
      const create = this.createFn();
      if (!create) return;
      this.isCreating.set(true);

      create(name)
        .pipe(take(1))
        .subscribe({
          next: (createdItem) => {
            this.isCreating.set(false);

            this.inputValue.set(createdItem.name);
            this.onChange(createdItem);
            this.onTouched();
            this.closeMenu();
          },
          error: () => {
            this.isCreating.set(false);
          },
        });

      return;
    }

    const selected = this.suggestions().find((s) => s.id === item.value) ?? { id: item.value, name: item.label };
    this.inputValue.set(selected.name);
    this.onChange(selected);
    this.onTouched();
    this.closeMenu();
  }

  handleClear(): void {
    this.searchTerms.next('');
    this.inputValue.set('');
    this.suggestions.set([]);
    this.onChange(null);
    this.onTouched();
    this.closeMenu();
  }

  writeValue(value: AutocompleteAssociation | null): void {
    this.inputValue.set(value?.name ?? '');
  }

  registerOnChange(fn: (value: AutocompleteAssociation | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  private closeMenu(): void {
    void this.autocomplete()?.nativeElement.closeMenu?.();
  }

  private static extractValue(event: CustomEvent<InputEvent> | Event): string {
    if (event instanceof CustomEvent) {
      const detailValue = (event.detail as { target?: { value?: string } } | null)?.target?.value;
      if (typeof detailValue === 'string') return detailValue;

      for (const node of event.composedPath()) {
        const nodeValue = (node as { value?: unknown }).value;
        if (typeof nodeValue === 'string') return nodeValue;
      }
    }

    const targetValue = (event.target as { value?: string } | null)?.value;
    return targetValue ?? '';
  }
}
