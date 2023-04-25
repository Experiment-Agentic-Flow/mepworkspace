import { Metal, Standard } from '@hcworkspace/shared/hvac/standards/model';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardsComponent } from './standards.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { DialogParametersManager } from './dialog-parameters.manager';

describe('DialogParametersManager', () => {
  let hvacFacade: HvacStandardsFacade;

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };
  let isDialogVisible$ = new BehaviorSubject(false);
  let isSpinnerVisible$ = new BehaviorSubject(true);
  let dialogParametersManager : DialogParametersManager;

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedStandardId$ = new Observable<string>();
    hvacFacade.standards$ = new Observable<Standard[]>();
    hvacFacade.metals$ = new Observable<Metal[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule, DxTemplateModule],
      declarations: [DxPopupTestDoubleComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    dialogParametersManager = new DialogParametersManager(hvacFacade, translocoServiceStub, isDialogVisible$, isSpinnerVisible$ );
  }));

  it('should create', () => {
    expect(dialogParametersManager).toBeTruthy();
  });

  describe('constructor', () => {
    it('should initialize the data source arrays with the values obtained from the hvacfacade', () => {
      hvacFacade.standards$ = of([
        { standardId: 'Standard 1', name: 'Standard 1' },
        { standardId: 'Standard 2', name: 'Standard 2' },
      ] as Standard[]);
      hvacFacade.metals$ = of([
        { metalId: 'Metal 1', name: 'Metal 1' },
        { metalId: 'Metal 2', name: 'Metal 2' },
      ] as Metal[]);
  
      dialogParametersManager = new DialogParametersManager(hvacFacade, translocoServiceStub, isDialogVisible$, isSpinnerVisible$ );
  
      expect(dialogParametersManager).toBeTruthy();
      expect(dialogParametersManager.standardsDataSource.length).toBe(2);
      expect(dialogParametersManager.metalsDataSource.length).toBe(2);
    });
  });

  describe('isSubmitButtonEnabled', () => {
    [
      { data: { input: 'string' }, result: true },
      { data: { input: '  string  ' }, result: true },
      { data: { input: '    ' }, result: false },
      { data: { input: '' }, result: false },
      { data: { input: '', selectField: null }, result: false },
      { data: { input: '', selectField: { selectedValue: null } }, result: false },
      { data: { input: 'Standard', selectField: { selectedValue: null } }, result: false },
      { data: { input: '', selectField: { selectedValue: 'dummyMetalId' } }, result: false },
      { data: { input: 'Standard', selectField: { selectedValue: 'dummyMetalId' } }, result: true },
    ].forEach((testCase) => {
      it(`should be called with "${testCase.data}" and return ${testCase.result}`, () => {
        expect(dialogParametersManager.isSubmitButtonEnabled(testCase.data)).toEqual(testCase.result);
      });
    });
  });

  describe('addDialogCallback', () => {
    it('should call createStandard with the input string and call dialogHide and start the spinner', () => {
      const createSpy = spyOn(dialogParametersManager, 'createStandard');
      const hideSpy = spyOn(dialogParametersManager, 'dialogHide');
      const data = { input : ' standardName  ', selectField: { selectedValue: 'dummyMetalId'} };

      dialogParametersManager.addDialogCallback(data);

      expect(createSpy).toHaveBeenCalledWith('standardName', 'dummyMetalId');
      expect(hideSpy).toHaveBeenCalledTimes(1);
      expect(dialogParametersManager.isSpinnerVisible$.value).toBe(true);
    });
  });

  describe('editDialogCallback', () => {
    it('should call editStandard with the input string and call dialogHide', () => {
      const editSpy = spyOn(dialogParametersManager, 'editStandard');
      const hideSpy = spyOn(dialogParametersManager, 'dialogHide');
      const data = { input : ' standardName  ' };

      dialogParametersManager.editDialogCallback(data);

      expect(editSpy).toHaveBeenCalledWith('standardName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('dialogHide', () => {
    it('should hide the dialog', () => {
      const data = { input: 'string' };

      dialogParametersManager.dialogHide(data);

      expect(data.input).toBeNull();
      expect(dialogParametersManager.isDialogVisible$.value).toBe(false);
    });
  });

  describe('getStandardsForUniqueNameCheck', () => {
    it('should return the standards from the facade and filter out the selected standard', () => {
      const standards = [
        { standardId: 'Standard 1', name: 'Standard 1' },
        { standardId: 'Standard 2', name: 'Standard 2' },
        { standardId: 'Standard 3', name: 'Standard 3' },
      ] as Standard[];
      dialogParametersManager.selectedStandardItem = { standardId: 'Standard 2' } as Standard;

      hvacFacade.standards$ = of(standards);

      dialogParametersManager.getStandardsForUniqueNameCheck().subscribe((filteredStandards) => {
        expect(filteredStandards.length).toEqual(2);
        expect(filteredStandards.find((m) => m.standardId == 'Standard 1')).toBeTruthy();
        expect(filteredStandards.find((m) => m.standardId == 'Standard 2')).toBeFalsy();
        expect(filteredStandards.find((m) => m.standardId == 'Standard 3')).toBeTruthy();
      });
    });
  });

  describe('createStandard', () => {
    it('should call createStandard on the facade with the standardId and a CreateStandardRequest', () => {
      const standardId = 'standardId';
      const standardName = 'standardName';
      const metalId = 'metalId';
      const metalName = 'metalName';
      const pressureClasses = [{name: 'pressureClass'}];
      const request = { name: standardName, metalId: metalId, metalName: metalName }; // The pressure classes are not available when a standard is created

      dialogParametersManager.metalsDataSource = [{ metalId: metalId, name: metalName }] as Metal[];
      dialogParametersManager.standardsDataSource = [{standardId, name: standardName, metalId, metalName, pressureClasses: pressureClasses}];

      dialogParametersManager.createStandard(standardName, metalId);

      expect(hvacFacade.createStandard).toHaveBeenCalledWith(request);
    });
  });

  describe('editStandard', () => {
    it('should call editStandard on the facade with the standardId and a standardReplaceRequest', () => {
      const standardId = 'standardId';
      const standardName = 'standardName';
      const metalId = 'metalId';
      const metalName = 'metalName';
      const pressureClasses = [{name: 'pressureClass'}];
      const request = { name: standardName, metalId: metalId, metalName: metalName, pressureClasses: pressureClasses };
      dialogParametersManager.selectedStandardItem = { standardId: standardId } as Standard;
      dialogParametersManager.standardsDataSource = [{standardId, name: standardName, metalId, metalName, pressureClasses: pressureClasses}];

      dialogParametersManager.editStandard(standardName);

      expect(hvacFacade.editStandard).toHaveBeenCalledWith(standardId, request);
    });
  });
});
