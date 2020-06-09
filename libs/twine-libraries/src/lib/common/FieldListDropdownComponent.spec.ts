import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"
import { Key } from '@grapecity/wijmo';

import { FieldListDropdownComponent } from "./FieldListDropdownComponent"
import { TextInputErrorComponent } from "./textinput/TextInputErrorComponent";
import { ErrorMessagesComponent } from "./errormessages/ErrorMessagesComponent";
import { TwineEstimateModule } from '../../../../twine-estimate/src/lib/twine-estimate.module';
describe(FieldListDropdownComponent.name, () => {
  let component: FieldListDropdownComponent;
  let fixture: ComponentFixture<FieldListDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, TwineEstimateModule],
      declarations: [FieldListDropdownComponent, TextInputErrorComponent, ErrorMessagesComponent]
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
    fixture = TestBed.createComponent(FieldListDropdownComponent);
    component = fixture.componentInstance;
    component.id = "bscb";
    component.displayCategories=[];
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
})