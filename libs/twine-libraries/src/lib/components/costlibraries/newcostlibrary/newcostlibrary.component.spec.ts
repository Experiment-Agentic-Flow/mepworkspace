import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewCostLibraryComponent } from './newcostlibrary.component';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { TextInputErrorComponent } from '../../../common/textinput/TextInputErrorComponent';
import { InputLabelComponent } from '../../../common/inputlabel/InputLabelComponent';
import { ErrorMessagesComponent } from '../../../common/errormessages/ErrorMessagesComponent';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from "@angular/forms"

describe(NewCostLibraryComponent.name, () => {
  let component: NewCostLibraryComponent;
  let fixture: ComponentFixture<NewCostLibraryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule, FormsModule],
      declarations: [NewCostLibraryComponent, TextInputComponent, TextInputErrorComponent, InputLabelComponent, ErrorMessagesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewCostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
