import { TestBed } from '@angular/core/testing';
import { AddModelDetails, Model3D, PropertyType, Template } from '@hcworkspace/livecount/models/model';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { ModelsService } from '../services/models.service';
import * as ModelsActions from './models.actions';
import { mapSettingsGroupToTemplate, mapTemplateToSettingsGroup, ModelsEffects } from './models.effects';
import { MODELS_TEMPLATE_APP_SETTING_KEY } from './models.reducer';

describe(ModelsEffects.name, () => {
  let actions: Observable<any>;
  let effects: ModelsEffects;
  let service: ModelsService;
  let applicationSettingsGroupService: ApplicationSettingsGroupService;
  let licenseApi: LicenseApi;
  let model: Model3D = {
    id: 'id1',
    name: '3DModel1',
    thumbnailPath: 'mode1.png',
    status: '1',
    createdDate: '21/06/23',
    estimateId: 'estimateId',
    projectId: 'projectId',
    customerId: 'customerId',
    connectFileId: 'connectFileId',
    groupingDefinition: [],
    itemTypes: [],
    modelProperties: [],
    versionId: '1',
  };
  let addModel: AddModelDetails = {
    id: 'id1',
    name: '3DModel1',
    thumbnailPath: 'mode1.png',
    status: '1',
    createdDate: '21/06/23',
    estimateId: 'estimateId',
    projectId: 'projectId',
    customerId: 'customerId',
    connectFileId: 'connectFileId',
    itemTypes: ['other', 'beam', 'column'],
    modelProperties: ['Class,Tekla Common', 'Frame Width,Construction'],
    groupingDefinition: ['Class,Tekla Common'],
  };
  const applicationId = 'test-application-id';
  const customerId = 'customerId';
  const licenseApi$ = new BehaviorSubject(customerId);
  beforeEach(() => {
    service = MockService(ModelsService);
    applicationSettingsGroupService = MockService(ApplicationSettingsGroupService);
    licenseApi = MockService(LicenseApi, {
      get licenseAccountId$() {
        return licenseApi$;
      },
    });

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions),
        { provide: ModelsService, useFactory: () => service },
        { provide: ApplicationSettingsGroupService, useFactory: () => applicationSettingsGroupService },
        { provide: LicenseApi, useValue: licenseApi },
        { provide: ENVIRONMENT_APPLICATION_ID, useValue: applicationId },
      ],
    });
    effects = TestBed.inject(ModelsEffects);
  });

  describe('loadModels$', () => {
    it('should dispatch modelsLoaded', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const modelList: Model3D[] = [
        {
          id: 'modelID',
          estimateId: '',
          connectFileId: '',
          name: '3D Model File Name',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          groupingDefinition: [],
          itemTypes: [],
          modelProperties: [],
          customerId: 'CustomerId',
          projectId: 'ProjectId',
          versionId: '1',
        },
      ];
      const serviceSpy = jest.spyOn(serviceStub, 'loadModels').mockReturnValue(of(modelList));
      actions = hot('-a-|', { a: ModelsActions.loadModels({ estimateId: 'estimateId' }) });
      const expected = hot('-a-|', {
        a: ModelsActions.modelsLoaded({ models: modelList }),
      });
      expect(effects.loadModels$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error retrieving models', () => {
      actions = hot('a', { a: ModelsActions.loadModels({ estimateId: 'estimateId' }) });

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'loadModels').mockReturnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.loadModels$.subscribe((result) => expect(result.type).toEqual(ModelsActions.modelsLoadError.type));
    });
  });

  describe('add3DModelAndTakeoffItems$', () => {
    it('should dispatch addModelSuccess with isSuccess=true when response is not null', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const addModelResponse: Model3D = { 
        ...addModel, 
        fileDownloadUrl: 'https://example.com/model-download',
      };
      const serviceSpy = jest.spyOn(serviceStub, 'addModelAndTakeoffItems').mockReturnValue(of(addModelResponse));
      actions = hot('-a-|', { a: ModelsActions.addModel({ model: addModel }) });
      const expected = hot('-a-|', {
        a: ModelsActions.addModelSuccess({ isSuccess: true, model: addModelResponse }),
      });
      expect(effects.add3DModelAndTakeoffItems$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch addModelSuccess with isSuccess=false when response is null', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = jest.spyOn(serviceStub, 'addModelAndTakeoffItems').mockReturnValue(of(null));
      actions = hot('-a-|', { a: ModelsActions.addModel({ model: addModel }) });
      const expected = hot('-a-|', {
        a: ModelsActions.addModelSuccess({ isSuccess: false, model: null }),
      });
      expect(effects.add3DModelAndTakeoffItems$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error adding model', () => {
      actions = hot('a', { a: ModelsActions.addModel({ model: addModel }) });

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'addModelAndTakeoffItems').mockReturnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.add3DModelAndTakeoffItems$.subscribe((result) =>
        expect(result.type).toEqual(ModelsActions.addModelError.type)
      );
    });
  });

  describe('deleteModel$', () => {
    it('should dispatch deleteModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = jest.spyOn(serviceStub, 'deleteModel').mockReturnValue(of(true));

      actions = hot('-a-|', { a: ModelsActions.deleteModel({ model }) });
      const expected = hot('-a-|', {
        a: ModelsActions.deleteModelSuccess({ modelId: model.id }),
      });

      expect(effects.deleteModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error deleting model', () => {
      actions = hot('a', { a: ModelsActions.deleteModel({ model }) });

      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'deleteModel').mockReturnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.deleteModel$.subscribe((result) => expect(result.type).toEqual(ModelsActions.deleteModelError.type));
    });
  });

  describe('loadModelProperties$', () => {
    it('should dispatch modelsPropertiesLoaded', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const response = {
        items: [
          {
            idx: 0,
            name: 'Trimble Connect Identity Data',
            props: [
              {
                name: 'Family Name',
                type: PropertyType.StringValue,
                format: 'date-time',
                nullable: false,
              },
              {
                name: 'Family Type',
                type: PropertyType.StringValue,
                format: 'date-time',
                nullable: false,
              },
            ],
          },
        ],
        offset: 0,
        offsetNext: 0,
        total: 0,
        count: 0,
      };
      const serviceSpy = jest.spyOn(serviceStub, 'loadModelProperties').mockReturnValue(of(response));
      actions = hot('-a-|', {
        a: ModelsActions.loadModelProperties({ modelId: model.connectFileId }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.modelPropertiesLoaded({
          properties: [
            {
              id: 'Family Name,Trimble Connect Identity Data',
              name: 'Family Name',
              setName: 'Trimble Connect Identity Data',
              type: PropertyType.StringValue,
            },
            {
              id: 'Family Type,Trimble Connect Identity Data',
              name: 'Family Type',
              setName: 'Trimble Connect Identity Data',
              type: PropertyType.StringValue,
            },
          ],
        }),
      });
      expect(effects.loadModelProperties$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveTemplate$', () => {
    it('should dispatch saveTemplateSuccess', () => {
      const { template, appSetting: response } = getSampleTemplateAndAppSettingData();
      const saveSpy = jest
        .spyOn(applicationSettingsGroupService, 'saveApplicationSettingsGroup')
        .mockReturnValue(of(response));

      actions = hot('-a-|', { a: ModelsActions.saveTemplate({ template }) });
      const expected = hot('-a-|', {
        a: ModelsActions.saveTemplateSuccess({ template: mapSettingsGroupToTemplate(response) }),
      });

      expect(effects.saveTemplate$).toBeObservable(expected);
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

      actions = hot('-a-|', { a: ModelsActions.saveTemplate({ template }) });
      const expected = hot('-a-|', {
        a: ModelsActions.saveTemplateFailure({ template }),
      });

      expect(effects.saveTemplate$).toBeObservable(expected);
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
      actions = hot('-a-|', { a: ModelsActions.getAllTemplates() });
      const expected = hot('-a-|', {
        a: ModelsActions.getAllTemplatesSuccess({ templates: [template] }),
      });

      expect(effects.getAllTemplates$).toBeObservable(expected);
      expect(getAllSpy).toHaveBeenCalledWith(groupKey);
    });
  });

  describe('updateModel$', () => {
    it('should dispatch updateModelSuccess when updateModel endPoint returns true ', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = jest.spyOn(serviceStub, 'updateModel').mockReturnValue(of(true));
      actions = hot('-a-|', {
        a: ModelsActions.updateModel({
          update3DModelRequest: { id: '1', fieldName: 'name', updatedValue: 'updatedName' },
        }),
      });
      const expected = hot('-a-|', {
        a: ModelsActions.updateModelSuccess({
          update3DModelRequest: { id: '1', fieldName: 'name', updatedValue: 'updatedName' },
        }),
      });
      expect(effects.updateModel$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error updating model', () => {
      actions = hot('a', {
        a: ModelsActions.updateModel({
          update3DModelRequest: { id: '1', fieldName: 'name', updatedValue: 'updatedName' },
        }),
      });
      const serviceStub = TestBed.inject(ModelsService);
      jest.spyOn(serviceStub, 'updateModel').mockReturnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.updateModel$.subscribe((result) => {
        expect(result.type).toEqual(ModelsActions.updateModelError.type);
      });
    });
  });

  describe('deleteTemplate$', () => {
    it('should dispatch deleteTemplateSuccess', () => {
      const { template } = getSampleTemplateAndAppSettingData();
      const deleteSpy = jest
        .spyOn(applicationSettingsGroupService, 'deleteApplicationSettingById')
        .mockReturnValue(of(true));

      actions = hot('-a-|', { a: ModelsActions.deleteTemplate({ template }) });
      const expected = hot('-a-|', {
        a: ModelsActions.deleteTemplateSuccess({ template }),
      });

      expect(effects.deleteTemplate$).toBeObservable(expected);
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

      actions = hot('-a-|', { a: ModelsActions.deleteTemplate({ template }) });
      const expected = hot('-a-|', {
        a: ModelsActions.deleteTemplateFailure({ template }),
      });

      expect(effects.deleteTemplate$).toBeObservable(expected);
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

      actions = hot('-a-|', { a: ModelsActions.deleteTemplate({ template }) });
      const expected = hot('-a-|', {
        a: ModelsActions.deleteTemplateFailure({ template }),
      });

      expect(effects.deleteTemplate$).toBeObservable(expected);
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

      actions = hot('-a-|', { a: ModelsActions.updateTemplate({ template }) });
      const expected = hot('-a-|', {
        a: ModelsActions.updateTemplateSuccess({
          template: mapSettingsGroupToTemplate(response),
        }),
      });

      expect(effects.updateTemplate$).toBeObservable(expected);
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

      actions = hot('-a-|', { a: ModelsActions.updateTemplate({ template }) });
      const expected = hot('-a-|', {
        a: ModelsActions.updateTemplateFailure({ template }),
      });

      expect(effects.updateTemplate$).toBeObservable(expected);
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
