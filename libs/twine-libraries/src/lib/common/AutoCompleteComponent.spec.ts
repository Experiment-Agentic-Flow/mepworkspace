import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { MatIconModule } from "@angular/material/icon";
import { FormsModule } from '@angular/forms';
import { Key } from '@grapecity/wijmo';

import { AutoCompleteComponent } from "./AutoCompleteComponent"
import { TextInputComponent } from "./textinput/TextInputComponent"
import { TextInputErrorComponent } from "./textinput/TextInputErrorComponent"
import { InputLabelComponent } from "./inputlabel/InputLabelComponent";
import { ErrorMessagesComponent } from "./errormessages/ErrorMessagesComponent";
import { TextInputLogic } from "./textinput/TextInputLogic";
import { UnitSearchProvider, ISearchType } from "./autoComplete/SearchProviders"
import { UnitDto } from '@hcworkspace/twine-persist';
import { TestHelper } from "../../test/TestHelper"
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { EventEmitter } from "@angular/core";

describe(AutoCompleteComponent.name, () => {
  let component: AutoCompleteComponent;
  let fixture: ComponentFixture<AutoCompleteComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AutoCompleteComponent, TextInputComponent, InputLabelComponent, TextInputErrorComponent, ErrorMessagesComponent],
      imports: [MatIconModule, FormsModule, TranslocoTestingModule, TranslocoLocaleModule.init()]
    });
  }));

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
    unit.unit = "ft";
    unit.abbreviations = "FT";
    units.push(unit);

    unit = new UnitDto();
    unit.id = "2";
    unit.name = "Meters";
    unit.unit = "m";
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

  it("should create", () => {
    expect(component).toBeDefined();
  });

  it('should have required elements', () => {
    expect(component.textInput).toBeDefined();
    expect(component.searchProvider).toBeDefined();
    expect((component.searchProvider as UnitSearchProvider).hasItems).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${component.id}Bar`, `${component.id}Button`, `${component.id}DropDown`, `${component.id}Input`]);
    helper.cantHaveIds([`${component.id}Error`]);

    let input = helper.getById<HTMLInputElement>(`${component.id}Input`);
    expect(input.placeholder).toBe(component.placeHolder);
  });

  it('onKeyUp', () => {
    component.textInput.value = "";
    component.shouldGetSuggestions = false;
    component.id = "ac";
    component.onKeyUp({keyCode: Key.Space} as KeyboardEvent);
    expect(component.textInput.errorCode).toBe("");
    component.onKeyUp({keyCode: Key.Tab} as KeyboardEvent);
    component.textInput.value = "abc";
    component.id = "ac";
    component.onKeyUp({keyCode: Key.Space} as KeyboardEvent);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();
  })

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
    })

  it('should show error when no matches found', () => {
    component.textInput.value = "a";
    component.onKeyUp({ code: 'a' } as KeyboardEvent);
    expect(component.textInput.errorCode).toBe('noMatchesFound')

    component.textInput.errorCode = "";
    component.onKeyUp({ keyCode: Key.Enter } as KeyboardEvent);
    expect(component.textInput.hasError).toBeFalsy();

    component.textInput.errorCode = "error";
    component.onKeyUp({ keyCode: Key.Enter } as KeyboardEvent);
    fixture.detectChanges();
    expect(component.textInput.hasError).toBeTruthy();
  });

  it('onKeyDown', () => {
    component.keyIndex = -1;
    component.onKeyDown({keyCode: Key.Enter} as KeyboardEvent)
    expect(component.keyIndex).toBe(-1);
    component.keyIndex = 1;
    component.onKeyDown({keyCode: Key.Enter} as KeyboardEvent)
    expect(component.keyIndex).toBe(1);
    component.onKeyDown({keyCode: Key.Tab} as KeyboardEvent)
    component.textInput.errorCode = "error";
    component.onKeyDown({keyCode: Key.Tab} as KeyboardEvent);
    fixture.detectChanges();   
    expect(component.textInput.hasError).toBeTruthy();
  });

  it('should get focus', () => {
    component.OnFocusEventAutoComplete = undefined;
    component.onFocus()
    expect(component.textInput.focused).toBe(true);

    component.OnFocusEventAutoComplete = new EventEmitter();
    const spy = spyOn(component.OnFocusEventAutoComplete, 'emit')
    component.onFocus()
    expect(spy).toHaveBeenCalled();

    component.onFocusOut();
    expect(component.textInput.focused).toBeFalsy();

    component.onFocusDropdown();
    expect(component.textInput.errorCode).toBe("");        
    expect(component.dropdownFocused).toBe(true);

    const checkForClosedSpy = spyOn(component, 'checkForClosed');
    component.onBlurDropdown();
    expect(component.dropdownFocused).toBeFalsy();    
    expect(component.textInput.errorCode).toBe('noMatchesFound');
    expect(checkForClosedSpy).toHaveBeenCalled();
    
    component.isSelected = true;
    component.onBlurDropdown();
    expect(component.textInput.errorCode).toBe("");
    expect(component.isSelected).toBe(false);    
  })

  it('should get correct background color', () => {
    component.backgroundColor;
    expect(component.backgroundColor).toBe('white');

    component.disabled = true;
    component.color;
    component.backgroundColor;
    expect(component.backgroundColor).toBe('#F9F9FB');

    component.inheritBackground = true;
    component.backgroundColor;
    expect(component.backgroundColor).toBe('inherit');

    component.inputDivHeight = "30";    
    component.inputDivHeight;
    expect(component.inputDivHeight).toBe("30");
  });

  it('should select suggestion and hide dropdown with onKeyDownItem', () => {
    let item: ISearchType;
    component.onKeyDownItem({ keyCode: Key.End } as KeyboardEvent, item);
    const spy = spyOn(component, 'selectSuggestion')
    component.onKeyDownItem(({ keyCode: Key.Enter } || { keyCode: Key.Space }) as KeyboardEvent, item);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('onRightIconClick', () => {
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
    expect(component.visible).toBeFalsy();
  })
});
