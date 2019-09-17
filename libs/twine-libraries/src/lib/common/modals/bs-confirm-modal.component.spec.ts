import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from "../../../test/TestHelper"
import { BsConfirmModalComponent, ConfirmModalData } from "./bs-confirm-modal.component";
import { PrimaryButtonComponent } from "../buttons/PrimaryButtonComponent";
import { InputLabelComponent } from "../inputlabel/InputLabelComponent";
import { TextInputComponent } from "../textinput/TextInputComponent"
import { TextInputErrorComponent } from "../textinput/TextInputErrorComponent"
import { ErrorMessagesComponent } from "../errormessages/ErrorMessagesComponent";

describe(BsConfirmModalComponent.name, () => {
  let component: BsConfirmModalComponent;
    let fixture: ComponentFixture<BsConfirmModalComponent>;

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
      const data = new ConfirmModalData();
      data.width = "460px";

      data.title = "Title";
      data.paragraphs = ["Paragraph"];
      data.okText = "OK";

      data.confirmText = '';
      data.inputLabel = "Label";
      data.inputLength = 31;
      data.validatorKey = () => true;
      data.validatorBlur = () => true;
            
      data.cancelText = "Cancel";

      component.init(data);
      // Can't call show due to ReferenceError: $ is not defined
      //component.show();

      fixture.detectChanges();
      expect(document.activeElement).toBeDefined();

      const helper = new TestHelper(fixture.debugElement);
      helper.mustHaveIds([component.id, `title-${component.id}`, `paragraphs-${component.id}`, `label-${component.id}`, `name-text-${component.id}`, `buttons-${component.id}`]);
    });
});