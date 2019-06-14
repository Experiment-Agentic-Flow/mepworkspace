import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CosttypesettingsComponent } from './costtypesettings.component';
import { TextInputComponent } from '../../common/textinput/TextInputComponent';
import { ErrorMessagesComponent } from '../../common/errormessages/ErrorMessagesComponent';
import { InputLabelComponent } from '../../common/inputlabel/InputLabelComponent';
import { TextInputErrorComponent } from '../../common/textinput/TextInputErrorComponent';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { MatIconModule } from '@angular/material';

describe('CosttypesettingsComponent', () => {
  let component: CosttypesettingsComponent;
  let fixture: ComponentFixture<CosttypesettingsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CosttypesettingsComponent,
        TextInputComponent,
        ErrorMessagesComponent,
        InputLabelComponent,
        TextInputErrorComponent ],
        imports: [RouterTestingModule, MatIconModule, FormsModule, StoreModule.forRoot({})]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CosttypesettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not create cost category w/o name', () => {
    component.name.value = '';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('FieldDataError_FieldIsRequired');
  });

  it('should not create cost category with less than 3 char length', () => {
    component.name.value = 'AB';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('FieldDataError_FieldMustBeMoreChars');
  });

  it('should not create cost category name with more than 100 characters', () => {
    // Entered 101 characters
    component.name.value = 'abcdefghijklmnopqrstuvwxyz12345abcdefghijklmnopqrstuvwxyz1234abcdefghijklmnopqrstuvwxyz1234abcdefghij';
    component.validateNameKey();
    fixture.detectChanges();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('FieldDataError_FieldMustBeFewerChars');
  });

});