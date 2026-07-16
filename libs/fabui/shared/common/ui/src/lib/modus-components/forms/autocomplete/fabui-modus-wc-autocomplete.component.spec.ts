import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { TranslocoService } from '@jsverse/transloco';
import { Subject, of, throwError } from 'rxjs';

import type { IAutocompleteItem } from '@trimble-oss/moduswebcomponents';

jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-autocomplete',
    standalone: true,
    template: '',
  })
  class ModusWcAutocomplete {
    @Input() inputId?: string;
    @Input() label?: string;
    @Input() bordered = true;
    @Input() size?: string;
    @Input() customClass?: string;
    @Input() items: unknown[] = [];
    @Input() value = '';
    @Input() showMenuOnFocus = true;
    @Input() includeClear = true;
    @Input() includeSearch = true;
    @Input() minChars = 0;
    @Input() debounceMs = 0;
    @Input() showSpinner = false;
    @Input() disabled = false;
    @Input() required = false;
    @Input() feedback?: unknown;

    @Output() inputFocus = new EventEmitter<void>();
    @Output() inputChange = new EventEmitter<CustomEvent<InputEvent> | Event>();
    @Output() itemSelect = new EventEmitter<CustomEvent<IAutocompleteItem> | IAutocompleteItem>();
    @Output() clearClick = new EventEmitter<void>();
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

  return { ModusWcAutocomplete, ModusWcInputLabel, ModusWcInputFeedback };
});

import {
  FabuiModusWCAutocomplete,
  type CreateAutocompleteItemFn,
  type SearchAutocompleteItemsFn,
} from './fabui-modus-wc-autocomplete.component';

describe('FabuiModusWCAutocomplete', () => {
  let fixture: ComponentFixture<FabuiModusWCAutocomplete>;
  let searchFn: jest.MockedFunction<SearchAutocompleteItemsFn>;
  let createFn: jest.MockedFunction<CreateAutocompleteItemFn>;

  const createComponent = (): FabuiModusWCAutocomplete => {
    fixture = TestBed.createComponent(FabuiModusWCAutocomplete);
    fixture.componentRef.setInput('searchFn', searchFn);
    fixture.componentRef.setInput('createFn', createFn);
    fixture.detectChanges();
    return fixture.componentInstance;
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    jest.useRealTimers();

    searchFn = jest.fn<SearchAutocompleteItemsFn>().mockReturnValue(of([]));
    createFn = jest.fn<CreateAutocompleteItemFn>().mockReturnValue(of({ id: 'gc-new', name: 'New GC' }));

    TestBed.configureTestingModule({
      imports: [FabuiModusWCAutocomplete],
      providers: [{ provide: TranslocoService, useValue: { selectTranslate: jest.fn().mockReturnValue(of('new')) } }],
    });

    await TestBed.compileComponents();
  });

  it('should create', () => {
    const component = createComponent();

    expect(component).toBeTruthy();
  });

  it('should call search function with no filter on focus when empty', () => {
    searchFn.mockReturnValue(
      of([
        { id: 'gc-1', name: 'Alpha Mechanical' },
        { id: 'gc-2', name: 'Beta Plumbing' },
      ])
    );

    const component = createComponent();

    component.handleInputFocus();
    fixture.detectChanges();

    expect(searchFn).toHaveBeenCalledWith();
    expect((component as any).items()).toEqual([
      { label: 'Alpha Mechanical', value: 'gc-1', visibleInMenu: true },
      { label: 'Beta Plumbing', value: 'gc-2', visibleInMenu: true },
    ]);
  });

  it('should debounce search calls as user types', () => {
    searchFn.mockReturnValue(of([{ id: 'gc-1', name: 'Alpha Mechanical' }]));

    const component = createComponent();

    jest.useFakeTimers();

    component.handleInputChange({ target: { value: 'A' } } as unknown as Event);
    component.handleInputChange({ target: { value: 'Al' } } as unknown as Event);
    component.handleInputChange({ target: { value: 'Alp' } } as unknown as Event);

    jest.advanceTimersByTime(299);
    expect(searchFn).not.toHaveBeenCalledWith('Alp');

    jest.advanceTimersByTime(1);
    expect(searchFn).toHaveBeenCalledWith('Alp');
    jest.useRealTimers();
  });

  it('should suppress Create option when typed value exactly matches result', () => {
    searchFn.mockReturnValue(of([{ id: 'gc-1', name: 'Alpha Mechanical' }]));

    const component = createComponent();

    component.handleInputFocus();
    component.handleInputChange({ target: { value: 'alpha mechanical' } } as unknown as Event);

    jest.useFakeTimers();
    jest.advanceTimersByTime(300);
    jest.useRealTimers();

    fixture.detectChanges();

    expect((component as any).items()).toEqual([{ label: 'Alpha Mechanical', value: 'gc-1', visibleInMenu: true }]);
  });

  it('should show Create option when typed value has no exact match', () => {
    searchFn.mockReturnValue(of([{ id: 'gc-1', name: 'Alpha Mechanical' }]));

    const component = createComponent();

    component.handleInputFocus();
    component.handleInputChange({ target: { value: 'Gamma Corp' } } as unknown as Event);

    jest.useFakeTimers();
    jest.advanceTimersByTime(300);
    jest.useRealTimers();

    fixture.detectChanges();

    expect((component as any).items()).toEqual([
      { label: 'Alpha Mechanical', value: 'gc-1', visibleInMenu: true },
      { label: 'Gamma Corp (new)', value: '__create__::Gamma Corp', visibleInMenu: true },
    ]);
  });

  it('should emit selected association when existing item is chosen', () => {
    searchFn.mockReturnValue(of([{ id: 'gc-1', name: 'Alpha Mechanical' }]));

    const component = createComponent();
    const onChange = jest.fn();

    component.registerOnChange(onChange);
    component.handleInputFocus();
    component.handleItemSelect({ label: 'Alpha Mechanical', value: 'gc-1', visibleInMenu: true } as IAutocompleteItem);

    expect(onChange).toHaveBeenCalledWith({ id: 'gc-1', name: 'Alpha Mechanical' });
  });

  it('should create a new association when Create item is selected', () => {
    createFn.mockReturnValue(of({ id: 'gc-new', name: 'Gamma Corp' }));

    const component = createComponent();
    const onChange = jest.fn();

    component.registerOnChange(onChange);
    component.handleItemSelect({
      label: 'Gamma Corp (new)',
      value: '__create__::Gamma Corp',
      visibleInMenu: true,
    } as IAutocompleteItem);

    expect(createFn).toHaveBeenCalledWith('Gamma Corp');
    expect(onChange).toHaveBeenCalledWith({ id: 'gc-new', name: 'Gamma Corp' });
    expect((component as any).isCreating()).toBe(false);
  });

  it('should show loading state while create request is in flight', () => {
    const createSubject = new Subject<{ id: string; name: string }>();
    createFn.mockReturnValue(createSubject.asObservable());

    const component = createComponent();

    component.handleItemSelect({
      label: 'Pending GC (new)',
      value: '__create__::Pending GC',
      visibleInMenu: true,
    } as IAutocompleteItem);

    expect((component as any).isCreating()).toBe(true);

    createSubject.next({ id: 'gc-pending', name: 'Pending GC' });
    createSubject.complete();
    fixture.detectChanges();

    expect((component as any).isCreating()).toBe(false);
  });

  it('should emit null when cleared', () => {
    const component = createComponent();
    const onChange = jest.fn();

    component.registerOnChange(onChange);
    component.handleClear();

    expect(onChange).toHaveBeenCalledWith(null);
    expect((component as any).inputValue()).toBe('');
  });

  it('should pre-populate input from writeValue', () => {
    const component = createComponent();

    component.writeValue({ id: 'gc-1', name: 'Alpha Mechanical' });

    expect((component as any).inputValue()).toBe('Alpha Mechanical');
  });

  it('should update disabled state through CVA', () => {
    const component = createComponent();

    component.setDisabledState(true);

    expect((component as any).isDisabled()).toBe(true);
  });

  it('should re-enable after setDisabledState(false)', () => {
    const component = createComponent();

    component.setDisabledState(true);
    component.setDisabledState(false);

    expect((component as any).isDisabled()).toBe(false);
  });

  it('should reset creating state when create call errors', () => {
    createFn.mockReturnValue(throwError(() => new Error('network error')));

    const component = createComponent();

    component.handleItemSelect({
      label: 'Fail Corp (new)',
      value: '__create__::Fail Corp',
      visibleInMenu: true,
    } as IAutocompleteItem);

    expect((component as any).isCreating()).toBe(false);
  });
});
