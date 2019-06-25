import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsCreateComponent } from './wbs-create.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { PrimaryButtonComponent } from '../../../common/buttons/PrimaryButtonComponent';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { PlusMinusTextInputComponent } from '../../../common/PlusMinusTextInputComponent';
import { InputLabelComponent } from '../../../common/inputlabel/InputLabelComponent';
import { TextInputErrorComponent } from '../../../common/textinput/TextInputErrorComponent';

describe('WbsCreateComponent', () => {
  let component: WbsCreateComponent;
  let fixture: ComponentFixture<WbsCreateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[RouterTestingModule,MatIconModule],
      declarations: [ WbsCreateComponent,PrimaryButtonComponent,TextInputComponent,PlusMinusTextInputComponent, InputLabelComponent,TextInputErrorComponent ]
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
});
