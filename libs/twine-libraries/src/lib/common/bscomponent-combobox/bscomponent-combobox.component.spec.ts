import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../../test/TestHelper"

import { BscomponentComboboxComponent } from './bscomponent-combobox.component';
import { TextInputErrorComponent } from "../textinput/TextInputErrorComponent";
import { ErrorMessagesComponent } from "../errormessages/ErrorMessagesComponent";

describe('BscomponentComboboxComponent', () => {
  let component: BscomponentComboboxComponent;
  let fixture: ComponentFixture<BscomponentComboboxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [ BscomponentComboboxComponent, TextInputErrorComponent, ErrorMessagesComponent ]
    })
    .overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BscomponentComboboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
