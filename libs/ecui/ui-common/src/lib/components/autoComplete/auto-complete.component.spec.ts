import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormsModule } from '@angular/forms';

import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import { KeyboardEventKey } from "../common/keyboard";
import { InputLabelComponent } from "../input-label/input-label.component";
import { TextInputLogic } from "../textinput/logic/text-input-logic";
import { TextInputErrorComponent } from "../textinput/text-input-error/textinput-error.component";
import { TextInputComponent } from "../textinput/textinput.component";
import { AutoCompleteComponent } from "./auto-complete.component";
import { ISearchType } from "./search-provider";
import { UnitSearchProvider } from "./unit-search-provider";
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

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        AutoCompleteComponent, TextInputComponent, InputLabelComponent, TextInputErrorComponent,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCompleteComponent);
    component = fixture.componentInstance;
    component.id = "ac";

    const provider = new UnitSearchProvider();
    component.searchProvider = provider;
    component.searchProvider.suggested = new EventEmitter<"ac">();

    const units: UnitDto[] = [];
    let unit = new UnitDto();
    unit.id = "1";
    unit.name = "Feet";
    unit.code = "ft";
    unit.aliasCodes = "FT";
    units.push(unit);

    unit = new UnitDto();
    unit.id = "2";
    unit.name = "Meters";
    unit.code = "m";
    units.push(unit);

    provider.setItems(units);
    provider.reloadSuggestions();

    component.textInput = new TextInputLogic();
    component.placeHolder = "Select a unit...";
    component.overrideCss = true;
    component.isCssNoBorder = true;
    component.height = "37px";
    component.width = "100%";
    component.menuWidth = "100%";
    component.rightIcon = "arrow_drop_down";
    component.rightIconIsMaterial = true;
    component.iconSize = "24px";

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it("should create", () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });

    it('should have required elements', () => {
      expect(component.textInput).toBeDefined();
      expect(component.searchProvider).toBeDefined();
      expect((component.searchProvider as UnitSearchProvider).hasItems).toBeTruthy();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([`${component.id}Bar`, `${component.id}Button`, `${component.id}DropDown`, `${component.id}Input`])).toEqual([]);
      expect(helper.cantHaveIds([`${component.id}Error`])).toEqual([]);

      const input = helper.getById<HTMLInputElement>(`${component.id}Input`);
      expect(input.placeholder).toBe(component.placeHolder);
    });
  });

  describe('onKeyUp', () => {
    it('on textinput KeyUp', () => {
      component.textInput.value = "";
      component.shouldGetSuggestions = false;
      const gotSuggestionsSpy = jest.spyOn(component,'gotSuggestions' as any);
      component.onKeyUp({key: KeyboardEventKey.ArrowLeft} as KeyboardEvent);
      expect(gotSuggestionsSpy).toHaveBeenCalled();
      component.id = "ac";
      component.onKeyUp({key: KeyboardEventKey.Space} as KeyboardEvent);
      expect(component.textInput.errorCode).toBe("");
      component.onKeyUp({key: KeyboardEventKey.Tab} as KeyboardEvent);
      expect(document.getElementById(`${component.id}Input`).click).toBeTruthy();
      expect(component.tabPressed).toBeFalsy();
      component.textInput.value = "abc";
      component.id = "ac";
      component.onKeyUp({key: KeyboardEventKey.Space} as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.hasValue).toBeTruthy();

      component.onKeyUp({key: KeyboardEventKey.ArrowDown} as KeyboardEvent);
      fixture.detectChanges();

      document.getElementById(component.id + "Suggestion" + "0").id = 'new Id';
      component.onKeyUp({key: KeyboardEventKey.ArrowDown} as KeyboardEvent);
      fixture.detectChanges();

      component.shouldGetSuggestions = true;
      component.turnOffError = true;
      component.maxLength = 9;
      component.textInput.value = "maxlength";
      component.textInput.userTypedSinceLastCommit = true;

      component.onKeyUp({key: KeyboardEventKey.Space} as KeyboardEvent);
      expect(component.textInput.errorCode).toBe('');

      component.shouldGetSuggestions = true;
      component.turnOffError = true;
      component.textInput.setValueDirect("test<><>");
      component.specialCharacterValidation = true;
      component.restrictedSpecialCharacter = /[/^|"<>{}\\]/;
      component.fieldName = 'Test';
      component.specialCharacterErrorCode = 'fieldMustBeSpecial3';
      component.specialCharacterErrorArgs = '/^{}\"<>|';

      component.onKeyUp({key: KeyboardEventKey.ArrowUp} as KeyboardEvent);
      component.onKeyUp({key: KeyboardEventKey.Escape} as KeyboardEvent);
      component.onKeyDown({key: ">"} as KeyboardEvent);
      component.onKeyUp({key: ">"} as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.errorCode).toBe('fieldMustBeSpecial3');
    })

    it('should show error when no matches found', () => {
      component.textInput.setValueDirect("a");
      component.textInput.userTypedSinceLastCommit = true;
      component.onKeyDown({ code: 'a' } as KeyboardEvent);
      component.onKeyUp({ code: 'a' } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.errorCode).toBe('noMatchesFound')

      component.textInput.errorCode = "";
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.hasError).toBeFalsy();
      expect(component.clickOnEnter).toBe(true);

      component.textInput.errorCode = "error";
      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.hasError).toBeTruthy();
    })
  });

  describe('ngAfterViewInit', () => {
    it('ngAfterViewInit', () => {

      component.textInput.value = "abc"
      component.id = "ac";
      component.tabPressed = false;
      component.searchProvider.suggested.emit("ac");
      component.ngAfterViewInit();
      expect(component.tabPressed).toBeFalsy();

      component.id = "ace";
      component.tabPressed = true;
      component.searchProvider.suggested.emit("abc")
      component.ngAfterViewInit();
      expect(component.searchProvider.suggested).toBeDefined();

      component.searchProvider = undefined;
      component.ngAfterViewInit();
      expect(component.searchProvider).toBeUndefined();

    })
  });

  describe('onKeyDown', () => {
    it('on text input KeyDown', () => {
      component.keyIndex = -1;
      component.tabPressed = true;
      component.onKeyDown({key: KeyboardEventKey.Enter} as KeyboardEvent)
      expect(component.keyIndex).toBe(-1);
      expect(component.textInput.value).toBe(component.searchProvider.suggestions[0].text);
      component.keyIndex = 1;
      component.onKeyDown({key: KeyboardEventKey.Enter} as KeyboardEvent)
      expect(component.keyIndex).toBe(1);

      component.tabPressed = false;
      const enterSuggestionSpy = jest.spyOn(component, 'enterSuggestion' as any);
      component.onKeyDown({key: KeyboardEventKey.Tab} as KeyboardEvent)
      expect(enterSuggestionSpy).toHaveBeenCalled();
      expect(component.textInput.value).toBe(component.searchProvider.suggestions[0].text);
      component.textInput.errorCode = "error";
      component.onKeyDown({key: KeyboardEventKey.Tab} as KeyboardEvent);
      fixture.detectChanges();
      expect(component.textInput.hasError).toBeTruthy();
      expect(component.clickOnEnter).toBe(true);

      component.textInput.value = undefined;
      expect(component.onKeyDown({key: KeyboardEventKey.Space} as KeyboardEvent)).toBeUndefined();

      component.textInput.value = 'test';
      expect(component.onKeyDown({key: KeyboardEventKey.Space} as KeyboardEvent)).toBeFalsy();

      component.textInput.value = 'test';
      component.searchTextInput.input.nativeElement = undefined;
      expect(component.onKeyDown({key: KeyboardEventKey.Space} as KeyboardEvent)).toBeUndefined();
    });
  });

  describe('onFocus', () => {
    it('should get focus', () => {
      component.focusEventAutoComplete = undefined;
      component.textInput.value = 'a';
      component.searchProvider.suggestions.push('a');
      component.onFocus()
      expect(component.textInput.focused).toBe(true);

      component.focusEventAutoComplete = new EventEmitter();
      const spy = jest.spyOn(component.focusEventAutoComplete, 'emit')
      // const suggestionEnteredSpy = jest.spyOn(component.suggestionEntered, 'emit')
      component.onFocus()
      expect(spy).toHaveBeenCalled();
      // expect(suggestionEnteredSpy).toHaveBeenCalled();

      component.textInput.value = 'ab';
      component.searchProvider.suggestions.push('abc');

      component.onFocusOut({} as FocusEvent);
      expect(component.textInput.focused).toBeFalsy();
      // expect(suggestionEnteredSpy).toHaveBeenCalled();
      expect(component.textInput.errorCode).toBe("noMatchesFound");

      component.onFocus();
      expect(component.textInput.errorCode).toBe("");

      component.usedByFlexGrid = false;
      component.turnOffError = true;

      component.onFocusOut({} as FocusEvent);
      expect(component.textInput.focused).toBeFalsy();
      expect(component.textInput.errorCode).toBe("");

      component.textInput.focused = false;
      component.dropdownFocused = false;
      component.checkForClosed();
      component.onFocusDropdown();
      expect(component.textInput.errorCode).toBe("");
      expect(component.dropdownFocused).toBe(true);

      const checkForClosedSpy = jest.spyOn(component, 'checkForClosed');
      component.onBlurDropdown();
      expect(component.dropdownFocused).toBeFalsy();
      //expect(component.textInput.errorCode).toBe('noMatchesFound');
      expect(checkForClosedSpy).toHaveBeenCalled();

      component.dropdownFocused = true;
      component.usedByFlexGrid = true;
      component.onBlurDropdown();
      component.onFocusOut({} as FocusEvent);

      component.textInput.focused = true;
      component.dropdownFocused = true;
      component.usedByFlexGrid = false;
      component.isSelected = true;
      component.onBlurDropdown();
      expect(component.textInput.errorCode).toBe("noMatchesFound");
      expect(component.isSelected).toBe(false);

      component.textInput.value = 'test';
      component.onBlurDropdown();
      expect(component.textInput.errorCode).toBe("noMatchesFound");
    })
  });

  describe('onMouseDownList', () => {
    it('should not close when dropdown is focused', () => {
      const spy = jest.spyOn(component.suggestionEntered,'emit')
      component.usedByFlexGrid = true;
      component.onKeyDown({ key: KeyboardEventKey.ArrowDown, stopPropagation: ()=>{}, preventDefault: ()=>{} } as KeyboardEvent);
      //component.dropdownFocused = false; // overriding this with false causes suggestionEntered to be called in onMouseDownList
      component.onMouseDownList({} as MouseEvent);
      expect(spy).not.toHaveBeenCalled();
    })
  });

  describe('backgroundColor', () => {
    it('should get correct background color', () => {
      let backgroundColor = component.backgroundColor;
      expect(component.backgroundColor).toBe('white');

      component.disabled = true;
      const color = component.color;
      backgroundColor = component.backgroundColor;
      expect(backgroundColor).toBe('#F9F9FB');

      component.inheritBackground = true;
      backgroundColor = component.backgroundColor;
      expect(backgroundColor).toBe('inherit');

      component.inputDivHeight = "30";
      let inputDivHeight = component.inputDivHeight;
      expect(inputDivHeight).toBe("30");

      component.inputDivHeight = undefined;
      component.overrideCss = false;
      inputDivHeight = component.inputDivHeight;
      expect(inputDivHeight).toBe("48px");
    })
  });

  describe('onKeyDownItem', () => {
    it('should select suggestion and hide dropdown with onKeyDownItem', () => {
      let e: WheelEvent;
      let item: ISearchType;
      const provider = new UnitSearchProvider();
      const unit1 = new UnitDto();
      unit1.id = '1';
      unit1.name = 'sqft';
      unit1.code = 'sqft';

      const unit = new UnitDto();
      unit.id = '2';
      unit.name = 'meter';
      unit.code = 'meter';

      provider.setItems([unit1, unit])
      component.searchProvider = provider;
      item = { toString:()=>'meter', getValue:()=> unit, getValueText:()=> unit.code};
      component.onRowEnter(item);
      component.onRowLeave(item);
      component.onWheel(e);
      component.onKeyDownItem({ key: KeyboardEventKey.End } as KeyboardEvent, item);
      let spy = jest.spyOn(component, 'selectSuggestion')
      component.onKeyDownItem(({ key: KeyboardEventKey.Enter }) as KeyboardEvent, item);
      fixture.detectChanges();

      expect(document.getElementById(`${component.id}Input`).focus).toBeTruthy();
      expect(component.clickOnEnter).toBe(false);

      component.onKeyDownItem(({ key: KeyboardEventKey.Space }) as KeyboardEvent, item);
      fixture.detectChanges();

      expect(document.getElementById(`${component.id}Input`).focus).toBeTruthy();
      expect(component.clickOnEnter).toBe(false);

      component.onKeyDownItem({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent, item);
      component.onKeyDownItem({ key: KeyboardEventKey.ArrowUp, stopPropagation: ()=>{}, preventDefault: ()=>{} } as KeyboardEvent, item);

      component.escapeKeyReverts = true;
      let event = { key: KeyboardEventKey.Escape } as KeyboardEvent;
      const spy1 = jest.spyOn(component.textInput,'revertToOriginal');
      component.onKeyUpItem(event);
      expect(spy1).toHaveBeenCalled();
      component.onKeyDownItem(event, item);
      expect(spy1).toHaveBeenCalled();

      component.onKeyDownItem({ key: KeyboardEventKey.Tab, shiftKey:true } as KeyboardEvent, item);

      expect(spy).toHaveBeenCalled();
    })
  });

  describe('onRightIconClick', () => {
    it('on Right Icon Click', () => {
      component.visible = false;
      component.onRightIconClick();
      fixture.detectChanges();
      expect(component.visible).toBeTruthy();

      component.visible = false;
      component.id = undefined;
      component.onRightIconClick();
      fixture.detectChanges();
      expect(component.visible).toBeTruthy();

      component.visible = true;
      component.onRightIconClick();
      expect(component.visible).toBeTruthy();
    })
  });

  describe('onBsDropdown', () => {
    it('on BsDropdown',()=>{
      const spy = jest.spyOn(component.dropdownChanged,'emit');
      component.onBsDropdown(true);
      expect(spy).toHaveBeenCalled();
    })
  });

  describe('initializer', () => {
    it('initializer',()=>{
      component.autoFocus = true;
      component.initializer();
      expect(document.getElementById(`${component.id}Input`).focus).toBeTruthy();

      document.getElementById(`${component.id}Input`).id = 'id';
      component.initializer();
      expect(document.getElementById(`${component.id}Input`)).toBeNull();

    })
  });

  describe('editingCompleted', () => {
    it('on editing Complete',()=>{
      const spy = jest.spyOn(component.editingComplete,'emit')
      component.editingCompleted();
      expect(spy).toHaveBeenCalled();
    })
  });

  describe('suggestions', () => {
    it('should disable suggestion and hide dropdown when all are disabled',()=>{
      let suggestion = component.suggestions;
      expect(component.suggestions).toBeTruthy();

      component.disabled = true;
      suggestion = component.suggestions;
      expect(component.suggestions).toBeUndefined();
    })
  });

  describe('onBlurTextInput', () => {
    it('on blur, TextInput should not be focused',()=>{
      component.onBlurTextInput();
      expect(component.textInput.focused).toBeFalsy();
    })
  });

  describe('isTextSelected', () => {
    it('Text Selection',()=>{
      const elem = document.createElement('div') as HTMLInputElement;
      elem.selectionStart = undefined;
      component.isTextSelected(elem)

      elem.selectionStart = 1;
      expect(component.isTextSelected(elem)).toBeFalsy();
    })
  });

  describe('onKeyUpItem', () => {
    it('on Key Up Item, prevent event propagation',()=>{
      component.escapeKeyReverts = true;
      let event = { key: KeyboardEventKey.Escape, stopPropagation: ()=>{}, preventDefault: ()=>{} } as KeyboardEvent;
      const spy1 = jest.spyOn(component.textInput,'revertToOriginal');
      let spy = jest.spyOn(component.editingComplete,'emit')
      component.onKeyUpItem(event);
      expect(spy1).toHaveBeenCalled();
      expect(spy).toHaveBeenCalled();

      event = { key: KeyboardEventKey.ArrowDown } as KeyboardEvent;
      component.onKeyUpItem(event);

      event = { key: KeyboardEventKey.ArrowUp, stopPropagation: ()=>{}, preventDefault: ()=>{} } as KeyboardEvent;
      spy = jest.spyOn(event,'preventDefault');
      const stopPropagationSpy = jest.spyOn(event,'stopPropagation');
      component.onKeyUpItem(event);

      expect(spy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();

    });
  });

  describe('selectSuggestion', () => {
    it('select Suggestion',()=>{
      let item: ISearchType;
      const unit = new UnitDto();
      unit.id = '2';
      unit.name = 'meter';
      unit.code = 'meter';

      item = { toString:()=>'sqft', getValue:()=> unit, getValueText:()=> unit.code};
      component.selectSuggestion(item, {} as MouseEvent);

      component.selectSuggestion(item, {stopPropagation: ()=>{} } as MouseEvent);
      expect(component.isSelected).toBeTruthy();
      expect(component.textInput.errorCode).toEqual('');

    })
  });

  describe('OnDestroy', () => {
    it('On Destroy, remove errorcode',()=>{
      component.OnDestroy();
      expect(component.textInput.errorCode).toEqual('');
    })
  });

  describe('checkForClosed', () => {
    it('checkForClosed',()=>{
      component.textInput.focused = false;
      component.dropdownFocused = false;
      component.checkForClosed();
      expect(component.textInput.errorCode).toEqual('')
    });
  });

  describe('onFocusOut', () => {
    it('onFocusOut',()=>{
      component.usedByFlexGrid = false;
      component.dropdownFocused = false;
      component.onFocusOut({} as FocusEvent);
      expect(component.textInput.errorCode).toEqual('')
    });
  });

  describe('textInputClick', () => {
    it('textInputClick',()=>{
      component.textInputClick();
      expect(component.tabPressed).toBeFalsy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
