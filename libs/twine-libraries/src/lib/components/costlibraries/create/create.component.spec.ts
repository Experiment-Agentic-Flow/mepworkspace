import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CreateComponent } from './create.component';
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
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { CostLibrariesFacade, CostLibraryCreateDto, CostCenter } from '@hcworkspace/twine-persist';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { Key } from '@grapecity/wijmo';
import { CostLibraryDto } from '@hcworkspace/twine-persist';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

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

    const costLibraryServiceStub = <any>{
      createCostLibrary(costLibrary: any) { return of([]); }
    }

    const costLibrariesFacadestub = <any>{
      get allCostlibraries$() { return of([]); },
      loadAll() { },
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, TranslocoTestingModule, TranslocoLocaleModule.init(), StoreModule.forRoot({})],
      declarations: [CreateComponent, ChipWbsBoxComponent, ChipComponent, PrimaryButtonComponent, TextInputComponent,
        TextInputErrorComponent, InputLabelComponent, ErrorMessagesComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
      { provide: Store },
      { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
      { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadestub },
      { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub }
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

  it("enable or disable cost center field", () => {
    component.enableOrDisableButtons = false;
    fixture.detectChanges();

    component.setSwitchOnOrOff();
    expect(component.enableOrDisableButtons).toBeTruthy();

    component.setSwitchOnOrOff();
    expect(component.enableOrDisableButtons).toBeFalsy();
  });

  it("should create cost library with any alphanumeric chars", () => {
    const alphaNumeric = "abcdefghijklmnopqrstuvwxyz0123456789~!@#$%^&*()_+|}{:?><"
    component.name.value = alphaNumeric;
    component.validateNameKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it("should not create cost library w/o name", () => {  
    component.name.value = "";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should not create cost library with less than 3 char length", () => {
    component.name.value = "AB";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should not create cost library with more than 100 char length", () => {
    const maxLength = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789~!@#$%^&*()_+|}{:?><abcdefghijklmnopqrs"
    component.name.value = maxLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should create cost library with 100 char length", () => {
    const nameLength = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789~!@#$%^&*()_+|}{:?><abcdefghijklmnopqr"
    component.name.value = nameLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it("should create cost library", () => {
    component.name.value = 'test';

    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.costCenters.push({ id: '2', name: 'west' } as CostCenter);

    component.selectedSystemWbses({ id: '1', isSelected: true } as ChipItem);
    component.selectedSystemWbses({ id: '2', isSelected: true } as ChipItem);

    costLibraryService = TestBed.get(CostLibraryService);
    const newService = spyOn(costLibraryService, 'createCostLibrary').and.callThrough();

    component.createCostLibrary();
    fixture.detectChanges();

    expect(newService).toHaveBeenCalled();
  });

  it('on Tab by esc key should navigate back to libraries page', () => {
    const spy = spyOn(component, 'cancel');
    component.onKeyUp({ keyCode: Key.Escape } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    component.onTabKeyEscape({ keyCode: Key.Enter } as KeyboardEvent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

    component.onTabKeyEscape({ keyCode: Key.Space } as KeyboardEvent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('on Tab by enter key should switch on/off cost center toggle', () => {
    const spy = spyOn(component, 'setSwitchOnOrOff');
    component.onTabKeySwitchGroup({ keyCode: Key.Enter } as KeyboardEvent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

    component.onTabKeySwitchGroup({ keyCode: Key.Space } as KeyboardEvent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it("should not create cost library with name as sample cost library", () => {
    component.name.value = "sample cost library";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toMatch('costLibraryAlreadyExists');
  });

  it("should select available system wbses to create for cost library", () => {
    let item = ({ id: '1', isSelected: true } as ChipItem);
    component.selectedSystemWbses(item);
    expect(item.isSelected).toBeTruthy();
  });

  it("unselect the selected system wbses to create for cost library", () => {
    let item = ({ id: '1', isSelected: false } as ChipItem);
    component.selectedSystemWbses(item);
    expect(item.isSelected).toBeFalsy();
  });

  it("create button should be disabled when cost center field has error", () => {
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.createButtonDisabled;
    fixture.detectChanges();

    expect(component.createButtonDisabled).toBe(true);
  });

  it("remove cost center", () => {
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.removeCostCenter('1');
    fixture.detectChanges();

    expect(component.costCenters.length).toBe(0);
  });

  it("should remove while editing cost center", () => {
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.removeEditCostCenter('1');
    fixture.detectChanges();

    expect(component.costCenters.length).toBe(0);
  });

  it("can update cost center", () => {
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.updateCostCenter({ id: '1' } as ChipItem);
    fixture.detectChanges();

    expect(component.costCenters.length).toBe(1);
  });
});
