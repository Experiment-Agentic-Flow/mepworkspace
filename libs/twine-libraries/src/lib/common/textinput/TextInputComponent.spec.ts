import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { TestHelper } from "../../../test/TestHelper"
import { TextInputComponent } from "./TextInputComponent"
import { TextInputErrorComponent } from "./TextInputErrorComponent"
import { BaseInputLogic } from "./BaseInputLogic"
import { TextInputLogic, TextInputValidator } from "./TextInputLogic";
import { InputLabelComponent } from "../inputlabel/InputLabelComponent";
import { ErrorMessagesComponent } from "../errormessages/ErrorMessagesComponent";

describe(TextInputComponent.name, () => {
  let comp: TextInputComponent;
  let fixture: ComponentFixture<TextInputComponent>;

  beforeEach(async(() => {
      TestBed.configureTestingModule({
          declarations: [TextInputComponent, InputLabelComponent, TextInputErrorComponent, ErrorMessagesComponent],
          imports: [FormsModule, MatIconModule]
      });
  }));

  beforeEach(() => {
      fixture = TestBed.createComponent(TextInputComponent);
      comp = fixture.componentInstance;
      comp.id = "ti";
      comp.textInput = new TextInputLogic();
      fixture.detectChanges();
  });

  it("should create", () => {
    expect(comp).toBeDefined();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${comp.id}Bar`, comp.id]);
    helper.cantHaveIds([`${comp.id}Error`]);
  });

  it("can focus", () => {
    spyOn(comp.focus, 'emit');
    comp.onFocus();
    fixture.detectChanges();
    expect(comp.focus.emit).toHaveBeenCalled();
    expect(comp.textInput.focused).toBeTruthy();
    expect(comp.cssBorderBottom).toBe(BaseInputLogic.focusedBorderBottom);

    spyOn(comp.focusout, 'emit');
    comp.onFocusOut();
    fixture.detectChanges();
    expect(comp.textInput.focused).toBeFalsy();
    expect(comp.focusout.emit).toHaveBeenCalled();
    expect(comp.cssBorderBottom).toBe("3px solid #009AD9");
  });

  it("can focus out w/ input", ()=> {
    comp.textInput.value = "a";
    fixture.detectChanges();
    expect(comp.textInput.hasChanges).toBeTruthy();

    spyOn(comp.editingComplete, 'emit');
    comp.onFocusOut();
    fixture.detectChanges();
    expect(comp.textInput.hasChanges).toBeTruthy();
    expect(comp.editingComplete.emit).toHaveBeenCalled();
  })

  it("can accept input w/ Enter", () => {
    spyOn(comp.editingComplete, 'emit');
    spyOn(comp.focusout, 'emit');

    comp.onFocus();
    comp.textInput.value = "a";
    comp.onKeyUp({keyCode: 13} as KeyboardEvent);
    fixture.detectChanges();

    expect(comp.textInput.hasChanges).toBeTruthy();
    expect(comp.editingComplete.emit).toHaveBeenCalled();
    expect(comp.focusout.emit).toHaveBeenCalled();
  });

  it("can accept input when focus out", () => {
    spyOn(comp.editingComplete, 'emit');
    spyOn(comp.focusout, 'emit');

    comp.onFocus();
    comp.textInput.value = "a";
    comp.onFocusOut();
    fixture.detectChanges();

    expect(comp.textInput.hasChanges).toBeTruthy();
    expect(comp.editingComplete.emit).toHaveBeenCalled();
    expect(comp.focusout.emit).toHaveBeenCalled();
  });

  it("can handle input error", () => {
    comp.textInput.validatorKey = () => { return TextInputValidator.validateMinLength(comp.textInput, 3); };
    comp.onFocus();
    comp.textInput.value = "a";
    fixture.detectChanges();

    expect(comp.textInput.hasError).toBeTruthy();
    expect(comp.textInput.errorCode).toBe('FieldDataError_FieldMustBeMoreChars');

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${comp.id}Error`]);
    expect(comp.cssBorderBottom).toBe(BaseInputLogic.errorBorderBottom);
  });
});