import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../../test/TestHelper"

import { BscomponentComboboxComponent } from './bscomponent-combobox.component';
import { TextInputErrorComponent } from "../textinput/TextInputErrorComponent";
import { ErrorMessagesComponent } from "../errormessages/ErrorMessagesComponent";
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

fdescribe('BscomponentComboboxComponent', () => {
  let component: BscomponentComboboxComponent;
  let fixture: ComponentFixture<BscomponentComboboxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, TranslocoLocaleModule.init(), TranslocoTestingModule],
      declarations: [ BscomponentComboboxComponent, TextInputErrorComponent, ErrorMessagesComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }
      ]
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
