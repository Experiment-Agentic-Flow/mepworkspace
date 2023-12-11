import { CreateStandardRequest, PressureClass, UiStandard,
  ReplacePressureClassRequest, UpdateStandard } from '@hcworkspace/shared/hvac/standards/model';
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
    { id: 'UiStandard 1', name: 'UiStandard 1' },
    { id: 'UiStandard 2', name: 'UiStandard 2' },
  ];

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    jest.spyOn(hvacFacade, 'loadStandards').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deleteDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deletePressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editGauge').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editMaterial').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadDimensions').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadMaterials').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadPressureClasses').mockImplementation(() => { });    
    jest.spyOn(hvacFacade, 'importShopStandards').mockImplementation(() => { });

    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedStandardId$ = new Observable<string>();
    hvacFacade.standards$ = of(defaultStandards as UiStandard[]);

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
      const selectedStandard = defaultStandards[0] as UiStandard;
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
        { id: 'Pressure 1', name: 'Pressure 1' },
        { id: 'Pressure 2', name: 'Pressure 2' },
      ];
      const selectedStandard = { ...defaultStandards[0] } as UiStandard;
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
        { id: 'Pressure 1', name: 'Pressure 1' },
        { id: 'Pressure 2', name: 'Pressure 2' },
      ];
      const selectedStandard = { ...defaultStandards[0], pressureClasses } as UiStandard;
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
      const createSpy = jest.spyOn(manageDialogHandler, 'createStandard').mockImplementation(() => { });
      const hideSpy = jest.spyOn(manageDialogHandler, 'dialogHide').mockImplementation(() => { });
      const data = { inputField: { input: ' standardName  ' } };

      manageDialogHandler.addStandardDialogCallback(data);

      expect(createSpy).toHaveBeenCalledWith('standardName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('addPressureDialogCallback', () => {
    it('should call createPressure with the input string and call dialogHide', () => {
      const createSpy = jest.spyOn(manageDialogHandler, 'createPressure').mockImplementation(() => { });
      const hideSpy = jest.spyOn(manageDialogHandler, 'dialogHide').mockImplementation(() => { });
      const data = { inputField: { input: ' pressureName  ' } };

      manageDialogHandler.addPressureDialogCallback(data);

      expect(createSpy).toHaveBeenCalledWith('pressureName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('manageStandardDialogCallback', () => {
    it('should call editStandard with the input string and call dialogHide', () => {
      const editSpy = jest.spyOn(manageDialogHandler, 'editStandard').mockImplementation(() => { });
      const hideSpy = jest.spyOn(manageDialogHandler, 'dialogHide').mockImplementation(() => { });
      const data = { inputField: { input: ' standardName  ' } };

      manageDialogHandler.manageStandardDialogCallback(data);

      expect(editSpy).toHaveBeenCalledWith('standardName');
      expect(hideSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editPressureDialogCallback', () => {
    it('should call editPressure with the input string and call dialogHide', () => {
      const editSpy = jest.spyOn(manageDialogHandler, 'editPressure').mockImplementation(() => { });
      const hideSpy = jest.spyOn(manageDialogHandler, 'dialogHide').mockImplementation(() => { });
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
        { id: 'UiStandard 1', name: 'UiStandard 1' },
        { id: 'UiStandard 2', name: 'UiStandard 2' },
        { id: 'UiStandard 3', name: 'UiStandard 3' },
      ] as UiStandard[];
      manageDialogHandler.selectedStandardItem = { id: 'UiStandard 2' } as UiStandard;

      hvacFacade.standards$ = of(standards);

      manageDialogHandler.getStandardsForUniqueNameCheck().subscribe((filteredStandards) => {
        expect(filteredStandards.length).toEqual(2);
        expect(filteredStandards.find((m) => m.id == 'UiStandard 1')).toBeTruthy();
        expect(filteredStandards.find((m) => m.id == 'UiStandard 2')).toBeFalsy();
        expect(filteredStandards.find((m) => m.id == 'UiStandard 3')).toBeTruthy();
      });
    });
  });

  describe('getPressuresForUniqueNameCheck', () => {
    it('should return all pressures from the selected standard', () => {
      const standards = [
        { id: 'UiStandard 1', name: 'UiStandard 1', pressureClasses: [{ id: 'Pressure 1' }, { id: 'Pressure 2' }] },
        { id: 'UiStandard 2', name: 'UiStandard 2', pressureClasses: [{ id: 'Pressure 3' }, { id: 'Pressure 4' }] },
        { id: 'UiStandard 3', name: 'UiStandard 3', pressureClasses: [{ id: 'Pressure 5' }, { id: 'Pressure 6' }] },
      ] as UiStandard[];
      manageDialogHandler.selectedStandardItem = { id: 'UiStandard 2' } as UiStandard;

      hvacFacade.standards$ = of(standards);

      manageDialogHandler.getPressuresForUniqueNameCheck().subscribe((pressures) => {
        expect(pressures.length).toEqual(2);
        expect(pressures.find((m) => m.id == 'Pressure 3')).toBeTruthy();
        expect(pressures.find((m) => m.id == 'Pressure 4')).toBeTruthy();
        expect(pressures.find((m) => m.id == 'Pressure 5')).toBeFalsy();
      });
    });
  });

  describe('createStandard', () => {
    const standardId = 'standardId';
    const shopId = 'Dummy shop id';
    const standardName = 'standardName';
    const pressureClasses = [{ name: 'pressureClass', id: 'pressureClassId' }];
    const projectId = "Dummy project id";
    [
      {
        projectId: projectId,
        standardDataSource: { id: standardId, name: standardName, pressureClasses: pressureClasses, projectId },
        request: { name: standardName, shopId: shopId, projectId: projectId }
      },
      {
        projectId: null,
        standardDataSource: { id: standardId, name: standardName, pressureClasses: pressureClasses },
        request: { name: standardName, shopId: shopId }
      },

    ].forEach((testCase) =>
      it('should call createStandard on the facade with the standardId and a CreateStandardRequest', () => {
        hvacFacade.selectedProjectId$ = of(testCase.projectId);
        hvacFacade.selectedShopId$ = of(shopId);

        const request: CreateStandardRequest = testCase.request; // The pressure classes are not available when a standard is created

        manageDialogHandler.standardsDataSource = [testCase.standardDataSource];

        manageDialogHandler.createStandard(standardName);

        expect(hvacFacade.createStandard).toHaveBeenCalledWith(request);
      }));



  });

  describe('createPressure', () => {
    it('should call createPressure on the facade with the pressureId and a CreatePressureRequest', () => {
      const pressureClassName = 'pressureClassName';
      const standardId = 'standardId';
      const standardName = 'standardName';
      manageDialogHandler.selectedStandardItem = { id: standardId } as UiStandard;
      const request = { name: pressureClassName, standardId };

      manageDialogHandler.standardsDataSource = [{ id: standardId, name: standardName }] as UiStandard[];

      manageDialogHandler.createPressure(pressureClassName);

      expect(hvacFacade.createPressureClass).toHaveBeenCalledWith(request);
    });
  });


  describe('editStandard', () => {
    [
      { projectId: 'Dummy projectId' },
      { projectId: null },
    ].forEach((testCase) =>
    it('should call editStandard on the facade with the standardId and a UpdateStandard', () => {
      const standardId = 'standardId';
      const standardName = 'standardName';
      const pressureClasses = [{ name: 'pressureClass', id: 'pressureClassId' }];
      const updateStandardModel: UpdateStandard = { name: standardName, projectId: testCase.projectId, pressureClasses: pressureClasses };
      hvacFacade.selectedProjectId$ = of(testCase.projectId);

      manageDialogHandler.selectedStandardItem = { id: standardId } as UiStandard;
      manageDialogHandler.standardsDataSource = [{ id: standardId, name: standardName, pressureClasses: pressureClasses }];

      manageDialogHandler.editStandard(standardName);
//TODO:Fix 
    //  expect(hvacFacade.editStandard).toHaveBeenCalledWith(standardId, updateStandardModel);
    }));
  });

  describe('editPressure', () => {
    it('should call editPressure on the facade with the pressureId and a pressureReplaceRequest', () => {
      const pressureClassName = 'pressureClassName';
      const pressureClassId = 'pressureClassId';
      const standardId = 'standardId';
      const standardName = 'standardName';
      const request: ReplacePressureClassRequest = { name: pressureClassName };
      manageDialogHandler.standardsDataSource = [{ id: standardId, name: standardName, pressureClasses: [{ id: pressureClassId, name: pressureClassName }] }] as UiStandard[];
      manageDialogHandler.selectedPressureClassItem = { id: pressureClassId } as PressureClass;

      manageDialogHandler.editPressure(pressureClassName);

      //TODO: fix this issue
      //expect(hvacFacade.editPressureClass).toHaveBeenCalledWith(pressureClassId, request);
    });
  });
});
