import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import type { IAutocompleteItem } from '@trimble-oss/moduswebcomponents';

import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, take } from 'rxjs/operators';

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
  imports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: FabuiModusWCAutocomplete,
      multi: true,
    },
  ],
  template: `
    <modus-wc-autocomplete
      #autocomplete
      [label]="label().length > 0 ? label() : ''"
      bordered
      [size]="'md'"
      [customClass]="'fabui-modus-wc-autocomplete'"
      [items]="items()"
      [value]="inputValue()"
      [showMenuOnFocus]="true"
      [includeClear]="includeClear()"
      [includeSearch]="includeSearch()"
      [minChars]="0"
      [debounceMs]="0"
      [showSpinner]="isCreating()"
      [disabled]="isDisabled()"
      (inputFocus)="handleInputFocus()"
      (inputChange)="handleInputChange($event)"
      (itemSelect)="handleItemSelect($event)"
      (clearClick)="handleClear()"
    ></modus-wc-autocomplete>
  `
})
export class FabuiModusWCAutocomplete implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly searchFn = input.required<SearchAutocompleteItemsFn>();
  readonly createFn = input<CreateAutocompleteItemFn | null>(null);
  readonly includeClear = input<boolean>(true);
  readonly includeSearch = input<boolean>(true);

  protected readonly inputValue = signal('');
  protected readonly isCreating = signal(false);
  protected readonly isDisabled = signal(false);

  private readonly autocomplete = viewChild<ElementRef<{ closeMenu?: () => Promise<void> }>>('autocomplete');

  private readonly searchTerms = new Subject<string>();
  private readonly suggestions = signal<AutocompleteAssociation[]>([]);

  protected readonly items = computed<IAutocompleteItem[]>(() => {
    const typedValue = this.inputValue().trim();
    const suggestions = this.suggestions();
    const base = suggestions.map((s) => ({ label: s.name, value: s.id, visibleInMenu: true }));
    const canCreate =
      this.createFn() &&
      typedValue &&
      !suggestions.some((s) => s.name.trim().toLowerCase() === typedValue.toLowerCase());
    return canCreate
      ? [...base, { label: `Create '${typedValue}'`, value: `${CREATE_PREFIX}${typedValue}`, visibleInMenu: true }]
      : base;
  });

  private onChange: (value: AutocompleteAssociation | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    this.searchTerms
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((nameFilter) => this.searchFn()(nameFilter.trim() || undefined)),
        takeUntilDestroyed(),
      )
      .subscribe((results) => this.suggestions.set(results));
  }

  handleInputFocus(): void {
    if (this.inputValue().trim() || this.suggestions().length > 0) return;
    this.searchFn()().pipe(take(1)).subscribe((results) => this.suggestions.set(results));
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


