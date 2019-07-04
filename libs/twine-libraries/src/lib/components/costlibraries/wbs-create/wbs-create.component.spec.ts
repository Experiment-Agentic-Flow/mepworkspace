import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsCreateComponent } from './wbs-create.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { PrimaryButtonComponent } from '../../../common/buttons/PrimaryButtonComponent';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { PlusMinusTextInputComponent } from '../../../common/PlusMinusTextInputComponent';
import { InputLabelComponent } from '../../../common/inputlabel/InputLabelComponent';
import { TextInputErrorComponent } from '../../../common/textinput/TextInputErrorComponent';
import { FormsModule } from '@angular/forms';
import { ErrorMessagesComponent } from '../../../common/errormessages/ErrorMessagesComponent';

describe('WbsCreateComponent', () => {
  let component: WbsCreateComponent;
  let fixture: ComponentFixture<WbsCreateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[RouterTestingModule,MatIconModule,FormsModule],
      declarations: [ WbsCreateComponent,PrimaryButtonComponent,TextInputComponent,PlusMinusTextInputComponent, InputLabelComponent,TextInputErrorComponent,ErrorMessagesComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it("should go to steps 1", () => {
    component.next();
    component.previous();
    expect(component.step).toBe(1);

    component.currentStepIsFirst == true;
    expect(component.step).toBe(1);
  });

  it("shouyld go to steps 2", () => {
    component.next();
    expect(component.step).toBe(2);

    component.currentStepIsLast == true;
    expect(component.step).toBe(2);
  });

  it("should not create wbs with less than 3 char length", () => {
    component.next();
    component.name.value = "AB";
    component.validateNameKey();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('FieldDataError_FieldMustBeMoreChars');
  });

  it("should not create wbs with more than 100 char length", () => {
    const maxLength = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789~!@#$%^&*()_+|}{:?><abcdefghijklmnopqrs"
    component.next();
    component.name.value = maxLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeTruthy();    
    expect(component.name.errorCode).toBe('FieldDataError_FieldMustBeFewerChars');
  });
  it("should not create wbs library w/o name", () => {
    component.next();
    component.name.value = "";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

});
