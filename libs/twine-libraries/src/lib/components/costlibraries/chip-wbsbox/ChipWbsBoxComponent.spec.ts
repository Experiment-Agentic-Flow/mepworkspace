import { ComponentFixture, TestBed, async } from "@angular/core/testing"

import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { NgModule } from "@angular/core"
import { DomSanitizer } from "@angular/platform-browser"
import { MatIconModule, MatIconRegistry } from "@angular/material/icon";

import { TestHelper } from "../../../../test/TestHelper"
import { ChipWbsBoxComponent } from "./ChipWbsBoxComponent"
import { ChipComponent, ChipTypes, FilterChipConfig, InputChipConfig, ChipItem } from "../../../components/costlibraries/chip/ChipComponent";
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { TextInputErrorComponent } from '../../../common/textinput/TextInputErrorComponent';
import { InputLabelComponent } from '../../../common/inputlabel/InputLabelComponent';
import { ErrorMessagesComponent } from '../../../common/errormessages/ErrorMessagesComponent';

describe(ChipWbsBoxComponent.name, () => {
    let component: ChipWbsBoxComponent;
    let fixture: ComponentFixture<ChipWbsBoxComponent>;

    beforeEach(async(() => {
     TestBed.configureTestingModule({
        declarations: [ ChipWbsBoxComponent, ChipComponent, TextInputComponent, TextInputErrorComponent, ErrorMessagesComponent,
                        InputLabelComponent ],
        imports: [ FormsModule, HttpClientModule, MatIconModule ],
        providers: [ ]
     })
    .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ChipWbsBoxComponent);
        component = fixture.componentInstance;
        component.id = "wbsbox";
        component.maxLength = 30;
        component.config = new FilterChipConfig();
        // Needed or test may fail
        component.itemsSource = [];
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    //Type2 chips
    it("should have required UI items", () => {
        const helper = new TestHelper(fixture.debugElement);
        // Must have these
        helper.mustHaveIds([component.id, component.id + "-title"]);

        // And this by className
        const cls = "chip-wbsbox-title";
        let el = TestHelper.findElement(fixture.debugElement, nl => nl.className === cls);
        expect(el).toBeTruthy(`${cls} isn't defined`);
        expect(el.hidden).toBeFalsy(`${cls} isn't visible`);

        expect(component.config.isReadOnly).toBeTruthy();
        expect(component.config.useBsDropdown).toBeFalsy();
        expect(component.itemsSource).toBeDefined();
        expect(component.itemsSource.length).toBe(0);
    });

    it("should have default values", () => {
        expect(component.textInput.focused).toBeFalsy;
        expect(component.textInput.value).toBeUndefined;
        expect(component.textInput.hasError).toBeFalsy();
    });

    it("should be focused or focused out", () => {
        component.onFocus(event);
        fixture.detectChanges();
        expect(component.textInput.focused).toBeTruthy;

        component.onFocusOut(event);
        fixture.detectChanges();
        expect(component.textInput.focused).toBeTruthy;
    });

    it("should not create with chip-wbs more than 30 char length", () => {
        const maxLength = (component.config as InputChipConfig).maxLength;
        let longText = "";
        for (let ix = 0; ix < maxLength + 1; ix++)
          longText += "0";

        component.textInput.value = longText;
        component.validateNameKey();
        expect(component.textInput.errorCode).toBeTruthy();
        expect(component.textInput.errorCode).toBe('FieldDataError_ChipNameMaxLength');
    });

    it("should be focused", () => {
        component.onFocus(event);
        fixture.detectChanges();
        expect(component.textInput.focused).toBeTruthy();
    });

    it("should be focused out", () => {
        component.validateNameBlur();
        fixture.detectChanges();
        expect(component.textInput.errorCode).toBeTruthy;
    });

});
