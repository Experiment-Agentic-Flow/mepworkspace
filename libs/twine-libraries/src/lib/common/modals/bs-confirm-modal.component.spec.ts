import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from "../../../test/TestHelper"
import { Key } from "wijmo/wijmo"

import { BsConfirmModalComponent, ConfirmModalData } from "./bs-confirm-modal.component";
import { PrimaryButtonComponent } from "../buttons/PrimaryButtonComponent";
import { InputLabelComponent } from "../inputlabel/InputLabelComponent";
import { TextInputComponent } from "../textinput/TextInputComponent"
import { TextInputErrorComponent } from "../textinput/TextInputErrorComponent"
import { ErrorMessagesComponent } from "../errormessages/ErrorMessagesComponent";
import { CostCenterDto } from "../../../../../../apps/twineui/src/app/dto/costcenter";

describe(BsConfirmModalComponent.name, () => {
    let component: BsConfirmModalComponent;
    let fixture: ComponentFixture<BsConfirmModalComponent>;
    const confirmText = "remove";

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ BsConfirmModalComponent, PrimaryButtonComponent, InputLabelComponent, TextInputComponent, TextInputErrorComponent, ErrorMessagesComponent ],
            imports: [FormsModule, MatIconModule, RouterTestingModule]
        })
        .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(BsConfirmModalComponent);
        component = fixture.componentInstance;
        component.id = "bs-simple";
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('has required UI', () => {
        const data = createConfirmData(false);
        component.init(data);
        component.show();

        fixture.detectChanges();
        expect(document.activeElement.id).toBe(`logic-${component.id}`);
        expect(component.okDisabled).toBeTruthy();
        expect(component.focused).toBeTruthy();

        const helper = new TestHelper(fixture.debugElement);
        helper.mustHaveIds([component.id, `title-${component.id}`, `paragraphs-${component.id}`, `label-${component.id}`, `name-text-${component.id}`, `buttons-${component.id}`]);
    });

    it("should work with confirmText", () => {
        const data = createConfirmData(false);
        component.init(data);
        component.show();
  
        fixture.detectChanges();
        
        component.value = confirmText;
        fixture.detectChanges();
        expect(component.okDisabled).toBeFalsy();

        component.value = confirmText.substr(0, confirmText.length - 1);
        component.onKeyDown({keyCode: Key.Enter} as KeyboardEvent);
        fixture.detectChanges();
        expect(component.okDisabled).toBeTruthy();
    });

    it("should work w/ validators", () => {
        const data = createConfirmData(true);
        component.init(data);
        component.show();

        component.value = "012345678901234567890123456789a";
        fixture.detectChanges();
        expect(component.errorCode).toBe("FieldDataError_FieldMustBeFewerChars");

        component.value = "  ";
        component.onKeyDown({keyCode: Key.Enter} as KeyboardEvent);
        fixture.detectChanges();
        expect(component.errorCode).toBe("FieldDataError_FieldIsRequired");

        component.value = "  aa  ";
        component.onKeyDown({keyCode: Key.Enter} as KeyboardEvent);
        fixture.detectChanges();
        expect(component.errorCode).toBe("");
        expect(component.value).toBe("aa");

        component.value = "";
        component.onKeyDown({keyCode: Key.Enter} as KeyboardEvent);
        fixture.detectChanges();
        expect(component.okDisabled).toBeTruthy();
    });

    it("can focus out", () => {
        const data = createConfirmData(true);
        component.init(data);
        component.show();

        component.value = "  ";
        component.onFocusOut();

        fixture.detectChanges();
        expect(component.focused).toBeFalsy();
        expect(component.errorCode).toBe("FieldDataError_FieldIsRequired");

        component.value = "aa";
        component.onFocusOut();

        fixture.detectChanges();
        expect(component.errorCode).toBe("");
    });

    function createConfirmData(validate: boolean): ConfirmModalData {
        const data = new ConfirmModalData();
        data.width = "460px";

        data.title = "Title";
        data.paragraphs = ["Paragraph"];
        data.okText = "OK";

        data.confirmText = confirmText;
        data.inputLabel = "Label";
        data.inputLength = CostCenterDto.constraints.name.maxLength + 1;

        if (validate) {
            data.validatorKey = (logic: any) => {
                if (logic.value.length > CostCenterDto.constraints.name.maxLength) {
                    logic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
                    logic.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
                    return false;
                }
                logic.errorCode = "";
                return true;
            };
            data.validatorBlur = (logic: any) => {
                if (!logic.hasChanges) {
                    return true;
                }
                if (!logic.hasValue) {
                    logic.errorCode = 'FieldDataError_FieldIsRequired';
                    return false;
                }
        
                logic.value = logic.value.trim();
                return true;
            };
        }
                
        data.cancelText = "Cancel";

        return data;
    }
});