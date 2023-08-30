import { PressureClass, ShopStandard, UpdatePressureClassRequest, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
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
    translate(key: any) { return key },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };
  const isDialogVisible$ = new BehaviorSubject(false);
  let manageDialogHandler: ManageDialogHandler;

  const defaultStandards = [
    { id: 'ShopStandard 1', name: 'ShopStandard 1' },
    { id: 'ShopStandard 2', name: 'ShopStandard 2' },
  ];

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedStandardId$ = new Observable<string>();
    hvacFacade.standards$ = of(defaultStandards as ShopStandard[]);

    manageDialogHandler = new ManageDialogHandler(hvacFacade, translocoServiceStub, isDialogVisible$);
  }));

  it('should create', () => {
    expect(manageDialogHandler).toBeTruthy();
  });

  describe('constructor', () => {
    it('should initialize the data source arrays with the values obtained from the hvacfacade', () => {
      manageDialogHandler = new ManageDialogHandler(hvacFacade, translocoServiceStub, isDialogVisible$);

      expect(manageDialogHandler).toBeTruthy();
      expect(manageDialogHandler.standardsDataSource.length).toBe(2);
    });
  });

  describe('createEditStandardDialog', () => {
    it('should set the expected dialog parameters and show the dialog', () => {
      const selectedStandard = defaultStandards[0] as ShopStandard;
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

      const expectedList = cold('(b|)', { b: [defaultStandards[1]] });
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
      const expectedList = cold('(b|)', { b: defaultStandards });
      expect(actualParameters.inputField.list$).toBeObservable(expectedList);
    });
  });

  describe('createEditPressureDialog', () => {
    it('should set the expected dialog parameters and show the dialog', () => {
      const expectedParameters = {
        action: 'edit',
        title: 'hvacStandards.standards.pressureClass.pressureDialog.editPressure',
        cancel: 'cancelButton',
        submit: 'saveButton',
        inputField: {
          input: 'Pressure 1',
          label: 'hvacStandards.standards.pressureClass.pressureDialog.pressureName',
          maxLength: 128,
          duplicateNameErrorMessage: 'hvacStandards.standards.pressureClass.pressureDialog.duplicateNameMessage',
        }
      };
      const pressureClasses = [
        { pressureClassId: 'Pressure 1', name: 'Pressure 1' },
        { pressureClassId: 'Pressure 2', name: 'Pressure 2' },
      ];
      const selectedStandard = { ...defaultStandards[0], pressureClasses } as ShopStandard;
      hvacFacade.standards$ = of([selectedStandard]);

      const actualParameters = manageDialogHandler.createEditPressureDialog(pressureClasses[0], selectedStandard);

      expect(actualParameters.action).toBe(expectedParameters.action);
      expect(actualParameters.title).toBe(expectedParameters.title);
      expect(actualParameters.cancel).toBe(expectedParameters.cancel);
      expect(actualParameters.submit).toBe(expectedParameters.submit);
      expect(actualParameters.inputField.input).toBe(expectedParameters.inputField.input);
      expect(actualParameters.inputField.label).toBe(expectedParameters.inputField.label);
      expect(actualParameters.inputField.maxLength).toBe(expectedParameters.inputField.maxLength);
      expect(actualParameters.inputField.duplicateNameErrorMessage).toBe(expectedParameters.inputField.duplicateNameErrorMessage);
      const expectedList = cold('(b|)', { b: selectedStandard.pressureClasses });
      expect(actualParameters.inputField.list$).toBeObservable(expectedList);
    });
  });

  describe('createAddPressureDialog', () => {
    it('should set the expected dialog parameters and show the dialog', () => {
      const expectedParameters = {
        action: 'add',
        title: 'hvacStandards.standards.pressureClass.pressureDialog.createPressure',
        cancel: 'cancelButton',
        submit: 'addButton',
        inputField: {
          input: '',
          label: 'hvacStandards.standards.pressureClass.pressureDialog.pressureName',
          maxLength: 128,
          duplicateNameErrorMessage: 'hvacStandards.standards.pressureClass.pressureDialog.duplicateNameMessage',
        }
      };
      const pressureClasses = [
        { pressureClassId: 'Pressure 1', name: 'Pressure 1' },
        { pressureClassId: 'Pressure 2', name: 'Pressure 2' },
      ];
      const selectedStandard = { ...defaultStandards[0], pressureClasses } as ShopStandard;
      hvacFacade.standards$ = of([selectedStandard]);

      const actualParameters = manageDialogHandler.createAddPressureDialog(selectedStandard);

      expect(actualParameters.action).toBe(expectedParameters.action);
      expect(actualParameters.title).toBe(expectedParameters.title);
      expect(actualParameters.cancel).toBe(expectedParameters.cancel);
      expect(actualParameters.submit).toBe(expectedParameters.submit);
      expect(actualParameters.inputField.input).toBe(expectedParameters.inputField.input);
      expect(actualParameters.inputField.label).toBe(expectedParameters.inputField.label);
      expect(actualParameters.inputField.maxLength).toBe(expectedParameters.inputField.maxLength);
      expect(actualParameters.inputField.duplicateNameErrorMessage).toBe(expectedParameters.inputField.duplicateNameErrorMessage);
      const expectedList = cold('(b|)', { b: selectedStandard.pressureClasses });
      expect(actualParameters.inputField.list$).toBeObservable(expectedList);
    });
  });

  describe('isSubmitButtonEnabled', () => {
    [
      { data: { inputField: { input: 'string' } }, result: true },
      { data: { inputField: { input: '  string  ' } }, result: true },
      { data: { inputField: { input: '    ' } }, result: false },
      { data: { inputField: { input: '' } }, result: false },
    ].forEach((testCase) => {
      it(`should be called with "${testCase.data}" and return ${testCase.result}`, () => {
        expect(manageDialogHandler.isSubmitButtonEnabled(testCase.data)).toEqual(testCase.result);
      });
    });
  });

  describe('addStandardDialogCallback', () => {
    it('should call createStandard with the input string and call dialogHide', () => {
      const createSpy = spyOn(manageDialogHandler, 'createStandard');
      const hideSpy = spyOn(manageDialogHandler, 'dialogHide');
      const data = { inputField: { input: ' standardName  ' } };

      manageDialogHandler.addStandardDialogCallback(data);

      expect(createSpy).toHaveBeenCalledWith('standardName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('addPressureDialogCallback', () => {
    it('should call createPressure with the input string and call dialogHide', () => {
      const createSpy = spyOn(manageDialogHandler, 'createPressure');
      const hideSpy = spyOn(manageDialogHandler, 'dialogHide');
      const data = { inputField: { input: ' pressureName  ' } };

      manageDialogHandler.addPressureDialogCallback(data);

      expect(createSpy).toHaveBeenCalledWith('pressureName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('manageStandardDialogCallback', () => {
    it('should call editStandard with the input string and call dialogHide', () => {
      const editSpy = spyOn(manageDialogHandler, 'editStandard');
      const hideSpy = spyOn(manageDialogHandler, 'dialogHide');
      const data = { inputField: { input: ' standardName  ' } };

      manageDialogHandler.manageStandardDialogCallback(data);

      expect(editSpy).toHaveBeenCalledWith('standardName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editPressureDialogCallback', () => {
    it('should call editPressure with the input string and call dialogHide', () => {
      const editSpy = spyOn(manageDialogHandler, 'editPressure');
      const hideSpy = spyOn(manageDialogHandler, 'dialogHide');
      const data = { inputField: { input: ' pressureName  ' } };

      manageDialogHandler.editPressureDialogCallback(data);

      expect(editSpy).toHaveBeenCalledWith('pressureName');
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
        { id: 'ShopStandard 1', name: 'ShopStandard 1' },
        { id: 'ShopStandard 2', name: 'ShopStandard 2' },
        { id: 'ShopStandard 3', name: 'ShopStandard 3' },
      ] as ShopStandard[];
      manageDialogHandler.selectedStandardItem = { id: 'ShopStandard 2' } as ShopStandard;

      hvacFacade.standards$ = of(standards);

      manageDialogHandler.getStandardsForUniqueNameCheck().subscribe((filteredStandards) => {
        expect(filteredStandards.length).toEqual(2);
        expect(filteredStandards.find((m) => m.id == 'ShopStandard 1')).toBeTruthy();
        expect(filteredStandards.find((m) => m.id == 'ShopStandard 2')).toBeFalsy();
        expect(filteredStandards.find((m) => m.id == 'ShopStandard 3')).toBeTruthy();
      });
    });
  });

  describe('getPressuresForUniqueNameCheck', () => {
    it('should return all pressures from the selected standard', () => {
      const standards = [
        { id: 'ShopStandard 1', name: 'ShopStandard 1', pressureClasses: [{ pressureClassId: 'Pressure 1' }, { pressureClassId: 'Pressure 2' }] },
        { id: 'ShopStandard 2', name: 'ShopStandard 2', pressureClasses: [{ pressureClassId: 'Pressure 3' }, { pressureClassId: 'Pressure 4' }] },
        { id: 'ShopStandard 3', name: 'ShopStandard 3', pressureClasses: [{ pressureClassId: 'Pressure 5' }, { pressureClassId: 'Pressure 6' }] },
      ] as ShopStandard[];
      manageDialogHandler.selectedStandardItem = { id: 'ShopStandard 2' } as ShopStandard;

      hvacFacade.standards$ = of(standards);

      manageDialogHandler.getPressuresForUniqueNameCheck().subscribe((pressures) => {
        expect(pressures.length).toEqual(2);
        expect(pressures.find((m) => m.pressureClassId == 'Pressure 3')).toBeTruthy();
        expect(pressures.find((m) => m.pressureClassId == 'Pressure 4')).toBeTruthy();
        expect(pressures.find((m) => m.pressureClassId == 'Pressure 5')).toBeFalsy();
      });
    });
  });

  describe('createStandard', () => {
    it('should call createStandard on the facade with the standardId and a CreateStandardRequest', () => {
      hvacFacade.selectedProjectId$ = of(null);
      const standardId = 'standardId';
      const standardName = 'standardName';
      const pressureClasses = [{ name: 'pressureClass', pressureClassId: 'pressureClassId' }];
      const request = { name: standardName }; // The pressure classes are not available when a standard is created

      manageDialogHandler.standardsDataSource = [{ id: standardId, name: standardName, pressureClasses: pressureClasses }];

      manageDialogHandler.createStandard(standardName);

      expect(hvacFacade.createStandard).toHaveBeenCalledWith(request);
    });

    it('should call createStandard on the facade with the standardId and a CreateStandardRequest containing the projectId if it is available', () => {
      const projectId = 'projectId';
      const standardId = 'standardId';
      const standardName = 'standardName';
      const pressureClasses = [{ name: 'pressureClass', pressureClassId: 'pressureClassId' }];
      const request = { name: standardName, projectId }; // The pressure classes are not available when a standard is created
      hvacFacade.selectedProjectId$ = of(projectId);

      manageDialogHandler.standardsDataSource = [{  id: standardId, name: standardName, pressureClasses: pressureClasses }];

      manageDialogHandler.createStandard(standardName);

      expect(hvacFacade.createStandard).toHaveBeenCalledWith(request);
    });
  });

  describe('createPressure', () => {
    it('should call createPressure on the facade with the pressureId and a CreatePressureRequest', () => {
      const pressureClassName = 'pressureClassName';
      const standardId = 'standardId';
      const standardName = 'standardName';
      manageDialogHandler.selectedStandardItem = { id: standardId } as ShopStandard;
      const request = { name: pressureClassName, standardId };

      manageDialogHandler.standardsDataSource = [{ id: standardId, name: standardName }] as ShopStandard[];

      manageDialogHandler.createPressure(pressureClassName);

      expect(hvacFacade.createPressureClass).toHaveBeenCalledWith(request);
    });
  });


  describe('editStandard', () => {
    it('should call editStandard on the facade with the standardId and a standardReplaceRequest', () => {
      const standardId = 'standardId';
      const standardName = 'standardName';
      const pressureClasses = [{ name: 'pressureClass', pressureClassId: 'pressureClassId' }];
      const request: UpdateStandardRequest = { name: standardName, pressureClasses: pressureClasses };
      manageDialogHandler.selectedStandardItem = { id: standardId } as ShopStandard;
      manageDialogHandler.standardsDataSource = [{  id: standardId, name: standardName, pressureClasses: pressureClasses }];

      manageDialogHandler.editStandard(standardName);

      expect(hvacFacade.editStandard).toHaveBeenCalledWith(standardId, request);
    });
  });

  describe('editPressure', () => {
    it('should call editPressure on the facade with the pressureId and a pressureReplaceRequest', () => {
      const pressureClassName = 'pressureClassName';
      const pressureClassId = 'pressureClassId';
      const standardId = 'standardId';
      const standardName = 'standardName';
      const request: UpdatePressureClassRequest = { name: pressureClassName };
      manageDialogHandler.standardsDataSource = [{  id: standardId, name: standardName, pressureClasses: [{pressureClassId, name: pressureClassName}] }] as ShopStandard[];
      manageDialogHandler.selectedPressureClassItem = { pressureClassId } as PressureClass;

      manageDialogHandler.editPressure(pressureClassName);

      expect(hvacFacade.editPressureClass).toHaveBeenCalledWith(pressureClassId, request);
    });
  });
});
