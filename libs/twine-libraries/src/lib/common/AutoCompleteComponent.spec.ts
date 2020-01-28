import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { MatIconModule } from "@angular/material/icon";
import { FormsModule } from '@angular/forms';

import { AutoCompleteComponent } from "./AutoCompleteComponent"
import { TextInputComponent } from "./textinput/TextInputComponent"
import { TextInputErrorComponent } from "./textinput/TextInputErrorComponent"
import { InputLabelComponent } from "./inputlabel/InputLabelComponent";
import { ErrorMessagesComponent } from "./errormessages/ErrorMessagesComponent";
import { TextInputLogic } from "./textinput/TextInputLogic";
import { UnitSearchProvider } from "./autoComplete/SearchProviders"
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { TestHelper } from "../../test/TestHelper"
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";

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
      component.height="37px";
      component.width="100%";
      component.menuWidth="100%";
      component.rightIcon="arrow_drop_down";
      component.rightIconIsMaterial=true;
      component.iconSize="24px";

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

  it('should show error when no matches found', () => {
    component.textInput.value = "a" ;
    component.onKeyUp({code: 'a'} as KeyboardEvent);
    fixture.detectChanges();

    expect(component.textInput.errorCode).toBe('noMatchesFound')
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${component.id}Error`]);
  });
});
