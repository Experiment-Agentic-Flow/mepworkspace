import { Observable, of, throwError } from 'rxjs';
import { ModelsEffects } from './models.effects';
import { ModelsService } from '../services/models.service';
import { EffectsModule } from '@ngrx/effects';
import { TestBed } from '@angular/core/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ModelsActions from './models.actions';
import { MockService } from 'ng-mocks';
import { hot } from 'jasmine-marbles';
import { AddModelDetails, Model3D } from '@hcworkspace/livecount/models/model';
import { MappingQuantities } from 'libs/livecount/models/feature/src/lib/assets/default-data/mapping-quantities';
import { ApplicationSettingsGroupService } from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { MODELS_FEATURE_KEY } from './models.reducer';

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
    groupProperties: [],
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
    groupProperties: ['Class,Tekla Common'],
    quantityMappings: [{ quantityName: MappingQuantities.width, mappingFields: ['Frame Width,Construction'] }],
    isMetricJob: true,
  };
  const applicationId = 'test-application-id';
  beforeEach(() => {
    service = MockService(ModelsService);
    applicationSettingsGroupService = MockService(ApplicationSettingsGroupService);
    licenseApi = MockService(LicenseApi, {
      get licenseAccountId$() {
        return of(null);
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
          groupProperties: [],
          itemTypes: [],
          modelProperties: [],
          customerId: 'CustomerId',
          projectId: 'ProjectId',
          versionId: '1',
        },
      ];
      const serviceSpy = spyOn(serviceStub, 'loadModels').and.returnValue(of(modelList));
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
      spyOn(serviceStub, 'loadModels').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.loadModels$.subscribe((result) => expect(result.type).toEqual(ModelsActions.modelsLoadError.type));
    });
  });

  describe('add3DModelAndTakeoffItems$', () => {
    it('should dispatch addModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'addModelAndTakeoffItems').and.returnValue(of(true));
      actions = hot('-a-|', { a: ModelsActions.addModel({ model: addModel }) });
      const expected = hot('-a-|', {
        a: ModelsActions.addModelSuccess({ isSuccess: true, model: addModel }),
      });
      expect(effects.add3DModelAndTakeoffItems$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error adding model', () => {
      actions = hot('a', { a: ModelsActions.addModel({ model: addModel }) });

      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'addModelAndTakeoffItems').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.add3DModelAndTakeoffItems$.subscribe((result) =>
        expect(result.type).toEqual(ModelsActions.addModelError.type)
      );
    });
  });

  describe('deleteModel$', () => {
    it('should dispatch deleteModelSuccess', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'deleteModel').and.returnValue(of(true));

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
      spyOn(serviceStub, 'deleteModel').and.returnValue(throwError('test-error'));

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
                type: 'string',
                format: 'date-time',
                nullable: false,
              },
              {
                name: 'Family Type',
                type: 'string',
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
      const serviceSpy = spyOn(serviceStub, 'loadModelProperties').and.returnValue(of(response));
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
              type: 'string',
            },
            {
              id: 'Family Type,Trimble Connect Identity Data',
              name: 'Family Type',
              setName: 'Trimble Connect Identity Data',
              type: 'string',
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
      const groupKey = 'customerId.test-application-id.MODELS_FEATURE_KEY';
      const template = {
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
            quantityName: MappingQuantities.netVolume,
            mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
          },
          {
            quantityName: MappingQuantities.bottomSurfaceArea,
            mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
          },
        ],
        groupProperties: ['Assembly Code,Identity Data'],
      };
      const response = {
        id: 'responseId',
        settingName: 'responseName',
        value: {
          itemTypes: ['wall'],
          modelProperties: [
            'Assembly Code,Identity Data',
            'NetSurfaceArea,Trimble Connect Quantity Data',
            'NetVolume,Trimble Connect Quantity Data',
          ],
          quantityMappings: [
            {
              quantityName: MappingQuantities.netVolume,
              mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
            },
            {
              quantityName: MappingQuantities.bottomSurfaceArea,
              mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
            },
          ],
          groupProperties: ['Assembly Code,Identity Data'],
        },
      };

      spyOn<any>(effects, 'generateGroupKey').and.returnValue(of(groupKey));
      const saveSpy = spyOn(applicationSettingsGroupService, 'saveApplicationSettingsGroup').and.returnValue(of(response));
      actions = hot('-a-|', { a: ModelsActions.saveTemplate({ template }) });
      const expected = hot('-a-|', {
        a: ModelsActions.saveTemplateSuccess({ template: effects.mapSettingsGroupToTemplate(response) }),
      });

      expect(effects.saveTemplate$).toBeObservable(expected);
      expect(saveSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('getAllTemplates$', () => {
    it('should dispatch getAllTemplatesSuccess', () => {
      const groupKey = 'customerId.test-application-id.MODELS_FEATURE_KEY';
      const response = [{ id: 'responseId', settingName: 'responseName', value: {
        itemTypes: ['wall'],
        modelProperties: [
          'Assembly Code,Identity Data',
          'NetSurfaceArea,Trimble Connect Quantity Data',
          'NetVolume,Trimble Connect Quantity Data',
        ],
        quantityMappings: [
          {
            quantityName: MappingQuantities.netVolume,
            mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
          },
          {
            quantityName: MappingQuantities.bottomSurfaceArea,
            mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
          },
        ],
        groupProperties: ['Assembly Code,Identity Data'],
      } }];

      spyOn<any>(effects, 'generateGroupKey').and.returnValue(of(groupKey));
      const getAllSpy = spyOn(applicationSettingsGroupService, 'getAllApplicationSettingsGroups').and.returnValue(of(response));
      actions = hot('-a-|', { a: ModelsActions.getAllTemplates() });
      const expected = hot('-a-|', {
        a: ModelsActions.getAllTemplatesSuccess({ templates: response.map(effects.mapSettingsGroupToTemplate) }),
      });

      expect(effects.getAllTemplates$).toBeObservable(expected);
      expect(getAllSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('generateGroupKey', () => {
    it('should return a valid group key when accountId is valid', () => {
      const accountId = 'customerId';
      const expectedGroupKey = `${accountId}.${applicationId}.${MODELS_FEATURE_KEY}`;

      spyOnProperty(licenseApi, 'licenseAccountId$').and.returnValue(of(accountId));

      effects.generateGroupKey().subscribe((groupKey) => {
        expect(groupKey).toEqual(expectedGroupKey);
      });
    });

    it('should return null when accountId is null', () => {
      const accountId = null;

      spyOnProperty(licenseApi, 'licenseAccountId$').and.returnValue(of(accountId));

      effects.generateGroupKey().subscribe((groupKey) => {
        expect(groupKey).toBeNull();
      });
    });
  });

  describe('updateModel$', () => {
    it('should dispatch updateModelSuccess when updateModel endPoint returns true ', () => {
      const serviceStub = TestBed.inject(ModelsService);
      const serviceSpy = spyOn(serviceStub, 'updateModel').and.returnValue(of(true));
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
      spyOn(serviceStub, 'updateModel').and.returnValue(throwError('test-error'));

      const subject: ModelsEffects = TestBed.inject(ModelsEffects);

      subject.updateModel$.subscribe((result) => {
        expect(result.type).toEqual(ModelsActions.updateModelError.type);
      });
    });
  });
});
