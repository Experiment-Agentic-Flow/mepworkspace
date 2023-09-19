import { UiStandard } from '@hcworkspace/shared/hvac/standards/model';
import { TranslocoService } from '@ngneat/transloco';
import { HvacStandardsFacade, ShopDcsService, importShopStandards } from '@hcworkspace/shared/hvac/standards/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { ImportDialogHandler } from './import-dialog-handler';
import { cold } from 'jasmine-marbles';
import { waitForAsync } from '@angular/core/testing';

describe('ImportDialogHandler', () => {
  let hvacFacade: HvacStandardsFacade;

  const shopStandards = [
    { id: 'ShopStandard 1', name: 'ShopStandard 1' },
    { id: 'AShopStandard 2', name: 'AShopStandard 2' },
    { id: 'TShopStandard 3', name: 'TShopStandard 3' },
  ];


  const sortedShopStandards = [
    
    { id: 'AShopStandard 2', name: 'AShopStandard 2' },
    { id: 'ShopStandard 1', name: 'ShopStandard 1' },
    { id: 'TShopStandard 3', name: 'TShopStandard 3' },
  ];
  const shopDcsService: ShopDcsService = <any>{
    getAllShopStandards() { return of(shopStandards) },
  };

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

  const defaultStandards = [
    { id: 'UiStandard 1', name: 'UiStandard 1' },
    { id: 'UiStandard 2', name: 'UiStandard 2' },
  ];

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);

    hvacFacade.selectedShopId$ = of("dummyShopId");
    hvacFacade.selectedProjectId$ = of("dummyProjectId");

    importDialogHandler = new ImportDialogHandler(shopDcsService, hvacFacade, translocoServiceStub, isDialogVisible$);
  }));

  it('should create', () => {
    expect(importDialogHandler).toBeTruthy();
  });

  describe('constructor', () => {
    it('should initialize the data source arrays with the values obtained from the hvacfacade', () => {

      hvacFacade.selectedShopId$ = of("dummyShopId");
      importDialogHandler = new ImportDialogHandler(shopDcsService, hvacFacade, translocoServiceStub, isDialogVisible$);

      expect(importDialogHandler).toBeTruthy();
      expect(importDialogHandler.standardsDataSource.length).toBe(3);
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
          list$: of(sortedShopStandards)
        }
      };

      importDialogHandler.selectedProjectId = 'dummyProjectId';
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
      expect(actualParameters.inputField.list$).toBeObservable(expectedList);
    });
  });

  describe('importDialogCallback', () => {
    it('should prepare data and call import shop standard from facade', () => {
      const shopStandardIds = ['ShopStandard 1', 'AShopStandard 2', 'UiStandard 3']
      spyOn(importDialogHandler, "dialogHide");
      spyOn(shopDcsService, 'getAllShopStandards').and.returnValue(of(shopStandards));
      const data: any = {};
      importDialogHandler.standardsDataSource = shopStandards;
  
      importDialogHandler.importDialogCallback(data, shopStandardIds);

      expect(importDialogHandler.dialogHide).toHaveBeenCalled();
      expect(hvacFacade.importStandards).toHaveBeenCalledWith('dummyShopId', 'dummyProjectId', [shopStandards[0], shopStandards[1]]);
    });

    it('empty shop standards ids to import', () => {
      const shopStandardIds = []
      spyOn(importDialogHandler, "dialogHide");
      spyOn(shopDcsService, 'getAllShopStandards').and.returnValue(of(shopStandards));
      const data: any = {};
      importDialogHandler.standardsDataSource = shopStandards;

      importDialogHandler.importDialogCallback(data, shopStandardIds);

      expect(importDialogHandler.dialogHide).toHaveBeenCalled();
      expect(hvacFacade.importStandards).not.toHaveBeenCalled();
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
