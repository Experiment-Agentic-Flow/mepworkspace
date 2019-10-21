import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CreateComponent } from './create.component';
import { NewCostLibraryComponent } from '../newcostlibrary/newcostlibrary.component';
import { RouterTestingModule } from '@angular/router/testing';
import { TestScheduler } from "rxjs/testing";
import { MatIconModule } from '@angular/material/icon';
import { ChipComponent, ChipItem } from '../chip/ChipComponent';
import { ChipWbsBoxComponent } from '../chip-wbsbox/ChipWbsBoxComponent';
import { PrimaryButtonComponent } from '../../../common/buttons/PrimaryButtonComponent';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { TextInputErrorComponent } from '../../../common/textinput/TextInputErrorComponent';
import { FormsModule } from '@angular/forms';
import { InputLabelComponent } from '../../../common/inputlabel/InputLabelComponent';
import { ErrorMessagesComponent } from '../../../common/errormessages/ErrorMessagesComponent';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { CostLibrariesFacade } from '@hcworkspace/twine-persist';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

describe(CreateComponent.name, () => {
  let component: CreateComponent;
  let fixture: ComponentFixture<CreateComponent>;

  const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
  });

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() { return of([]); },

      loadAllSystemWbses() { },
    }

    const costLibrariesFacadestub = <any>{
      get allCostlibraries$() { return of([]); },
      loadAll() {},
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule,StoreModule.forRoot({})],
      declarations: [CreateComponent, NewCostLibraryComponent, ChipWbsBoxComponent, ChipComponent, PrimaryButtonComponent, TextInputComponent,
                     TextInputErrorComponent, InputLabelComponent, ErrorMessagesComponent ],
      providers: [{provide: Store},
                  {provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadestub},
                  {provide: SystemwbsesFacade,  useFactory: () => systemWbsesFacadeStub},
                  { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}
                 ]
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

  describe('onInit', () => {
    it('should assign systemwbses observables.', () => {
      const systemWbsesFacadeStub = TestBed.get(SystemwbsesFacade);
      spyOnProperty(systemWbsesFacadeStub, 'allSystemWbses$').and.returnValue(of([]));

      const testFixture = TestBed.createComponent(CreateComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.systemWbses).toBeTruthy();
    });

    it('should assign costlibraries observables.', () => {
      const costLibrariesFacadestub = TestBed.get(CostLibrariesFacade);
      spyOnProperty(costLibrariesFacadestub, 'allCostlibraries$').and.returnValue(of([]));

      const testFixture = TestBed.createComponent(CreateComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.costLibrary).toBeTruthy();
    });
  });

  it("should have default values", () => {
    expect(component.step).toBe(1);
    expect(component.enableOrDisableButtons).toBeFalsy();
  });

  /* 2-Screen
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
  });*/

  it("enable or disable cost center field", () => {
    component.enableOrDisableButtons = false;
    fixture.detectChanges();

    component.setSwitchOnOrOff();
    expect(component.enableOrDisableButtons).toBeTruthy;

    component.setSwitchOnOrOff();
    expect(component.enableOrDisableButtons).toBeFalsy;
  });

  it("should create cost library with any alphanumeric chars", () => {
    const alphaNumeric = "abcdefghijklmnopqrstuvwxyz0123456789~!@#$%^&*()_+|}{:?><"
    component.next();
    component.name.value = alphaNumeric;
    component.validateNameKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it("should not create cost library w/o name", () => {
    component.next();
    component.name.value = "";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should not create cost library with less than 3 char length", () => {
    component.next();
    component.name.value = "AB";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should not create cost library with more than 100 char length", () => {
    const maxLength = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789~!@#$%^&*()_+|}{:?><abcdefghijklmnopqrs"
    component.next();
    component.name.value = maxLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should check form view radio button by default", () => {
    component.next();
    fixture.detectChanges();
    component.setSwitchRadioOn();
    expect(component.enableOrDisableRadioButton).toBeFalsy();

    component.setSwitchRadioOff();
    expect(component.enableOrDisableRadioButton).toBeTruthy();
  });

  /* 2-Screen
  it("should disabled next button", () => {
    // Does this make sense?
    component.nextDisabled;
    fixture.detectChanges();
    expect(component.enableOrDisableButtons).toBeFalsy();

    component.createButtonDisabled;
    fixture.detectChanges();
    expect(component.name.hasError).toBeFalsy();
  });*/
});
