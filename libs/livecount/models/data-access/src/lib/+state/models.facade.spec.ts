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
  AddModelVersionDetails,
  Model3D,
  PropertyType,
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
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          customerId: 'CustomerId',
          activeVersion: {
            connectFileId: '',
            connectVersionId: '1',
            name: '3D Model File Name',
            thumbnailPath: '',
            uploadedAt: '',
            versionNumber: 1,
            isModelConverted: false,
          },
          versions: [],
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

      subject.loadModels('estimateId', true, true);

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true, checkNewVersionAvailability: true }));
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
        connectFileId: '1',
        versionId: '1',
        selectedItemTypes: ['other', 'beam', 'column'],
        groupingDefinition: ['Class,Tekla Common'],
        activeProperties: [],
      };
      subject.addModel(model);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.addModel({ model }));
    });
  });

  describe('addModelVersion', () => {
    it('should dispatch an addModelVersion action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      const details: AddModelVersionDetails = {
        modelId: 'existing-model-id',
        connectFileId: 'new-connect-file-id',
        versionId: 'new-version-id',
        name: 'updated_model.rvt',
        thumbnailPath: 'data:image/png;base64,abc123',
      };

      subject.addModelVersion(details);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.addModelVersion({ details }));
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

  describe('cancelAddModel', () => {
    it('should dispatch a disconnectHubConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      subject.cancelAddModel();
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
        connectFileId: '1',
        versionId: '1',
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
        status: '',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        customerId: 'CustomerId',
        activeVersion: {
          connectFileId: '',
          connectVersionId: '1',
          name: '3D Model File Name',
          thumbnailPath: '',
          uploadedAt: '',
          versionNumber: 1,
          isModelConverted: false,
        },
        versions: [],
      };
      subject.selectedModel(model.activeVersion.connectFileId);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.selectedModel({ connectFileId: model.activeVersion.connectFileId }));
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

   describe('updateVersionField', () => {
    it('should dispatch a updateModelVersionField action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);

      const request = {
        modelId: '1',
        fieldName: 'name',
        updatedValue: 'Updated Model Name',
        versionNumber: 1,
      };

      subject.updateModelVersionField(request);

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.updateModelVersionField({ request }));
    });
  });

  describe('handleModelConversionSuccess', () => {
    it('should dispatch a handleModelConversionSuccess action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      const jobModelId = 'jobModelId';

      subject.handleModelConversionSuccess(jobModelId);
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsAction.handleModelConversionSuccess({ jobModelId }));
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

});
