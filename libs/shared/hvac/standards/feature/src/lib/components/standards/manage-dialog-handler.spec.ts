import { Metal, Standard } from '@hcworkspace/shared/hvac/standards/model';
import { waitForAsync } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { ManageDialogHandler } from './manage-dialog-handler';
import { cold } from 'jasmine-marbles';

describe('ManageDialogHandler', () => {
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
  const isDialogVisible$ = new BehaviorSubject(false);
  const isSpinnerVisible$ = new BehaviorSubject(true);
  let manageDialogHandler : ManageDialogHandler;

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

    manageDialogHandler = new ManageDialogHandler(hvacFacade, translocoServiceStub, isDialogVisible$, isSpinnerVisible$ );
  }));

  it('should create', () => {
    expect(manageDialogHandler).toBeTruthy();
  });

  describe('constructor', () => {
    it('should initialize the data source arrays with the values obtained from the hvacfacade', () => { 
      manageDialogHandler = new ManageDialogHandler(hvacFacade, translocoServiceStub, isDialogVisible$, isSpinnerVisible$ );
  
      expect(manageDialogHandler).toBeTruthy();
      expect(manageDialogHandler.standardsDataSource.length).toBe(2);
      expect(manageDialogHandler.metalsDataSource.length).toBe(2);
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

      manageDialogHandler.selectedStandardItem = selectedStandard;
      const actualParameters = manageDialogHandler.createEditStandardDialog(selectedStandard);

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

      const actualParameters = manageDialogHandler.createAddStandardDialog();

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
        expect(manageDialogHandler.isSubmitButtonEnabled(testCase.data)).toEqual(testCase.result);
      });
    });
  });

  describe('addDialogCallback', () => {
    it('should call createStandard with the input string and call dialogHide and start the spinner', () => {
      const createSpy = spyOn(manageDialogHandler, 'createStandard');
      const hideSpy = spyOn(manageDialogHandler, 'dialogHide');
      const data = { inputField: { input : ' standardName  ' }, selectField: { selectedValue: 'dummyMetalId'} };

      manageDialogHandler.addDialogCallback(data);

      expect(createSpy).toHaveBeenCalledWith('standardName', 'dummyMetalId');
      expect(hideSpy).toHaveBeenCalledTimes(1);
      expect(manageDialogHandler.isSpinnerVisible$.value).toBe(true);
    });
  });

  describe('manageDialogCallback', () => {
    it('should call editStandard with the input string and call dialogHide', () => {
      const editSpy = spyOn(manageDialogHandler, 'editStandard');
      const hideSpy = spyOn(manageDialogHandler, 'dialogHide');
      const data = { inputField: { input : ' standardName  ' } };

      manageDialogHandler.manageDialogCallback(data);

      expect(editSpy).toHaveBeenCalledWith('standardName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('dialogHide', () => {
    it('should hide the dialog', () => {
      const data = { inputField: { input: 'string' } };

      manageDialogHandler.dialogHide(data);

      expect(data.inputField.input).toBeNull();
      expect(manageDialogHandler.isDialogVisible$.value).toBe(false);
    });
  });

  describe('getStandardsForUniqueNameCheck', () => {
    it('should return the standards from the facade and filter out the selected standard', () => {
      const standards = [
        { standardId: 'Standard 1', name: 'Standard 1' },
        { standardId: 'Standard 2', name: 'Standard 2' },
        { standardId: 'Standard 3', name: 'Standard 3' },
      ] as Standard[];
      manageDialogHandler.selectedStandardItem = { standardId: 'Standard 2' } as Standard;

      hvacFacade.standards$ = of(standards);

      manageDialogHandler.getStandardsForUniqueNameCheck().subscribe((filteredStandards) => {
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

      manageDialogHandler.metalsDataSource = [{ metalId: metalId, name: metalName }] as Metal[];
      manageDialogHandler.standardsDataSource = [{standardId, name: standardName, metalId, metalName, pressureClasses: pressureClasses}];

      manageDialogHandler.createStandard(standardName, metalId);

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
      manageDialogHandler.selectedStandardItem = { standardId: standardId } as Standard;
      manageDialogHandler.standardsDataSource = [{standardId, name: standardName, metalId, metalName, pressureClasses: pressureClasses}];

      manageDialogHandler.editStandard(standardName);

      expect(hvacFacade.editStandard).toHaveBeenCalledWith(standardId, request);
    });
  });
});
