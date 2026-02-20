import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ModelsFacade } from './models.facade';
import * as ModelsSelector from './models.selectors';
import * as ModelsAction from './models.actions';
import * as ModelsOrchestratorActions from './models-orchestrator/models-orchestrator.actions';
import {
  AddModelDetails,
  Model3D,
  PropertyType,
  Template,
  Update3DModelRequest,
} from '@hcworkspace/livecount/models/model';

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
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          customerId: 'CustomerId',
          projectId: 'ProjectId',
          versionId: '1',
          isModelConverted: false,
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

  describe('isModelsOperationInProgress', () => {
    [true, false].forEach((inProgress) => {
      it('should fetch the isModelsOperationInProgress from state', () => {
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(ModelsSelector.ModelsQuery.getIsModelsOperationInProgress, inProgress);
        const subject = TestBed.inject(ModelsFacade);
        expect(subject.isModelsOperationInProgress()).toEqual(inProgress);
      });
    });
  });

  describe('loadModels', () => {
    it('should dispatch a loadModels action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);

      subject.loadModels('estimateId', true);

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true }));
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
        selectedItemTypes: ['other', 'beam', 'column'],
        groupingDefinition: ['Class,Tekla Common'],
        activeProperties: [],
      };
      subject.addModel(model);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.addModel({ model }));
    });
  });

  describe('addModelsButtonClicked', () => {
    it('should dispatch a createHubConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      subject.addModelsButtonClicked();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsOrchestratorActions.createHubConnection());
    });
  });

  describe('CancelAddModel', () => {
    it('should dispatch a disconnectHubConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      subject.CancelAddModel();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsOrchestratorActions.disconnectHubConnection());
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
        selectedItemTypes: ['other', 'beam', 'column'],
        groupingDefinition: ['Class,Tekla Common'],
        activeProperties: [],
      };
      subject.addModel(model);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.addModel({ model }));
    });
  });

  // The updateModel test is removed because the method no longer exists
  // It has been replaced by the updateModels test below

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
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
        isModelConverted: false,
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
      const modelIds = ['modelID1', 'modelID2', 'modelID3'];
      subject.deleteModels(modelIds);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.deleteModels({ modelIds }));
    });
  });

  describe('model3DProperties$', () => {
    it('should fetch the model3DProperties from state', () => {
      const expectedModelProperties = [
        { id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: PropertyType.StringValue },
        { id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity', type: PropertyType.IntValue },
      ];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsSelector.ModelsQuery.getModel3DProperties, expectedModelProperties);
      const subject = TestBed.inject(ModelsFacade);
      let actualModelProperties;
      subject.model3DProperties$.subscribe((properties) => (actualModelProperties = properties));

      expect(actualModelProperties).toEqual(expectedModelProperties);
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
      const template = {
        id: 'templateId',
      } as Template;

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

      subject.templateSaveResponse$.subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: true });
        done();
      });

      actions$.next(ModelsAction.saveTemplateSuccess({ template }));
    });

    it('should emit false for failure in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'success' } as Template;

      subject.templateSaveResponse$.subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: false });
        done();
      });

      actions$.next(ModelsAction.saveTemplateFailure({ template }));
    });
  });

  describe('templateDeleteResponse$', () => {
    it('should emit true for success in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'success' } as Template;

      subject.templateDeleteResponse$.pipe().subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: true });
        done();
      });

      actions$.next(ModelsAction.deleteTemplateSuccess({ template }));
    });

    it('should emit false for failure in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'failure' } as Template;

      subject.templateDeleteResponse$.pipe().subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: false });
        done();
      });

      actions$.next(ModelsAction.deleteTemplateFailure({ template }));
    });
  });

  describe('templateSaveChangesResponse$', () => {
    it('should emit true for success in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'success' } as Template;

      subject.templateUpdateResponse$.pipe().subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: true });
        done();
      });

      actions$.next(ModelsAction.updateTemplateSuccess({ template }));
    });

    it('should emit false for failure in addition to the template', (done) => {
      const subject = TestBed.inject(ModelsFacade);
      const template = { id: 'failure' } as Template;

      subject.templateUpdateResponse$.pipe().subscribe((value) => {
        expect(value).toEqual({ template, isSuccess: false });
        done();
      });

      actions$.next(ModelsAction.updateTemplateFailure({ template }));
    });
  });

  describe('deleteModelsSuccess$', () => {
    it('should emit action when deleteModels got success', (done) => {
      const subject = TestBed.inject(ModelsFacade);

      subject.deleteModelsSuccess$.pipe().subscribe((value) => {
        expect(value).toEqual(ModelsAction.deleteModelsSuccess({ modelIds: ['id1', 'id2'] }));
        done();
      });

      actions$.next(ModelsAction.deleteModelsSuccess({ modelIds: ['id1', 'id2'] }));
    });
  });

  describe('deleteModelsFailure$', () => {
    it('should emit action when deleteModels got failed', (done) => {
      const subject = TestBed.inject(ModelsFacade);

      subject.deleteModelsFailure$.pipe().subscribe((value) => {
        expect(value).toEqual(ModelsAction.deleteModelsFailure({ error: 'Delete failed' }));
        done();
      });

      actions$.next(ModelsAction.deleteModelsFailure({ error: 'Delete failed' }));
    });
  });

  describe('updateModels', () => {
    it('should dispatch a updateModels action with a single update request', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);

      let update3DModelRequest: Update3DModelRequest = {
        id: '1',
        fieldName: 'name',
        updatedValue: 'updated Name',
      };

      // Call updateModels with an array containing the single request
      subject.updateModels([update3DModelRequest]);

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(
        ModelsAction.updateModels({
          update3DModelsRequest: [update3DModelRequest],
        })
      );
    });
  });

  describe('updateJobModelFileDownloadUrl', () => {
    it('should dispatch a updateJobModelFileDownloadUrl action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      const jobModelId = 'jobModelId';
      const downloadUrl = 'https://download.url.com/file';

      subject.updateJobModelFileDownloadUrl(jobModelId, downloadUrl);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.updateJobModelFileDownloadUrl({ jobModelId, downloadUrl }));
    });
  });

  describe('handleModelConversionFailure', () => {
    it('should dispatch a handleModelConversionFailure action with the jobModelId', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      const jobModelId = 'failedModelId';

      subject.handleModelConversionFailure(jobModelId);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.handleModelConversionFailure({ jobModelId }));
    });
  });

  describe('createDeleteModelsSignalRConnection', () => {
    it('should dispatch a createDeleteModelsSignalRConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);

      subject.createDeleteModelsSignalRConnection();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.createDeleteModelsSignalRConnection());
    });
  });

  describe('disconnectDeleteModelsSignalR', () => {
    it('should dispatch a disconnectDeleteModelsSignalR action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);

      subject.disconnectDeleteModelsSignalR();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.disconnectDeleteModelsSignalR());
    });
  });

  describe('updateModelConversionInProgress', () => {
    it('should dispatch an updateModelConversionInProgress action with the percentage', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      const percentage = 80;

      subject.updateModelConversionInProgress(percentage);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.updateModelConversionInProgress({ percentage }));
    });
  });
});
