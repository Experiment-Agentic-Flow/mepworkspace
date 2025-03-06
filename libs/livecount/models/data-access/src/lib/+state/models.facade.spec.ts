import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ModelsFacade } from './models.facade';
import * as ModelsSelector from './models.selectors';
import * as ModelsAction from './models.actions';
import { AddModelDetails, Model3D, Template, Update3DModelRequest } from '@hcworkspace/livecount/models/model';

describe('ModelsFacade', () => {
  let actions$ = new Subject<any>();

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [ModelsFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });
  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('allModels$', () => {
    it('should fetch the models list from state', () => {
      const expectedModelDetails: Model3D[] = [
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
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsSelector.ModelsQuery.getAllModels, expectedModelDetails);
      const subject = TestBed.inject(ModelsFacade);
      let actualModelDetails;
      subject.models$.subscribe((models) => (actualModelDetails = models));

      expect(actualModelDetails).toEqual(expectedModelDetails);
    });
  });
  describe('modelsLoaded$', () => {
    it('should fetch the models load status from state', () => {
      const expectedModelstatus = true;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsSelector.ModelsQuery.getModelsLoaded, expectedModelstatus);
      const subject = TestBed.inject(ModelsFacade);
      let actualModelstatus;
      subject.modelsLoaded$.subscribe((status) => (actualModelstatus = status));

      expect(actualModelstatus).toEqual(expectedModelstatus);
    });
  });

  describe('model3DTakeoffItemsAdded$', () => {
    it('should fetch the model3DTakeoffItemsAdded from state', () => {
      const expectedModelstatus = true;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsSelector.ModelsQuery.getModel3DTakeoffItemsAdded, expectedModelstatus);
      const subject = TestBed.inject(ModelsFacade);
      let actualModelstatus;
      subject.model3DTakeoffItemsAdded$.subscribe((status) => (actualModelstatus = status));

      expect(actualModelstatus).toEqual(expectedModelstatus);
    });
  });

  describe('model3DTakeoffItemsAdding$', () => {
    it('should fetch the model3DTakeoffItemsAdding from state', () => {
      const expectedModelstatus = true;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsSelector.ModelsQuery.getModel3DTakeoffItemsAdding, expectedModelstatus);
      const subject = TestBed.inject(ModelsFacade);
      let actualModelstatus;
      subject.model3DTakeoffItemsAdding$.subscribe((status) => (actualModelstatus = status));

      expect(actualModelstatus).toEqual(expectedModelstatus);
    });
  });

  describe('loadModels', () => {
    it('should dispatch a loadModels action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);

      subject.loadModels('estimateId');

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.loadModels({ estimateId: 'estimateId' }));
    });
  });

  describe('addModel', () => {
    it('should dispatch a addModel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      let model: AddModelDetails = {
        id: '1',
        name: 'Name',
        status: '1',
        createdDate: '',
        estimateId: '1',
        thumbnailPath: '',
        customerId: '1',
        projectId: '1',
        connectFileId: '1',
        itemTypes: ['other', 'beam', 'column'],
        modelProperties: ['Class,Tekla Common', 'Frame Width,Construction'],
        groupProperties: ['Class,Tekla Common'],
        quantityMappings: [{ quantityName: 'Width' as any, mappingFields: ['Frame Width,Construction'] }],
        isMetricJob: true,
      };
      subject.addModel(model);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.addModel({ model }));
    });
  });

  describe('updateModel', () => {
    it('should dispatch a updateModel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);

      let update3DModelRequest: Update3DModelRequest = {
        id: '1',
        fieldName: 'name',
        updatedValue: ' updated Name',
      };
      subject.updateModel(update3DModelRequest);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.updateModel({ update3DModelRequest }));
    });
  });
  describe('selectedModel', () => {
    it('should dispatch a selectedModel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      let model: Model3D = {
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
      };
      subject.selectedModel(model.connectFileId);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.selectedModel({ connectFileId: model.connectFileId }));
    });
  });

  describe('deleteModel', () => {
    it('should dispatch a deleteModel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      let model: Model3D = {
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
      };
      subject.deleteModel(model);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.deleteModel({ model }));
    });
  });

  describe('model3DProperties$', () => {
    it('should fetch the model3DProperties from state', () => {
      const expectedModelProperties = [
        { id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' },
        { id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity', type: 'number' },
      ];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsSelector.ModelsQuery.getModel3DProperties, expectedModelProperties);
      const subject = TestBed.inject(ModelsFacade);
      let actualModelProperties;
      subject.model3DProperties$.subscribe((properties) => (actualModelProperties = properties));

      expect(actualModelProperties).toEqual(expectedModelProperties);
    });
  });
  describe('loadModelProperties', () => {
    it('should dispatch a loadModelProperties action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      let model: Model3D = {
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
      };
      subject.loadModelProperties(model.id);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.loadModelProperties({ modelId: model.id }));
    });
  });

  describe('resetModel3DTakeoffItemsAdded', () => {
    it('should dispatch a resetModel3DTakeoffItemsAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      subject.resetModel3DTakeoffItemsAdded();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.resetModel3DTakeoffItemsAdded());
    });
  });

  describe('saveTemplate', () => {
    it('should dispatch a saveTemplate action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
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
      subject.saveTemplate(template);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.saveTemplate({ template }));
    });
  });

  describe('deleteTemplate', () => {
    it('should dispatch a deleteTemplate action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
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
      subject.deleteTemplate(template);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.deleteTemplate({ template }));
    });
  });

  describe('updateTemplate', () => {
    it('should dispatch a updateTemplate action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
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
      subject.updateTemplate(template);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.updateTemplate({ template }));
    });
  });

  describe('getAllTemplates', () => {
    it('should dispatch a getAllTemplates action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);

      subject.getAllTemplates();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.getAllTemplates());
    });
  });

  describe('templateSaveResponse$', () => {
    it('should emit true for success in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'success' } as Template;

      subject.templateSaveResponse$.pipe(
      ).subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: true });
        done();
      });

      actions$.next(ModelsAction.saveTemplateSuccess( { template } ));
    });

    it('should emit false for failure in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'success' } as Template;

      subject.templateSaveResponse$.pipe(
      ).subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: false });
        done();
      });

      actions$.next(ModelsAction.saveTemplateFailure( { template } ));
    });
  });

  describe('templateDeleteResponse$', () => {
    it('should emit true for success in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'success' } as Template;

      subject.templateDeleteResponse$.pipe(
      ).subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: true });
        done();
      });

      actions$.next(ModelsAction.deleteTemplateSuccess( { template } ));
    });

    it('should emit false for failure in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'failure' } as Template;

      subject.templateDeleteResponse$.pipe(
      ).subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: false });
        done();
      });

      actions$.next(ModelsAction.deleteTemplateFailure( { template } ));
    });
  });

  describe('templateSaveChangesResponse$', () => {
    it('should emit true for success in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'success' } as Template;

      subject.templateSaveChangesResponse$.pipe(
      ).subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: true });
        done();
      });

      actions$.next(ModelsAction.updateTemplateSuccess( { template } ));
    });

    it('should emit false for failure in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'failure' } as Template;

      subject.templateSaveChangesResponse$.pipe(
      ).subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: false });
        done();
      });

      actions$.next(ModelsAction.updateTemplateFailure( { template } ));
    });
  });
});
