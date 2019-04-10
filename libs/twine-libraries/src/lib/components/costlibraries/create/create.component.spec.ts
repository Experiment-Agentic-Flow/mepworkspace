import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateComponent } from './create.component';
import { NewCostLibraryComponent } from '../newcostlibrary/newcostlibrary.component';
import { RouterTestingModule } from '@angular/router/testing';
import { TestScheduler } from "rxjs/testing";
import { MatIconModule } from '@angular/material';
import { ChipComponent } from '../chip/ChipComponent';
import { ChipWbsBoxComponent } from '../chip-wbsbox/ChipWbsBoxComponent';
import { PrimaryButtonComponent } from '../../costlibraries/buttons/PrimaryButtonComponent';
import { TextInputComponent } from '../../costlibraries/common/TextInputComponent';
import { TextInputErrorComponent } from '../../costlibraries/common/TextInputErrorComponent';
import { FormsModule } from '@angular/forms';
import { InputLabelComponent } from '../common/InputLabelComponent';
import { ErrorMessagesComponent } from '../common/ErrorMessagesComponent';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { CostlibrariesFacade } from '@hcworkspace/twine-persist';

xdescribe(CreateComponent.name, () => {
  let component: CreateComponent;
  let fixture: ComponentFixture<CreateComponent>;

  const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
  });

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule,StoreModule.forRoot({})],
      declarations: [CreateComponent, NewCostLibraryComponent, ChipWbsBoxComponent, ChipComponent, PrimaryButtonComponent, TextInputComponent,
        TextInputErrorComponent, InputLabelComponent, ErrorMessagesComponent ],
        providers: [Store, {provide: CostlibrariesFacade}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("should have default values", () => {
    expect(component.step).toBe(1);
    expect(component.enableOrDisableButtons).toBeFalsy();
  });

  it("can go to steps 1", () => {
   component.next();
   component.previous();
   expect(component.step).toBe(1);

  component.currentStepIsFirst == true;
   expect(component.step).toBe(1);

  });

  it("can go to steps 2", () => {
   component.next();
   expect(component.step).toBe(2);

  component.currentStepIsLast == true;
   expect(component.step).toBe(2);

  });

  it("enable or disable cost center field", () => {
    component.enableOrDisableButtons = false;
    fixture.detectChanges();

    component.setSwitchOnOrOff();
    expect(component.enableOrDisableButtons).toBeTruthy;

    component.setSwitchOnOrOff();
    expect(component.enableOrDisableButtons).toBeFalsy;
  });

});
