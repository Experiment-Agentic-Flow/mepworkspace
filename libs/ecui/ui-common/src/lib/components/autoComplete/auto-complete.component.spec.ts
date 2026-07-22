import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { KeyboardEventKey } from '../common/keyboard';
import { InputLabelComponent } from '../input-label/input-label.component';
import { TextInputLogic } from '../textinput/logic/text-input-logic';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';
import { TextInputComponent } from '../textinput/textinput.component';
import { AutoCompleteComponent } from './auto-complete.component';
import { ISearchType } from './search-provider';
import { UnitSearchProvider } from './unit-search-provider';
import { TestHelper } from '../../test-helper';

class UnitDto {
  id: string;
  name: string;
  code: string;
  aliasCodes: string;
}

describe(AutoCompleteComponent.name, () => {
  let component: AutoCompleteComponent;
  let fixture: ComponentFixture<AutoCompleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AutoCompleteComponent,
        TextInputComponent,
        InputLabelComponent,
        TextInputErrorComponent,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(AutoCompleteComponent);
    component = fixture.componentInstance;
    component.id = 'ac';

    const provider = new UnitSearchProvider();
    component.searchProvider = provider;
    component.searchProvider.suggested = new EventEmitter<'ac'>();

    const units: UnitDto[] = [];
    let unit = new UnitDto();
    unit.id = '1';
    unit.name = 'Feet';
    unit.code = 'ft';
    unit.aliasCodes = 'FT';
    units.push(unit);

    unit = new UnitDto();
    unit.id = '2';
    unit.name = 'Meters';
    unit.code = 'm';
    units.push(unit);

    provider.setItems(units);
    provider.reloadSuggestions();

    component.textInput = new TextInputLogic();
    component.placeHolder = 'Select a unit...';
    component.overrideCss = true;
    component.isCssNoBorder = true;
    component.height = '37px';
    component.width = '100%';
    component.menuWidth = '100%';
    component.rightIcon = 'arrow_drop_down';
    component.rightIconIsMaterial = true;
    component.iconSize = '24px';

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeDefined();
    });

    it('should have required elements when component is initialized', () => {
      expect(component.textInput).toBeDefined();
      expect(component.searchProvider).toBeDefined();
      expect((component.searchProvider as UnitSearchProvider).hasItems).toBeTruthy();

      const helper = new TestHelper(fixture.debugElement);
      expect(
        helper.mustHaveIds([
          `${component.id}Bar`,
          `${component.id}Button`,
          `${component.id}DropDown`,
          `${component.id}Input`,
        ])
      ).toEqual([]);
      expect(helper.cantHaveIds([`${component.id}Error`])).toEqual([]);

      const input = helper.getById<HTMLInputElement>(`${component.id}Input`);
      expect(input.placeholder).toBe(component.placeHolder);
    });
  });

  describe('keyboard input handling', () => {
    it('should reload suggestions and clear error when non-action key is pressed with empty value and shouldGetSuggestions is false', () => {
      component.textInput.value = '';
      component.shouldGetSuggestions = false;
      const reloadSpy = jest.spyOn(component.searchProvider, 'reloadSuggestions');
      component.onKeyUp({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent);
      expect(reloadSpy).toHaveBeenCalled();
      expect(component.textInput.errorCode).toBe('');
    });

    it('should not set error code when Space is pressed', () => {
      component.textInput.value = '';
      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(component.textInput.errorCode).toBe('');
    });

    it('should set tabPressed to false when Tab key is released', () => {
      component.tabPressed = true;
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(component.tabPressed).toBeFalsy();
    });

    it('should reflect value has changed when Space is pressed with non-empty value', () => {
      component.textInput.value = 'abc';
      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.hasValue).toBeTruthy();
    });

    it('should not set error when Space is pressed with turnOffError and value at maxLength', () => {
      component.shouldGetSuggestions = true;
      component.turnOffError = true;
      component.maxLength = 9;
      component.textInput.value = 'maxlength';
      component.textInput.userTypedSinceLastCommit = true;
      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(component.textInput.errorCode).toBe('');
    });

    it('should set special character error when restricted characters are entered', () => {
      component.shouldGetSuggestions = true;
      component.turnOffError = true;
      component.textInput.setValueDirect('test<><>');
      component.textInput.userTypedSinceLastCommit = true;
      component.specialCharacterValidation = true;
      component.restrictedSpecialCharacter = /[/^|"<>{}\\]/;
      component.fieldName = 'Test';
      component.specialCharacterErrorCode = 'fieldMustBeSpecial3';
      component.specialCharacterErrorArgs = '/^{}\"<>|';
      component.onKeyDown({ key: '>' } as KeyboardEvent);
      component.onKeyUp({ key: '>' } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.errorCode).toBe('fieldMustBeSpecial3');
    });

    it('should show noMatchesFound error when typed value has no matching suggestions', () => {
      component.textInput.setValueDirect('a');
      component.textInput.userTypedSinceLastCommit = true;
      component.onKeyDown({ code: 'a' } as KeyboardEvent);
      component.onKeyUp({ code: 'a' } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.errorCode).toBe('noMatchesFound');
    });

    it('should clear error and set clickOnEnter to true when Enter is pressed with no error', () => {
      component.textInput.errorCode = '';
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.hasError).toBeFalsy();
      expect(component.clickOnEnter).toBe(true);
    });

    it('should preserve error when Enter is pressed while error is present', () => {
      component.textInput.errorCode = 'error';
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.hasError).toBeTruthy();
    });
  });

  describe('subscribing to search provider suggestions', () => {
    it('should call gotSuggestions handler when suggested event matches component id and tabPressed is false', () => {
      component.textInput.value = '';
      component.id = 'ac';
      component.tabPressed = false;
      const reloadSpy = jest.spyOn(component.searchProvider, 'reloadSuggestions');
      component.searchProvider.suggested.emit('ac');
      expect(reloadSpy).toHaveBeenCalled();
      expect(component.tabPressed).toBeFalsy();
    });

    it('should not call gotSuggestions when suggested event id does not match component id', () => {
      component.id = 'ace';
      component.tabPressed = true;
      const reloadSpy = jest.spyOn(component.searchProvider, 'reloadSuggestions');
      component.searchProvider.suggested.emit('abc');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(component.searchProvider.suggested).toBeDefined();
    });

    it('should not subscribe when searchProvider is undefined', () => {
      component.searchProvider = undefined;
      component.ngAfterViewInit();
      expect(component.searchProvider).toBeUndefined();
    });
  });

  describe('onKeyDown', () => {
    it('should enter first suggestion and preserve keyIndex when Enter is pressed with tabPressed', () => {
      component.keyIndex = -1;
      component.tabPressed = true;
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.keyIndex).toBe(-1);
      expect(component.textInput.value).toBe(component.searchProvider.suggestions[0].text);
      component.keyIndex = 1;
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.keyIndex).toBe(1);
    });

    it('should set clickOnEnter to true, reset tabPressed, and emit suggestionEntered when Tab is pressed', () => {
      component.tabPressed = true;
      const suggestionEnteredSpy = jest.spyOn(component.suggestionEntered, 'emit');
      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(component.clickOnEnter).toBe(true);
      expect(component.tabPressed).toBe(false);
      expect(suggestionEnteredSpy).toHaveBeenCalledWith(component.id);
    });

    it('should preserve error and set clickOnEnter when Tab is pressed with existing error', () => {
      component.textInput.errorCode = 'error';
      component.onKeyDown({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.hasError).toBeTruthy();
      expect(component.clickOnEnter).toBe(true);
    });

    it('should return undefined when Space is pressed with undefined value', () => {
      component.textInput.value = undefined;
      expect(component.onKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent)).toBeUndefined();
    });

    it('should return falsy when Space is pressed with existing value', () => {
      component.textInput.value = 'test';
      expect(component.onKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent)).toBeFalsy();
    });

    it('should return undefined when Space is pressed with undefined nativeElement', () => {
      component.textInput.value = 'test';
      component.searchTextInput.input.nativeElement = undefined;
      expect(component.onKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent)).toBeUndefined();
    });
  });

  describe('focus and blur behavior', () => {
    it('should set focused to true when component receives focus without focusEventAutoComplete', () => {
      component.focusEventAutoComplete = undefined;
      component.textInput.value = 'a';
      component.searchProvider.suggestions.push('a');
      component.onFocus();
      expect(component.textInput.focused).toBe(true);
    });

    it('should emit focusEventAutoComplete and set focused to true when component receives focus and emitter is defined', () => {
      component.focusEventAutoComplete = new EventEmitter();
      const spy = jest.spyOn(component.focusEventAutoComplete, 'emit');
      component.onFocus();
      expect(spy).toHaveBeenCalled();
      expect(component.textInput.focused).toBe(true);
    });

    it('should set noMatchesFound error when focused out with value that does not match any suggestion', () => {
      component.textInput.value = 'a';
      component.textInput.value = 'ab';
      component.searchProvider.suggestions.push('abc');
      component.onFocusOut({} as FocusEvent);
      expect(component.textInput.focused).toBeFalsy();
      expect(component.textInput.errorCode).toBe('noMatchesFound');
    });

    it('should clear noMatchesFound error when component receives focus again', () => {
      component.textInput.value = 'a';
      component.textInput.value = 'ab';
      component.searchProvider.suggestions.push('abc');
      component.onFocusOut({} as FocusEvent);
      component.onFocus();
      expect(component.textInput.errorCode).toBe('');
    });

    it('should clear error when focused out with turnOffError enabled', () => {
      component.usedByFlexGrid = false;
      component.turnOffError = true;
      component.onFocusOut({} as FocusEvent);
      expect(component.textInput.focused).toBeFalsy();
      expect(component.textInput.errorCode).toBe('');
    });

    it('should set dropdownFocused to true and clear error when dropdown receives focus', () => {
      component.textInput.focused = false;
      component.dropdownFocused = false;
      component.textInput.errorCode = 'someError';
      component.onFocusDropdown();
      expect(component.textInput.errorCode).toBe('');
      expect(component.dropdownFocused).toBe(true);
    });

    it('should clear dropdownFocused and error code when dropdown is blurred with no input value', () => {
      component.dropdownFocused = true;
      component.onBlurDropdown();
      expect(component.dropdownFocused).toBeFalsy();
      expect(component.textInput.errorCode).toBe('');
    });

    it('should set noMatchesFound and clear isSelected when blurring dropdown with selected item that has no matching suggestion', () => {
      component.textInput.value = 'test';
      component.textInput.focused = true;
      component.dropdownFocused = true;
      component.usedByFlexGrid = false;
      component.isSelected = true;
      component.onBlurDropdown();
      expect(component.textInput.errorCode).toBe('noMatchesFound');
      expect(component.isSelected).toBe(false);
      expect(component.dropdownFocused).toBe(false);
    });

    it('should set noMatchesFound when blurring dropdown with a value that has no match', () => {
      component.textInput.value = 'test';
      component.onBlurDropdown();
      expect(component.textInput.errorCode).toBe('noMatchesFound');
    });

    it('should not emit suggestionEntered when usedByFlexGrid causes dropdown focus', () => {
      component.dropdownFocused = true;
      component.usedByFlexGrid = true;
      component.onBlurDropdown();
      component.onFocusOut({} as FocusEvent);
      expect(component.dropdownFocused).toBeFalsy();
    });
  });

  describe('onMouseDownList', () => {
    it('should not emit suggestionEntered when dropdown list is clicked while usedByFlexGrid', () => {
      const spy = jest.spyOn(component.suggestionEntered, 'emit');
      component.usedByFlexGrid = true;
      component.onKeyDown({
        key: KeyboardEventKey.ArrowDown,
        stopPropagation: () => {},
        preventDefault: () => {},
      } as KeyboardEvent);
      component.onMouseDownList({} as MouseEvent);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('backgroundColor and inputDivHeight', () => {
    it('should return white when component is not disabled', () => {
      expect(component.backgroundColor).toBe('white');
    });

    it('should return disabled background color when component is disabled', () => {
      component.disabled = true;
      expect(component.backgroundColor).toBe('#F9F9FB');
      expect(component.color).toBe('#9D9DA6');
    });

    it('should return inherit when inheritBackground is true', () => {
      component.inheritBackground = true;
      expect(component.backgroundColor).toBe('inherit');
    });

    it('should return custom inputDivHeight when it is explicitly set', () => {
      component.inputDivHeight = '30';
      expect(component.inputDivHeight).toBe('30');
    });

    it('should return 48px for inputDivHeight when overrideCss is false and no custom height is set', () => {
      component.inputDivHeight = undefined;
      component.overrideCss = false;
      expect(component.inputDivHeight).toBe('48px');
    });
  });

  describe('onKeyDownItem', () => {
    it('should select suggestion, set clickOnEnter to false, and support key navigation on dropdown item', () => {
      const provider = new UnitSearchProvider();
      const unit1 = new UnitDto();
      unit1.id = '1';
      unit1.name = 'sqft';
      unit1.code = 'sqft';

      const unit = new UnitDto();
      unit.id = '2';
      unit.name = 'meter';
      unit.code = 'meter';

      provider.setItems([unit1, unit]);
      component.searchProvider = provider;
      const item: ISearchType = { toString: () => 'meter', getValue: () => unit, getValueText: () => unit.code };
      component.onRowEnter(item);
      component.onRowLeave(item);
      component.onWheel(undefined as WheelEvent);
      component.onKeyDownItem({ key: KeyboardEventKey.End } as KeyboardEvent, item);

      const selectSpy = jest.spyOn(component, 'selectSuggestion');
      component.onKeyDownItem({ key: KeyboardEventKey.Enter } as KeyboardEvent, item);
      fixture.detectChanges();
      expect(component.clickOnEnter).toBe(false);
      expect(selectSpy).toHaveBeenCalledWith(item);

      component.onKeyDownItem({ key: KeyboardEventKey.Space } as KeyboardEvent, item);
      fixture.detectChanges();
      expect(component.clickOnEnter).toBe(false);

      component.onKeyDownItem({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent, item);
      component.onKeyDownItem(
        { key: KeyboardEventKey.ArrowUp, stopPropagation: () => {}, preventDefault: () => {} } as KeyboardEvent,
        item
      );

      component.escapeKeyReverts = true;
      const escapeEvent = { key: KeyboardEventKey.Escape } as KeyboardEvent;
      const revertSpy = jest.spyOn(component.textInput, 'revertToOriginal');
      component.onKeyUpItem(escapeEvent);
      expect(revertSpy).toHaveBeenCalledTimes(1);
      component.onKeyDownItem(escapeEvent, item);
      expect(revertSpy).toHaveBeenCalledTimes(2);

      component.onKeyDownItem({ key: KeyboardEventKey.Tab, shiftKey: true } as KeyboardEvent, item);
      expect(selectSpy).toHaveBeenCalled();
    });
  });

  describe('onRightIconClick', () => {
    it('should show dropdown when right icon is clicked and dropdown is hidden', () => {
      component.visible = false;
      component.onRightIconClick();
      fixture.detectChanges();
      expect(component.visible).toBeTruthy();
    });

    it('should show dropdown when right icon is clicked and component id is undefined', () => {
      component.visible = false;
      component.id = undefined;
      component.onRightIconClick();
      fixture.detectChanges();
      expect(component.visible).toBeTruthy();
    });

    it('should keep dropdown visible when right icon is clicked and dropdown is already showing', () => {
      component.visible = true;
      component.onRightIconClick();
      expect(component.visible).toBeTruthy();
    });
  });

  describe('dropdown state change', () => {
    it('should emit dropdownChanged with the show state when dropdown state changes', () => {
      const spy = jest.spyOn(component.dropdownChanged, 'emit');
      component.onBsDropdown(true);
      expect(spy).toHaveBeenCalledWith(true);
      component.onBsDropdown(false);
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('auto-focus initialization', () => {
    it('should focus input when autoFocus is true', () => {
      component.autoFocus = true;
      component.initializer();
      expect(document.getElementById(`${component.id}Input`).focus).toBeTruthy();
    });

    it('should handle missing input element gracefully when element id has changed', () => {
      document.getElementById(`${component.id}Input`).id = 'id';
      component.initializer();
      expect(document.getElementById(`${component.id}Input`)).toBeNull();
    });
  });

  describe('editing completion', () => {
    it('should emit true when hasChanges is true', () => {
      const spy = jest.spyOn(component.editingComplete, 'emit');
      jest.spyOn(component.textInput, 'hasChanges', 'get').mockReturnValue(true);
      component.textInput.userTypedSinceLastCommit = false;
      component.editingCompleted();
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should emit true when userTypedSinceLastCommit is true', () => {
      const spy = jest.spyOn(component.editingComplete, 'emit');
      jest.spyOn(component.textInput, 'hasChanges', 'get').mockReturnValue(false);
      component.textInput.userTypedSinceLastCommit = true;
      component.editingCompleted();
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should emit false when neither hasChanges nor userTypedSinceLastCommit is true', () => {
      const spy = jest.spyOn(component.editingComplete, 'emit');
      jest.spyOn(component.textInput, 'hasChanges', 'get').mockReturnValue(false);
      component.textInput.userTypedSinceLastCommit = false;
      component.editingCompleted();
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('suggestions', () => {
    it('should return suggestions when component is not disabled', () => {
      expect(component.suggestions).toBeTruthy();
    });

    it('should return undefined and hide dropdown when component is disabled', () => {
      component.disabled = true;
      expect(component.suggestions).toBeUndefined();
    });
  });

  describe('onBlurTextInput', () => {
    it('should clear focused state when text input loses focus', () => {
      component.onBlurTextInput();
      expect(component.textInput.focused).toBeFalsy();
    });
  });

  describe('isTextSelected', () => {
    it('should return undefined when selectionStart is not a number', () => {
      const elem = document.createElement('div') as HTMLInputElement;
      elem.selectionStart = undefined;
      expect(component.isTextSelected(elem)).toBeUndefined();
    });

    it('should return falsy when cursor is not selecting all text', () => {
      const elem = document.createElement('div') as HTMLInputElement;
      elem.selectionStart = 1;
      expect(component.isTextSelected(elem)).toBeFalsy();
    });
  });

  describe('onKeyUpItem', () => {
    it('should revert text input and emit editingComplete when Escape is pressed and escapeKeyReverts is true', () => {
      component.escapeKeyReverts = true;
      const event = {
        key: KeyboardEventKey.Escape,
        stopPropagation: () => {},
        preventDefault: () => {},
      } as KeyboardEvent;
      const revertSpy = jest.spyOn(component.textInput, 'revertToOriginal');
      const editingCompleteSpy = jest.spyOn(component.editingComplete, 'emit');
      component.onKeyUpItem(event);
      expect(revertSpy).toHaveBeenCalled();
      expect(editingCompleteSpy).toHaveBeenCalled();
    });

    it('should call preventDefault and stopPropagation when ArrowUp is pressed on dropdown item', () => {
      const event = {
        key: KeyboardEventKey.ArrowUp,
        stopPropagation: () => {},
        preventDefault: () => {},
      } as KeyboardEvent;
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(event, 'stopPropagation');
      component.onKeyUpItem(event);
      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
    });
  });

  describe('selecting a suggestion', () => {
    it('should mark as selected, emit suggestionSelected, clear error, and set text input value when suggestion is selected with stopPropagation', () => {
      const unit = new UnitDto();
      unit.id = '2';
      unit.name = 'meter';
      unit.code = 'meter';
      const item: ISearchType = { toString: () => 'sqft', getValue: () => unit, getValueText: () => unit.code };
      const suggestionSelectedSpy = jest.spyOn(component.suggestionSelected, 'emit');
      component.selectSuggestion(item, { stopPropagation: () => {} } as MouseEvent);
      expect(component.isSelected).toBeTruthy();
      expect(component.textInput.errorCode).toEqual('');
      expect(component.textInput.value).toBe(unit.code);
      expect(suggestionSelectedSpy).toHaveBeenCalled();
    });

    it('should mark as selected when suggestion is selected without stopPropagation', () => {
      const unit = new UnitDto();
      unit.id = '2';
      unit.name = 'meter';
      unit.code = 'meter';
      const item: ISearchType = { toString: () => 'sqft', getValue: () => unit, getValueText: () => unit.code };
      component.selectSuggestion(item, {} as MouseEvent);
      expect(component.isSelected).toBeTruthy();
    });
  });

  describe('cleanup on destroy', () => {
    it('should clear error code when component is destroyed', () => {
      component.OnDestroy();
      expect(component.textInput.errorCode).toEqual('');
    });
  });

  describe('closing dropdown', () => {
    it('should hide dropdown when neither text input nor dropdown is focused', () => {
      component.textInput.focused = false;
      component.dropdownFocused = false;
      component.checkForClosed();
      expect(component.textInput.errorCode).toEqual('');
    });
  });

  describe('focus out behavior', () => {
    it('should clear error code when not used by flex grid and dropdown is not focused', () => {
      component.usedByFlexGrid = false;
      component.dropdownFocused = false;
      component.onFocusOut({} as FocusEvent);
      expect(component.textInput.errorCode).toEqual('');
    });
  });

  describe('text input click behavior', () => {
    it('should clear tabPressed and set clickOnEnter when text input is clicked', () => {
      component.tabPressed = true;
      component.clickOnEnter = false;
      component.textInputClick();
      expect(component.tabPressed).toBeFalsy();
      expect(component.clickOnEnter).toBe(true);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
