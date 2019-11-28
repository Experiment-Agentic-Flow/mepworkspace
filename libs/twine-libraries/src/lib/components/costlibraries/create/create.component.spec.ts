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
import { CostLibrariesFacade, CostLibraryCreateDto, CostCenter } from '@hcworkspace/twine-persist';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { Key } from 'wijmo/wijmo';
import { CostLibraryDto } from '@hcworkspace/twine-persist';

describe(CreateComponent.name, () => {
  let component: CreateComponent;
  let fixture: ComponentFixture<CreateComponent>;
  let costLibraryService: CostLibraryService;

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
      loadAll() { },
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, StoreModule.forRoot({})],
      declarations: [CreateComponent, NewCostLibraryComponent, ChipWbsBoxComponent, ChipComponent, PrimaryButtonComponent, TextInputComponent,
        TextInputErrorComponent, InputLabelComponent, ErrorMessagesComponent],
      providers: [{ provide: Store },
      { provide: CostLibraryService },
      { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadestub },
      { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
      { provide: TwinePersistConfigService, useValue: { costLibraryURI: "http://localhost:49792/costlibraries" } }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    costLibraryService = TestBed.get(CostLibraryService);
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

  /* 2-Screen
  it("should have default values", () => {
    expect(component.step).toBe(1);
    expect(component.enableOrDisableButtons).toBeFalsy();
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
    //component.next();
    component.name.value = alphaNumeric;
    component.validateNameKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it("should not create cost library w/o name", () => {
    //component.next();
    component.name.value = "";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should not create cost library with less than 3 char length", () => {
    //component.next();
    component.name.value = "AB";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should not create cost library with more than 100 char length", () => {
    const maxLength = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789~!@#$%^&*()_+|}{:?><abcdefghijklmnopqrs"
    //  component.next();
    component.name.value = maxLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeTruthy();
  });

  /* 2-Screen
   it("should check form view radio button by default", () => {
     component.next();
     fixture.detectChanges();
     component.setSwitchRadioOn();
     expect(component.enableOrDisableRadioButton).toBeFalsy();
 
     component.setSwitchRadioOff();
     expect(component.enableOrDisableRadioButton).toBeTruthy();
   });
 
   it("should disabled next button", () => {
     // Does this make sense?
     component.nextDisabled;
     fixture.detectChanges();
     expect(component.enableOrDisableButtons).toBeFalsy();
 
     component.createButtonDisabled;
     fixture.detectChanges();
     expect(component.name.hasError).toBeFalsy();
   });*/

  it('on Tab by esc key should navigate back to libraries page', () => {
    component.onKeyUp({ keyCode: Key.Escape } as KeyboardEvent);
    fixture.detectChanges();
  });

  it('on Tab by enter key should navigate back to libraries page', () => {
    component.onTabKeyEscape({ keyCode: Key.Enter } as KeyboardEvent);
    fixture.detectChanges();
  });

  it('on Tab by space key should navigate back to libraries page', () => {
    component.onTabKeyEscape({ keyCode: Key.Space } as KeyboardEvent);
    fixture.detectChanges();
  });

  it('on Tab by enter key should switch on/off cost center toggle', () => {
    component.onTabKeySwitchGroup({ keyCode: Key.Enter } as KeyboardEvent);
    fixture.detectChanges();
  });

  it('on Tab by space key should switch on/off cost center toggle', () => {
    component.onTabKeySwitchGroup({ keyCode: Key.Space } as KeyboardEvent);
    fixture.detectChanges();
  });

  it("should not create cost library with name as sample cost library", () => {
    component.name.value = "sample cost library";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toMatch('FieldDataError_CostLibraryAlreadyExists');
  });

  it("choose available system wbses to create for cost library", () => {
    component.selectedSystemWbses({id: '1', isSelected: true} as ChipItem);
  });
 
  it("unselect the selected system wbses to create for cost library", () => {
    component.selectedSystemWbses({id: '1', isSelected: false} as ChipItem);
  });

  it("create button should be disabled when cost center field has error", () => {
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({id: '1', name: 'east'} as CostCenter);
    component.createButtonDisabled;
    fixture.detectChanges();

    expect(component.createButtonDisabled).toBe(true);
  });

  // TODO
  // it("should not create cost library with duplicate name", () => {
    
  // });


  // it('should create cost library after clicking CREATE button in creation wizard', () => {
   
  // });
});
