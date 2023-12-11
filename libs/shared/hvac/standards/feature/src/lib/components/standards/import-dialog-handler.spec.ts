import { TranslocoService } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { ImportDialogHandler } from './import-dialog-handler';
import { cold } from 'jasmine-marbles';
import { waitForAsync } from '@angular/core/testing';
import { UiStandard } from '@hcworkspace/shared/hvac/standards/model';

describe('ImportDialogHandler', () => {
  let hvacFacade: HvacStandardsFacade;

  const dummyShopId = 'dummyShopId';
  const dummyProjectId = 'dummyProjectId';

  const shopStandards = [
    { id: 'ShopStandard 1', name: 'ShopStandard 1' },
    { id: 'AShopStandard 2', name: 'AShopStandard 2' },
  ];

  const sortedShopStandards = [
    { id: 'AShopStandard 2', name: 'AShopStandard 2' },
    { id: 'ShopStandard 1', name: 'ShopStandard 1' },
  ];

  const shopStandardsDuplicateNames = [
    { id: 'ShopStandard 1', name: 'Standard 1' },
    { id: 'AShopStandard 2', name: 'Standard 1 1' },
  ];

  const standardRequests = [
    { shopId: dummyShopId, name: 'ShopStandard 1', projectId: dummyProjectId, standardId: 'ShopStandard 1' },
    { shopId: dummyShopId, name: 'AShopStandard 2', projectId: dummyProjectId, standardId: 'AShopStandard 2' }];

  const standardDuplicatesRequests = [
    { shopId: dummyShopId, name: 'Standard 1 2', projectId: dummyProjectId, standardId: 'ShopStandard 1' },
    { shopId: dummyShopId, name: 'Standard 1 1 1', projectId: dummyProjectId, standardId: 'AShopStandard 2' }]

  const projectStandardsDuplicates: UiStandard[] = [
    {
      id: 'standardId1',
      name: 'Standard 1',
      pressureClasses: []
    },
    {
      id: 'standardId2',
      name: 'Standard 1 1',
      pressureClasses: []
    },
  ];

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
  let importDialogHandler: ImportDialogHandler;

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

    hvacFacade.selectedShopId$ = of(dummyShopId);
    hvacFacade.selectedProjectId$ = of(dummyProjectId);
    hvacFacade.standards$ = of(projectStandardsDuplicates);

    importDialogHandler = new ImportDialogHandler(hvacFacade, translocoServiceStub, isDialogVisible$);
  }));

  it('should create', () => {
    expect(importDialogHandler).toBeTruthy();
  });

  describe('constructor', () => {
    it('should initialize the data source arrays with the values obtained from the hvacfacade', () => {
      importDialogHandler = new ImportDialogHandler(hvacFacade, translocoServiceStub, isDialogVisible$);

      expect(importDialogHandler).toBeTruthy();
    });
  });

  describe('createImportDialog', () => {
    it('should set the expected dialog parameters and show the dialog', () => {

      const expectedParameters = {
        action: 'import',
        title: 'hvacStandards.standards.importDialog.title',
        cancel: 'cancelButton',
        submit: 'importButton',
        inputField: {
          nameLabel: 'hvacStandards.standards.importDialog.name',
          tipLabel: 'hvacStandards.standards.importDialog.tipLabel',
          tipText: 'hvacStandards.standards.importDialog.tipText',
          dropDonwPlaceholder: 'hvacStandards.standards.importDialog.dropDonwPlaceholder',
          shopStandardslist$: of(sortedShopStandards)
        }
      };

      importDialogHandler.selectedProjectId = dummyProjectId;
      const actualParameters = importDialogHandler.createImportDialog(shopStandards);

      expect(actualParameters.action).toBe(expectedParameters.action);
      expect(actualParameters.title).toBe(expectedParameters.title);
      expect(actualParameters.cancel).toBe(expectedParameters.cancel);
      expect(actualParameters.submit).toBe(expectedParameters.submit);
      expect(actualParameters.inputField.nameLabel).toBe(expectedParameters.inputField.nameLabel);
      expect(actualParameters.inputField.tipLabel).toBe(expectedParameters.inputField.tipLabel);
      expect(actualParameters.inputField.tipText).toBe(expectedParameters.inputField.tipText);
      expect(actualParameters.inputField.dropDonwPlaceholder).toBe(expectedParameters.inputField.dropDonwPlaceholder);

      const expectedList = cold('(b|)', { b: shopStandards, });
      expect(actualParameters.inputField.shopStandardslist$).toBeObservable(expectedList);
    });
  });

  describe('importDialogCallback', () => {

    [{ shopStandards, requests: standardRequests }, { shopStandards: shopStandardsDuplicateNames, requests: standardDuplicatesRequests }].forEach(testCase => {
      it('should prepare data and call import shop standard from facade', () => {
        const shopStandardIds = ['ShopStandard 1', 'AShopStandard 2', 'UiStandard 3']
        jest.spyOn(importDialogHandler, "dialogHide");
        const data: any = {};
        importDialogHandler.standardsDataSource = testCase.shopStandards;
        importDialogHandler.projectStandars = projectStandardsDuplicates;

        importDialogHandler.importDialogCallback(data, shopStandardIds);

        expect(importDialogHandler.dialogHide).toHaveBeenCalled();
        expect(hvacFacade.importShopStandards).toHaveBeenCalledWith(dummyShopId, dummyProjectId, testCase.requests);
      });
    });

    it('empty shop standards ids to import', () => {
      const shopStandardIds = []
      jest.spyOn(importDialogHandler, "dialogHide");
      const data: any = {};
      importDialogHandler.standardsDataSource = shopStandards;
      importDialogHandler.projectStandars = projectStandardsDuplicates;

      importDialogHandler.importDialogCallback(data, shopStandardIds);

      expect(importDialogHandler.dialogHide).toHaveBeenCalled();
      expect(hvacFacade.importShopStandards).not.toHaveBeenCalled();
    });
  });

  describe('dialogHide', () => {
    it('should hide the dialog', () => {
      const data = { inputField: { input: 'string' } };

      importDialogHandler.dialogHide(data);

      expect(data.inputField.input).toBeNull();
      expect(importDialogHandler.isDialogVisible$.value).toBe(false);
    });
  });

});
