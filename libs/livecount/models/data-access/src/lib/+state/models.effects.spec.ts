import { TestBed } from '@angular/core/testing';
import { AddModelDetails, Model3D, Template } from '@hcworkspace/livecount/models/model';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { CustomerApi, LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { ModelsService } from '../services/models.service';
import * as ModelsActions from './models.actions';
import { mapSettingsGroupToTemplate, mapTemplateToSettingsGroup, ModelsEffects, ngrxSignalr } from './models.effects';
import { MODELS_TEMPLATE_APP_SETTING_KEY } from './models.reducer';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { signal } from '@angular/core';
import { DeleteModelsStatus } from '../models/delete-models-status.model';

describe(ModelsEffects.name, () => {
  let actions$: ReplaySubject<any>;
  let service: ModelsService;
  let applicationSettingsGroupService: ApplicationSettingsGroupService;
  let licenseApi: LicenseApi;
  let model: Model3D = {
    id: 'id1',
    estimateId: 'estimateId',
    customerId: 'customerId',
    status: '1',
    groupingDefinition: [],
    selectedItemTypes: [],
    activeProperties: [],
    activeVersion: {
      connectVersionId: '1',
      connectFileId: 'connectFileId',
      name: '3DModel1',
      versionNumber: 1,
      isModelConverted: false,
      uploadedAt: '21/06/23',
      thumbnailPath: 'mode1.png',
    },
    versions: [],
  };
  let addModel: AddModelDetails = {
    id: 'id1',
    name: '3DModel1',
    thumbnailPath: 'mode1.png',
    status: '1',
    createdDate: '21/06/23',
    estimateId: 'estimateId',
    customerId: 'customerId',
    connectFileId: 'connectFileId',
    versionId: '1',
    selectedItemTypes: ['other', 'beam', 'column'],
    groupingDefinition: ['Class,Tekla Common'],
    activeProperties: [],
  };
  const applicationId = 'test-application-id';
  const customerId = 'customerId';
  const licenseApi$ = new BehaviorSubject(customerId);

  beforeEach(() => {
    actions$ = new ReplaySubject<any>(1);
    service = MockService(ModelsService);
    applicationSettingsGroupService = MockService(ApplicationSettingsGroupService);
    licenseApi = MockService(LicenseApi, {
      get licenseAccountId$() {
        return licenseApi$;
      },
    });

    const estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimateId'),
    });
    const authenticateApi = MockService(AuthenticateApi, {
      userId: signal('userId'),
    });
    const customerApi = MockService(CustomerApi, {
      selectedCustomerId: signal('customerId'),
    });

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions$),
        { provide: ModelsService, useFactory: () => service },
        { provide: ApplicationSettingsGroupService, useFactory: () => applicationSettingsGroupService },
        { provide: LicenseApi, useValue: licenseApi },
        { provide: ENVIRONMENT_APPLICATION_ID, useValue: applicationId },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: CustomerApi, useFactory: () => customerApi },
        { provide: MODEL3D_QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'model3dQuantityTakeoffBaseURI' },
      ],
    });
  });

  describe('loadModels$', () => {
    it('should dispatch modelsLoaded', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const modelList: Model3D[] = [
        {
          id: 'modelID',
          estimateId: '',
          customerId: 'CustomerId',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: '',
            name: '3D Model File Name',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
        },
      ];
      const serviceSpy = jest.spyOn(serviceStub, 'loadModels').mockReturnValue(of(modelList));
      const includeFileDownloadURL = true;
      actions$.next(
        ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: includeFileDownloadURL })
      );
      const expected = ModelsActions.modelsLoaded({ models: modelList });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.loadModels$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error retrieving models', () => {
      const includeFileDownloadURL = true;
      actions$.next(
        ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: includeFileDownloadURL })
      );

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(throwError('test-error'));

      const subject = TestBed.inject(ModelsEffects);
      subject.loadModels$.subscribe((result) => expect(result.type).toEqual(ModelsActions.modelsLoadError.type));
    });
  });

  describe('add3DModelAndTakeoffItems$', () => {
    it('should dispatch addModelSuccess with isSuccess=true when response is not null', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const addModelResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          fileDownloadUrl: 'https://example.com/model-download',
          isModelConverted: false,
        },
      };
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(addModelResponse));
      actions$.next(ModelsActions.addModel({ model: addModel }));
      const expected = ModelsActions.addModelSuccess({ isSuccess: true, model: addModelResponse });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(emits.length).toBe(1);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch addModelSuccess and updateModelConversionInProgress when model is already converted', (done) => {
      const serviceStub = TestBed.inject(ModelsService);
      const addModelResponse: Model3D = {
        ...model,
        activeVersion: {
          ...model.activeVersion,
          fileDownloadUrl: 'https://example.com/model-download',
          isModelConverted: true,
        },
      };
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(addModelResponse));
      actions$.next(ModelsActions.addModel({ model: addModel }));

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        emits.push(result);
        
        // After receiving both actions, verify
        if (emits.length === 2) {
          expect(emits[0]).toEqual(ModelsActions.addModelSuccess({ isSuccess: true, model: addModelResponse }));
          expect(emits[1]).toEqual(ModelsActions.updateModelConversionInProgress({ percentage: undefined }));
          expect(serviceSpy).toHaveBeenCalledTimes(1);
          done();
        }
      });
    });

    it('should dispatch addModelSuccess with isSuccess=false when response is null', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = jest.spyOn(serviceStub, 'addModel').mockReturnValue(of(null));
      actions$.next(ModelsActions.addModel({ model: addModel }));
      const expected = ModelsActions.addModelSuccess({ isSuccess: false, model: null });
      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.add3DModelAndTakeoffItems$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(emits.length).toBe(1);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error adding model', () => {
      actions$.next(ModelsActions.addModel({ model: addModel }));

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'addModel').mockReturnValue(throwError('test-error'));

      const effects = TestBed.inject(ModelsEffects);

      effects.add3DModelAndTakeoffItems$.subscribe((result) =>
        expect(result.type).toEqual(ModelsActions.addModelError.type)
      );
    });
  });

  describe('saveTemplate$', () => {
    it('should dispatch saveTemplateSuccess', () => {
      const { template, appSetting: response } = getSampleTemplateAndAppSettingData();
      const saveSpy = jest
        .spyOn(applicationSettingsGroupService, 'saveApplicationSettingsGroup')
        .mockReturnValue(of(response));

      actions$.next(ModelsActions.saveTemplate({ template }));
      const expected = ModelsActions.saveTemplateSuccess({ template: mapSettingsGroupToTemplate(response) });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.saveTemplate$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(saveSpy).toHaveBeenCalledWith(
        `${customerId}.${applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`,
        mapTemplateToSettingsGroup(template)
      );
    });

    it('should dispatch saveTemplateFailure when api fails to save', () => {
      const { template, appSetting: response } = getSampleTemplateAndAppSettingData();
      const saveSpy = jest
        .spyOn(applicationSettingsGroupService, 'saveApplicationSettingsGroup')
        .mockReturnValueOnce(throwError(() => {}));

      actions$.next(ModelsActions.saveTemplate({ template }));
      const expected = ModelsActions.saveTemplateFailure({ template });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.saveTemplate$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(saveSpy).toHaveBeenCalledWith(
        `${customerId}.${applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`,
        mapTemplateToSettingsGroup(template)
      );
    });
  });

  describe('getAllTemplates$', () => {
    it('should dispatch getAllTemplatesSuccess', () => {
      const groupKey = `${customerId}.${applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`;
      const { template, appSetting } = getSampleTemplateAndAppSettingData();
      const response = [appSetting];

      const getAllSpy = jest
        .spyOn(applicationSettingsGroupService, 'getAllApplicationSettingsGroups')
        .mockReturnValue(of(response));
      actions$.next(ModelsActions.getAllTemplates());
      const expected = ModelsActions.getAllTemplatesSuccess({ templates: [template] });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.getAllTemplates$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(getAllSpy).toHaveBeenCalledWith(groupKey);
    });
  });

  describe('deleteModels$', () => {
    it('should emit NO_ACTION when deleteModels is called', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const modelIds = ['model1', 'model2'];
      jest.spyOn(serviceStub, 'deleteModels').mockReturnValue(of(undefined));

      const effects = TestBed.inject(ModelsEffects);
      const emits = [];
      effects.deleteModels$.subscribe((result) => {
        emits.push(result);
      });

      actions$.next(ModelsActions.deleteModels({ modelIds }));

      expect(emits[0]).toEqual({ type: 'NO_ACTION' });
    });

     it('should emit deleteModelsFailure when deleteModels fails', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const modelIds = ['model1', 'model2'];
      jest.spyOn(serviceStub, 'deleteModels').mockReturnValue(throwError('delete-error'));

      const effects = TestBed.inject(ModelsEffects);
      const emits = [];
      effects.deleteModels$.subscribe((result) => {
        emits.push(result);
      });

      actions$.next(ModelsActions.deleteModels({ modelIds }));

      expect(emits[0]).toEqual(ModelsActions.deleteModelsFailure({ error: 'delete-error' }));
    });
  });

  describe('createDeleteModelsConnection$', () => {
    it('should dispatch createSignalRHub action when createDeleteModelsSignalRConnection action is dispatched', () => {
      // Arrange
      const expectedGroupId = 'customerId_userId_estimateId_DELETE_MODELS';
      const expectedHubUrl = `model3dQuantityTakeoffBaseURI/deletemodelshub?groupId=${expectedGroupId}`;
      const effects = TestBed.inject(ModelsEffects);

      // Act
      actions$.next(ModelsActions.createDeleteModelsSignalRConnection());

      // Assert
      effects.createDeleteModelsConnection$.subscribe((result) => {
        expect(result.type).toContain('createSignalRHub');
        expect(result.hubUrl).toBe(expectedHubUrl);
        expect(result.hubName).toBe('DeleteModelsHub');
        expect(result.automaticReconnect).toBe(true);
      });
    });
  });

  describe('listenToDeleteModelsEvents$', () => {
    it('should emit deleteModelsSuccess action when DeleteModelsSuccess event is received', () => {
      // Arrange
      const modelIds = ['model1', 'model2'];
      const hub = {
        hubName: 'DeleteModelsHub',
        url: 'test-url',
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === DeleteModelsStatus.DeleteModelsSuccess) {
          return of(modelIds);
        }
        return EMPTY;
      });
      const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      const effects = TestBed.inject(ModelsEffects);
      const emits: any[] = [];

      // Act
      effects.listenToDeleteModelsEvents$.subscribe();
      actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
      switchMapHubToActionSpyOn.mock.calls[0]
        [0]({ hub: signalRHub } as any)
        .subscribe((response) => emits.push(response));

      // Assert
      expect(emits[0]).toEqual(ModelsActions.deleteModelsSuccess({ modelIds }));
    });

    it('should emit deleteModelsFailure action when DeleteModelsFailure event is received', () => {
      // Arrange
      const error = 'Failed to delete models';
      const hub = {
        hubName: 'DeleteModelsHub',
        url: 'test-url',
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === DeleteModelsStatus.DeleteModelsFailure) {
          return of(error);
        }
        return EMPTY;
      });
      const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      const effects = TestBed.inject(ModelsEffects);
      const emits: any[] = [];

      // Act
      effects.listenToDeleteModelsEvents$.subscribe();
      actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
      switchMapHubToActionSpyOn.mock.calls[0]
        [0]({ hub: signalRHub } as any)
        .subscribe((response) => emits.push(response));

      // Assert
      expect(emits[0]).toEqual(ModelsActions.deleteModelsFailure({ error }));
    });
  });

  describe('disconnectDeleteModels$', () => {
    it('should dispatch stopSignalRHub action when disconnectDeleteModelsSignalR is dispatched', () => {
      // Arrange
      const expectedGroupId = 'customerId_userId_estimateId_DELETE_MODELS';
      const expectedHub = {
        url: `model3dQuantityTakeoffBaseURI/deletemodelshub?groupId=${expectedGroupId}`,
        hubName: 'DeleteModelsHub',
      };
      const expected = ngrxSignalr.stopSignalRHub(expectedHub);
      const effects = TestBed.inject(ModelsEffects);
      const emits: any[] = [];

      // Act
      effects.disconnectDeleteModels$.subscribe((result) => {
        emits.push(result);
      });
      actions$.next(ModelsActions.disconnectDeleteModelsSignalR());

      // Assert
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('updateModel$', () => {
    it('should dispatch updateModelSuccess when updateModel endPoint returns true ', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = jest.spyOn(serviceStub, 'updateModels').mockReturnValue(of(true));
      actions$.next(
        ModelsActions.updateModels({
          update3DModelsRequest: [{ id: '1', fieldName: 'name', updatedValue: 'updatedName' }],
        })
      );
      const expected = ModelsActions.updateModelsSuccess({
        update3DModelsRequest: [{ id: '1', fieldName: 'name', updatedValue: 'updatedName' }],
      });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateModels$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error updating model', () => {
      actions$.next(
        ModelsActions.updateModels({
          update3DModelsRequest: [{ id: '1', fieldName: 'name', updatedValue: 'updatedName' }],
        })
      );
      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'updateModels').mockReturnValue(throwError('test-error'));

      const effects = TestBed.inject(ModelsEffects);

      effects.updateModels$.subscribe((result) => {
        expect(result.type).toEqual(ModelsActions.updateModelsError.type);
      });
    });
  });

  describe('deleteTemplate$', () => {
    it('should dispatch deleteTemplateSuccess', () => {
      const { template } = getSampleTemplateAndAppSettingData();
      const deleteSpy = jest
        .spyOn(applicationSettingsGroupService, 'deleteApplicationSettingById')
        .mockReturnValue(of(true));

      actions$.next(ModelsActions.deleteTemplate({ template }));
      const expected = ModelsActions.deleteTemplateSuccess({ template });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.deleteTemplate$.subscribe((result) => {
        emits.push(result);
      });

      expect(emits[0]).toEqual(expected);
      expect(deleteSpy).toHaveBeenCalledWith(
        `${customerId}.${applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`,
        template.id
      );
    });

    it('should dispatch deleteTemplateFailure when api fails to delete', () => {
      const { template } = getSampleTemplateAndAppSettingData();
      const deleteSpy = jest
        .spyOn(applicationSettingsGroupService, 'deleteApplicationSettingById')
        .mockReturnValueOnce(throwError(() => {}));

      actions$.next(ModelsActions.deleteTemplate({ template }));
      const expected = ModelsActions.deleteTemplateFailure({ template });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.deleteTemplate$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(deleteSpy).toHaveBeenCalledWith(
        `${customerId}.${applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`,
        template.id
      );
    });

    it('should dispatch deleteTemplateFailure when api returns false', () => {
      const { template } = getSampleTemplateAndAppSettingData();
      const deleteSpy = jest
        .spyOn(applicationSettingsGroupService, 'deleteApplicationSettingById')
        .mockReturnValue(of(false));

      actions$.next(ModelsActions.deleteTemplate({ template }));
      const expected = ModelsActions.deleteTemplateFailure({ template });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.deleteTemplate$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(deleteSpy).toHaveBeenCalledWith(
        `${customerId}.${applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`,
        template.id
      );
    });
  });

  describe('updateTemplate$', () => {
    it('should dispatch updateTemplateSuccess', () => {
      const { template, appSetting: response } = getSampleTemplateAndAppSettingData();
      const updateSpy = jest
        .spyOn(applicationSettingsGroupService, 'updateApplicationSettingById')
        .mockReturnValue(of(response));

      actions$.next(ModelsActions.updateTemplate({ template }));
      const expected = ModelsActions.updateTemplateSuccess({
        template: mapSettingsGroupToTemplate(response),
      });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateTemplate$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(updateSpy).toHaveBeenCalledWith(
        `${customerId}.${applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`,
        template.id,
        'Value',
        {
          itemTypes: template.itemTypes,
          modelProperties: template.modelProperties,
          quantityMappings: template.quantityMappings,
          groupProperties: template.groupProperties,
        }
      );
    });

    it('should dispatch updateTemplateFailure when api fails to update', () => {
      const { template } = getSampleTemplateAndAppSettingData();
      const updateSpy = jest
        .spyOn(applicationSettingsGroupService, 'updateApplicationSettingById')
        .mockReturnValueOnce(throwError(() => new Error('API Error')));

      actions$.next(ModelsActions.updateTemplate({ template }));
      const expected = ModelsActions.updateTemplateFailure({ template });

      const emits = [];
      const effects = TestBed.inject(ModelsEffects);
      effects.updateTemplate$.subscribe((result) => {
        emits.push(result);
      });
      expect(emits[0]).toEqual(expected);
      expect(updateSpy).toHaveBeenCalledWith(
        `${customerId}.${applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`,
        template.id,
        'Value',
        {
          itemTypes: template.itemTypes,
          modelProperties: template.modelProperties,
          quantityMappings: template.quantityMappings,
          groupProperties: template.groupProperties,
        }
      );
    });
  });
});

function getSampleTemplateAndAppSettingData(): { template: Template; appSetting: ApplicationSettingsGroup } {
  const template: Template = {
    id: 'templateId',
    name: 'templateName',
    itemTypes: ['wall'],
    modelProperties: [
      'Assembly Code,Identity Data',
      'NetSurfaceArea,Trimble Connect Quantity Data',
      'NetVolume,Trimble Connect Quantity Data',
    ],
    quantityMappings: [
      {
        quantityName: 'Net Volume' as any,
        mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
      },
      {
        quantityName: 'Bottom Surface Area',
        mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
      },
    ],
    groupProperties: ['Assembly Code,Identity Data'],
  };

  const appSetting = mapTemplateToSettingsGroup(template);

  return { template, appSetting };
}
