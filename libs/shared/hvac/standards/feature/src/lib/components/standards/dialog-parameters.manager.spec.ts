import { Metal, Standard } from '@hcworkspace/shared/hvac/standards/model';
import { waitForAsync } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { DialogParametersManager } from './dialog-parameters.manager';
import { cold } from 'jasmine-marbles';

describe('DialogParametersManager', () => {
  let hvacFacade: HvacStandardsFacade;

  const translocoServiceStub: TranslocoService = <any>{
    translate(key: any) {return key},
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

  const defaultMetals = [
    { metalId: 'Metal 1', name: 'Metal 1' },
    { metalId: 'Metal 2', name: 'Metal 2' },
  ];
  const defaultStandards = [
    { standardId: 'Standard 1', name: 'Standard 1' },
    { standardId: 'Standard 2', name: 'Standard 2' },
  ];

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedStandardId$ = new Observable<string>();
    hvacFacade.standards$ = of(defaultStandards as Standard[]);
    hvacFacade.metals$ = of(defaultMetals as Metal[]);

    dialogParametersManager = new DialogParametersManager(hvacFacade, translocoServiceStub, isDialogVisible$, isSpinnerVisible$ );
  }));

  it('should create', () => {
    expect(dialogParametersManager).toBeTruthy();
  });

  describe('constructor', () => {
    it('should initialize the data source arrays with the values obtained from the hvacfacade', () => { 
      dialogParametersManager = new DialogParametersManager(hvacFacade, translocoServiceStub, isDialogVisible$, isSpinnerVisible$ );
  
      expect(dialogParametersManager).toBeTruthy();
      expect(dialogParametersManager.standardsDataSource.length).toBe(2);
      expect(dialogParametersManager.metalsDataSource.length).toBe(2);
    });
  });

  describe('createEditStandardDialog', () => {
    it('should set the expected dialog parameters and show the dialog', () => {
      const selectedStandard = defaultStandards[0] as Standard;
      const expectedParameters = {
        action: 'edit',
        title: 'hvacStandards.standards.editStandardDialog.editStandard',
        cancel: 'cancelButton',
        submit: 'saveButton',
        inputField: {
          input: selectedStandard.name,
          label: 'hvacStandards.standards.editStandardDialog.standardName',
          maxLength: 128,
          duplicateNameErrorMessage: 'hvacStandards.standards.editStandardDialog.duplicateNameMessage',
        }
      };

      dialogParametersManager.selectedStandardItem = selectedStandard;
      let actualParameters = dialogParametersManager.createEditStandardDialog(selectedStandard);

      expect(actualParameters.action).toBe(expectedParameters.action);
      expect(actualParameters.title).toBe(expectedParameters.title);
      expect(actualParameters.cancel).toBe(expectedParameters.cancel);
      expect(actualParameters.submit).toBe(expectedParameters.submit);
      expect(actualParameters.inputField.input).toBe(expectedParameters.inputField.input);
      expect(actualParameters.inputField.label).toBe(expectedParameters.inputField.label);
      expect(actualParameters.inputField.maxLength).toBe(expectedParameters.inputField.maxLength);
      expect(actualParameters.inputField.duplicateNameErrorMessage).toBe(expectedParameters.inputField.duplicateNameErrorMessage);

      const expectedList = cold('(b|)', { b: [ defaultStandards[1] ] });
      expect(actualParameters.inputField.list$).toBeObservable(expectedList);
    });
  });

  describe('createAddStandardDialog', () => {
    it('should set the expected dialog parameters and show the dialog', () => {
      const expectedParameters = {
        action: 'add',
        title: 'hvacStandards.standards.editStandardDialog.createStandard',
        cancel: 'cancelButton',
        submit: 'createButton',
        inputField: {
          input: '',
          label: 'hvacStandards.standards.editStandardDialog.standardName',
          maxLength: 128,
          duplicateNameErrorMessage: 'hvacStandards.standards.editStandardDialog.duplicateNameMessage',
        },
        selectField: {
          label: 'hvacStandards.standards.editStandardDialog.material',
          bindLabel: 'name',
          bindValue: 'metalId',
          selectedValue: '',
          options: defaultMetals,
        }
      };

      let actualParameters = dialogParametersManager.createAddStandardDialog();

      expect(actualParameters.action).toBe(expectedParameters.action);
      expect(actualParameters.title).toBe(expectedParameters.title);
      expect(actualParameters.cancel).toBe(expectedParameters.cancel);
      expect(actualParameters.submit).toBe(expectedParameters.submit);
      expect(actualParameters.inputField.input).toBe(expectedParameters.inputField.input);
      expect(actualParameters.inputField.label).toBe(expectedParameters.inputField.label);
      expect(actualParameters.inputField.maxLength).toBe(expectedParameters.inputField.maxLength);
      expect(actualParameters.inputField.duplicateNameErrorMessage).toBe(expectedParameters.inputField.duplicateNameErrorMessage);
      expect(actualParameters.selectField.label).toBe(expectedParameters.selectField.label);
      expect(actualParameters.selectField.bindLabel).toBe(expectedParameters.selectField.bindLabel);
      expect(actualParameters.selectField.bindValue).toBe(expectedParameters.selectField.bindValue);
      expect(actualParameters.selectField.options).toBe(expectedParameters.selectField.options);

      const expectedList = cold('(b|)', { b: defaultStandards });
      expect(actualParameters.inputField.list$).toBeObservable(expectedList);
    });
  });


  describe('isSubmitButtonEnabled', () => {
    [
      { data: { inputField: { input: 'string' } }, result: true },
      { data: { inputField: { input: '  string  ' } }, result: true },
      { data: { inputField: { input: '    ' } }, result: false },
      { data: { inputField: { input: '' } }, result: false },
      { data: { inputField: { input: '' }, selectField: null }, result: false },
      { data: { inputField: { input: '' }, selectField: { selectedValue: null } }, result: false },
      { data: { inputField: { input: 'Standard' }, selectField: { selectedValue: null } }, result: false },
      { data: { inputField: { input: '' }, selectField: { selectedValue: 'dummyMetalId' } }, result: false },
      { data: { inputField: { input: 'Standard' }, selectField: { selectedValue: 'dummyMetalId' } }, result: true },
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
      const data = { inputField: { input : ' standardName  ' }, selectField: { selectedValue: 'dummyMetalId'} };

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
      const data = { inputField: { input : ' standardName  ' } };

      dialogParametersManager.editDialogCallback(data);

      expect(editSpy).toHaveBeenCalledWith('standardName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('dialogHide', () => {
    it('should hide the dialog', () => {
      const data = { inputField: { input: 'string' } };

      dialogParametersManager.dialogHide(data);

      expect(data.inputField.input).toBeNull();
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
