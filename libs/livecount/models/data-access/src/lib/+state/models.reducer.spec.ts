import { ActiveModelVersion, AddModelVersionDetails, Model3D, PropertyInfo, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import * as ModelsActions from './models.actions';
import { ModelsState, initialState, modelsReducer } from './models.reducer';

/** Creates a type-safe Model3D test fixture with sensible defaults. */
function createTestModel(overrides: Partial<Omit<Model3D, 'activeVersion'>> & { id: string; activeVersion?: Partial<ActiveModelVersion> }): Model3D {
  return {
    estimateId: '',
    status: '',
    groupingDefinition: [],
    selectedItemTypes: [],
    activeProperties: [],
    versions: [],
    ...overrides,
    activeVersion: {
      connectFileId: '',
      connectVersionId: '',
      name: '',
      versionNumber: 1,
      isModelConverted: false,
      uploadedAt: '',
      ...overrides.activeVersion,
    },
  };
}

describe('Models Reducer', () => {
  const models: Model3D[] = [
    createTestModel({ id: '123', estimateId: 'estimateId', activeVersion: { name: 'model' } }),
  ];

  describe('valid models Actions', () => {
    it('should set modelsLoaded as true', () => {
      const state = { modelsLoaded: true, modelsLoadError: 'error', modelsList: models };
      const action = ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsLoaded).toBe(false);
      expect(result.modelsLoadError).toBeUndefined();
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should set selectedConnectFileId as undefined if current estimate is different from previous estimate', () => {
      const state = { modelsLoaded: true, modelsLoadError: 'error', modelsList: [] };
      const action = ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: false });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.selectedConnectFileId).toBeUndefined();
      expect(result.modelsLoaded).toBe(false);
      expect(result.modelsLoadError).toBeUndefined();
    });

    it('should return list of models', () => {
      const models: Model3D[] = [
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
      const action = ModelsActions.modelsLoaded({ models: models });
      const result: ModelsState = modelsReducer(initialState, action);

      expect(result.modelsLoaded).toBe(true);
      expect(result.modelsList.length).toBe(1);
    });
    it('should set modelsLoad error state', () => {
      const state = { modelsLoaded: false, modelsLoadError: undefined };
      const action = ModelsActions.modelsLoadError({ error: 'load error' });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsLoaded).toBe(false);
      expect(result.modelsList.length).toBe(0);
      expect(result.modelsLoadError).toEqual('load error');
    });
    it('should set selectedConnectFileId', () => {
      const state = { selectedConnectFileId: undefined };
      const action = ModelsActions.selectedModel({ connectFileId: 'connectFileId' });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.selectedConnectFileId).toBe('connectFileId');
    });
    it('should set modelsList', () => {
      const state = { model3DTakeoffItemsAdded: true, isModelsOperationInProgress: false, modelsList: [] };
      const action = ModelsActions.addModel({
        model: {
          id: 'modelID',
          estimateId: '',
          connectFileId: '',
          versionId: '1',
          name: '3D Model File Name',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          customerId: 'CustomerId',
        },
      });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(undefined);
      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.modelsList.length).toBe(0);
      expect(result.modelConversionInProgress).toBe(0);
    });

    it('should set model3DTakeoffItemsAdded as true', () => {
      const state = { modelsList: [], model3DTakeoffItemsAdded: false, isModelsOperationInProgress: true };
      const action = ModelsActions.addModelSuccess({ isSuccess: true, model: models[0] });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(undefined);
      expect(result.isModelsOperationInProgress).toBe(true);
      expect(result.modelsList.length).toBe(1);
    });
    it('should set model3DTakeoffItemsAdded as false', () => {
      const state = { modelsList: [], model3DTakeoffItemsAdded: true, isModelsOperationInProgress: true };
      const action = ModelsActions.addModelSuccess({ isSuccess: false, model: models[0] });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(undefined);
      expect(result.isModelsOperationInProgress).toBe(true);
      expect(result.modelsList.length).toBe(1);
    });
    it('should set modelConversionInProgress to 100 when model is converted', () => {
      const modelWithConversion: Model3D = {
        id: 'convertedModelId',
        estimateId: 'estimateId',
        status: 'complete',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        customerId: 'customerId',
        activeVersion: {
          connectFileId: 'connectFileId',
          connectVersionId: '1',
          name: 'Converted 3D Model',
          thumbnailPath: 'model.png',
          uploadedAt: '21/06/23',
          versionNumber: 1,
          isModelConverted: true,
        },
        versions: [],
      };
      const state = { modelsList: [], modelConversionInProgress: 50 };
      const action = ModelsActions.addModelSuccess({ isSuccess: true, model: modelWithConversion });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.modelConversionInProgress).toBe(100);
      expect(result.model3DTakeoffItemsAdded).toBe(true);
    });
    it('should retain modelConversionInProgress when model is not converted', () => {
      const modelWithoutConversion: Model3D = {
        id: 'unconvertedModelId',
        estimateId: 'estimateId',
        status: 'pending',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        customerId: 'customerId',
        activeVersion: {
          connectFileId: 'connectFileId',
          connectVersionId: '1',
          name: 'Unconverted 3D Model',
          thumbnailPath: 'model.png',
          uploadedAt: '21/06/23',
          versionNumber: 1,
          isModelConverted: false,
        },
        versions: [],
      };
      const state = { modelsList: [], modelConversionInProgress: 50 };
      const action = ModelsActions.addModelSuccess({ isSuccess: true, model: modelWithoutConversion });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.modelConversionInProgress).toBe(50);
      expect(result.model3DTakeoffItemsAdded).toBe(undefined);
    });
    it('should add model to empty modelsList if modelsList is undefined', () => {
      const model: Model3D = {
        id: 'id1',
        estimateId: 'estimateId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        customerId: 'customerId',
        activeVersion: {
          connectFileId: 'connectFileId',
          connectVersionId: '1',
          name: '3DModel1',
          thumbnailPath: 'mode1.png',
          uploadedAt: '21/06/23',
          versionNumber: 1,
          isModelConverted: false,
        },
        versions: [],
      };

      const stateWithUndefinedList: ModelsState = {
        ...initialState,
        modelsList: undefined,
      };

      const action = ModelsActions.addModelSuccess({ model, isSuccess: true });
      const result = modelsReducer(stateWithUndefinedList, action);

      expect(result.modelsList).toEqual([model]);
      expect(result.model3DTakeoffItemsAdded).toBe(undefined);
      expect(result.isModelsOperationInProgress).toBe(false);
    });

    it('should set isModelsOperationInProgress as false on takeoffItem add error', () => {
      const state = {
        model3DTakeoffItemsAdded: true,
        isModelsOperationInProgress: true,
        modelConversionInProgress: 50,
      };
      const action = ModelsActions.addModelError({ error: 'error' });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should not update model', () => {
      const state = { modelsList: models };
      const update3DModelRequests: Update3DModelRequest[] = [
        {
          id: '1',
          fieldName: 'name',
          updatedValue: 'updated Name',
        },
      ];
      const action = ModelsActions.updateModelsSuccess({ update3DModelsRequest: update3DModelRequests });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsList.length).toBe(1);
      expect(result.modelsList[0]).toBe(models[0]);
    });

    it('should not update model when id does not match', () => {
      const state = { modelsList: models };
      const update3DModelRequests: Update3DModelRequest[] = [
        {
          id: '1', // non-matching ID
          fieldName: 'name',
          updatedValue: 'updated Name',
        },
      ];
      const action = ModelsActions.updateModelsSuccess({ update3DModelsRequest: update3DModelRequests });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsList.length).toBe(1);
      expect(result.modelsList[0]).toBe(models[0]);
    });

    it('should update model name with single update request', () => {
      const state = { modelsList: models };
      const update3DModelRequests: Update3DModelRequest[] = [
        {
          id: '123',
          fieldName: 'name',
          updatedValue: 'updated Name',
        },
      ];
      const action = ModelsActions.updateModelsSuccess({ update3DModelsRequest: update3DModelRequests });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect((result.modelsList[0] as any).name).toBe('updated Name');
    });

    it('should update multiple fields on a model with multiple update requests', () => {
      const state: Pick<ModelsState, 'modelsList'> = {
        modelsList: [
          createTestModel({
            id: '123',
            status: 'draft',
            activeVersion: { name: 'original name', thumbnailPath: 'old-path.png' },
          }),
        ],
      };

      const update3DModelRequests: Update3DModelRequest[] = [
        {
          id: '123',
          fieldName: 'name',
          updatedValue: 'updated Name',
        },
        {
          id: '123',
          fieldName: 'status',
          updatedValue: 'published',
        },
      ];

      const action = ModelsActions.updateModelsSuccess({ update3DModelsRequest: update3DModelRequests });
      const result: ModelsState = modelsReducer(<any>state, action);

      // NOTE: Current reducer spreads fieldName at the model's top level.
      // Once the activeVersion update endpoint ticket is implemented,
      // these assertions should use result.modelsList[0].activeVersion.name instead.
      expect((result.modelsList[0] as any).name).toBe('updated Name');
      expect(result.modelsList[0].status).toBe('published');
      expect(result.modelsList[0].activeVersion.thumbnailPath).toBe('old-path.png');
    });

    it('should update multiple models when update requests contain different model IDs', () => {
      const state: Pick<ModelsState, 'modelsList'> = {
        modelsList: [
          createTestModel({ id: '123', status: 'draft', activeVersion: { name: 'model 1' } }),
          createTestModel({ id: '456', status: 'draft', activeVersion: { name: 'model 2' } }),
        ],
      };

      const update3DModelRequests: Update3DModelRequest[] = [
        {
          id: '123',
          fieldName: 'name',
          updatedValue: 'updated model 1',
        },
        {
          id: '456',
          fieldName: 'status',
          updatedValue: 'published',
        },
      ];

      const action = ModelsActions.updateModelsSuccess({ update3DModelsRequest: update3DModelRequests });
      const result: ModelsState = modelsReducer(<any>state, action);

      // NOTE: see comment above — fieldName spreads at model top level for now.
      expect((result.modelsList[0] as any).name).toBe('updated model 1');
      expect(result.modelsList[0].status).toBe('draft');
      expect(result.modelsList[1].activeVersion.name).toBe('model 2');
      expect(result.modelsList[1].status).toBe('published');
    });
    it('should clear Model3DTakeoffItemsAdded', () => {
      const state = { model3DTakeoffItemsAdded: true };
      const action = ModelsActions.resetModel3DTakeoffItemsAdded();
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(undefined);
    });
  });

  describe('updateJobModelFileDownloadUrl', () => {
    it('should update the fileDownloadUrl of the specified model', () => {
      const state = {
        modelsList: [
          { id: '123', activeVersion: { name: 'model 1', fileDownloadUrl: 'old-url' } },
          { id: '456', activeVersion: { name: 'model 2', fileDownloadUrl: 'old-url-2' } },
        ],
      };
      const action = ModelsActions.updateJobModelFileDownloadUrl({ jobModelId: '123', downloadUrl: 'new-url' });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.modelsList[0].activeVersion.fileDownloadUrl).toBe('new-url');
      expect(result.modelsList[1].activeVersion.fileDownloadUrl).toBe('old-url-2');
      expect(result.model3DTakeoffItemsAdded).toBe(true);
      expect(result.isModelsOperationInProgress).toBe(false);
    });
    it('should not update any model if jobModelId does not match', () => {
      const state = {
        modelsList: [
          { id: '123', activeVersion: { name: 'model 1', fileDownloadUrl: 'old-url' } },
          { id: '456', activeVersion: { name: 'model 2', fileDownloadUrl: 'old-url-2' } },
        ],
        modelConversionInProgress: 75,
      };
      const action = ModelsActions.updateJobModelFileDownloadUrl({ jobModelId: '789', downloadUrl: 'new-url' });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.modelsList[0].activeVersion.fileDownloadUrl).toBe('old-url');
      expect(result.modelsList[1].activeVersion.fileDownloadUrl).toBe('old-url-2');
      expect(result.model3DTakeoffItemsAdded).toBe(true);
      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should clear versioningModelId when download URL is updated for the versioning model', () => {
      const state = {
        ...initialState,
        modelsList: [
          { id: '123', activeVersion: { name: 'model 1', fileDownloadUrl: 'old-url' } },
        ],
        versioningModelId: '123',
      };
      const action = ModelsActions.updateJobModelFileDownloadUrl({ jobModelId: '123', downloadUrl: 'new-url' });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.versioningModelId).toBeUndefined();
      expect(result.modelsList[0].activeVersion.fileDownloadUrl).toBe('new-url');
      expect(result.modelsList[0].activeVersion.isModelConverted).toBe(true);
    });

    it('should preserve versioningModelId when download URL is for a different model', () => {
      const state = {
        ...initialState,
        modelsList: [
          { id: '123', activeVersion: { name: 'model 1', fileDownloadUrl: 'old-url' } },
        ],
        versioningModelId: '456',
      };
      const action = ModelsActions.updateJobModelFileDownloadUrl({ jobModelId: '123', downloadUrl: 'new-url' });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.versioningModelId).toBe('456');
    });
  });

  describe('addModelVersion', () => {
    const versionDetails: AddModelVersionDetails = {
      modelId: 'existing-model-id',
      connectFileId: 'new-connect-file-id',
      versionId: 'new-version-id',
      name: 'updated_model.rvt',
      thumbnailPath: 'data:image/png;base64,abc123',
    };

    it('should set versioningModelId and reset takeoff items status', () => {
      const state = {
        ...initialState,
        model3DTakeoffItemsAdded: true,
        modelConversionInProgress: 50,
      };
      const action = ModelsActions.addModelVersion({ details: versionDetails });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.versioningModelId).toBe('existing-model-id');
      expect(result.model3DTakeoffItemsAdded).toBeUndefined();
      expect(result.modelConversionInProgress).toBe(0);
    });

    it('should replace existing model on addModelVersionSuccess', () => {
      const existingModel: Model3D = {
        id: 'existing-model-id',
        estimateId: 'est1',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectFileId: 'old-cf',
          connectVersionId: 'old-cv',
          name: 'old_model.rvt',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '2025-01-01',
        },
        versions: [],
      };
      const updatedModel: Model3D = {
        ...existingModel,
        activeVersion: {
          connectFileId: 'new-cf',
          connectVersionId: 'new-cv',
          name: 'updated_model.rvt',
          versionNumber: 2,
          isModelConverted: false,
          uploadedAt: '2025-06-01',
        },
        versions: [
          {
            connectFileId: 'old-cf',
            connectVersionId: 'old-cv',
            name: 'old_model.rvt',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2025-01-01',
          },
        ],
      };
      const state = {
        ...initialState,
        modelsList: [existingModel, { id: 'other-model' }],
        modelConversionInProgress: 0,
        versioningModelId: 'existing-model-id',
      };
      const action = ModelsActions.addModelVersionSuccess({ model: updatedModel });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsList.length).toBe(2);
      expect(result.modelsList[0]).toEqual(updatedModel);
      expect(result.modelsList[1].id).toBe('other-model');
      expect(result.model3DTakeoffItemsAdded).toBeUndefined();
      expect(result.versioningModelId).toBe('existing-model-id');
    });

    it('should set model3DTakeoffItemsAdded to true when version is already converted', () => {
      const updatedModel: Model3D = {
        id: 'existing-model-id',
        estimateId: 'est1',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: {
          connectFileId: 'new-cf',
          connectVersionId: 'new-cv',
          name: 'updated_model.rvt',
          versionNumber: 2,
          isModelConverted: true,
          uploadedAt: '2025-06-01',
        },
        versions: [],
      };
      const state = {
        ...initialState,
        modelsList: [{ id: 'existing-model-id' }],
        versioningModelId: 'existing-model-id',
      };
      const action = ModelsActions.addModelVersionSuccess({ model: updatedModel });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.model3DTakeoffItemsAdded).toBe(true);
      expect(result.modelConversionInProgress).toBe(100);
      expect(result.versioningModelId).toBeUndefined();
    });

    it('should reset versioningModelId and set failure state on addModelVersionError', () => {
      const state = {
        ...initialState,
        versioningModelId: 'existing-model-id',
        model3DTakeoffItemsAdded: undefined,
        modelConversionInProgress: 30,
      };
      const action = ModelsActions.addModelVersionError({ error: 'version error' });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.versioningModelId).toBeUndefined();
      expect(result.model3DTakeoffItemsAdded).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
    });
  });

  describe('handleModelConversionFailure', () => {
    it('should remove the failed model from modelsList and reset spinner states', () => {
      const state = {
        modelsList: [
          { id: '123', activeVersion: { name: 'failed-model' } },
          { id: '456', activeVersion: { name: 'good-model' } },
        ],
        modelConversionInProgress: 50,
      };
      const action = ModelsActions.handleModelConversionFailure({ jobModelId: '123' });
      const result: ModelsState = modelsReducer(<any>state, action);

      // Should remove the model with the matching ID
      expect(result.modelsList.length).toBe(1);
      expect(result.modelsList[0].id).toBe('456');

      // Should reset spinner states
      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.model3DTakeoffItemsAdded).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should only reset spinner states if model ID is not found', () => {
      const state = {
        modelsList: [
          { id: '123', activeVersion: { name: 'model 1' } },
          { id: '456', activeVersion: { name: 'model 2' } },
        ],
        isModelsOperationInProgress: true,
        model3DTakeoffItemsAdded: undefined,
        modelConversionInProgress: 50,
      };
      const action = ModelsActions.handleModelConversionFailure({ jobModelId: '789' });
      const result: ModelsState = modelsReducer(<any>state, action);

      // Should not remove any models
      expect(result.modelsList.length).toBe(2);

      // Should reset spinner states
      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.model3DTakeoffItemsAdded).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should keep the model in the list when versioningModelId matches the failed jobModelId', () => {
      const state = {
        ...initialState,
        modelsList: [
          { id: '123', activeVersion: { name: 'versioning-model' } },
          { id: '456', activeVersion: { name: 'other-model' } },
        ],
        versioningModelId: '123',
        modelConversionInProgress: 50,
      };
      const action = ModelsActions.handleModelConversionFailure({ jobModelId: '123' });
      const result: ModelsState = modelsReducer(<any>state, action);

      // Should NOT remove the model (version-add failure)
      expect(result.modelsList.length).toBe(2);
      expect(result.modelsList[0].id).toBe('123');

      // Should clear versioningModelId and reset spinner states
      expect(result.versioningModelId).toBeUndefined();
      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.model3DTakeoffItemsAdded).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should remove the model when versioningModelId does not match the failed jobModelId', () => {
      const state = {
        ...initialState,
        modelsList: [
          { id: '123', activeVersion: { name: 'new-model-failure' } },
          { id: '456', activeVersion: { name: 'other-model' } },
        ],
        versioningModelId: '456',
        modelConversionInProgress: 50,
      };
      const action = ModelsActions.handleModelConversionFailure({ jobModelId: '123' });
      const result: ModelsState = modelsReducer(<any>state, action);

      // Should remove the non-versioning model
      expect(result.modelsList.length).toBe(1);
      expect(result.modelsList[0].id).toBe('456');

      // Should keep versioningModelId since it's a different model
      expect(result.versioningModelId).toBe('456');
      expect(result.model3DTakeoffItemsAdded).toBe(false);
    });
  });

  describe('updateModelConversionInProgress', () => {
    it('should update modelConversionInProgress to the specified percentage', () => {
      const state = {
        ...initialState,
        modelConversionInProgress: 0,
      };
      const action = ModelsActions.updateModelConversionInProgress({ percentage: 45 });
      const result: ModelsState = modelsReducer(state, action);
      expect(result.modelConversionInProgress).toBe(45);
    });

    it('should update modelConversionInProgress from undefined to a value', () => {
      const state = {
        ...initialState,
        modelConversionInProgress: undefined,
      };
      const action = ModelsActions.updateModelConversionInProgress({ percentage: 25 });
      const result: ModelsState = modelsReducer(state, action);
      expect(result.modelConversionInProgress).toBe(25);
    });

    it('should update modelConversionInProgress to 100 when complete', () => {
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          createTestModel({ id: '123', activeVersion: { name: 'model-1' } }),
          createTestModel({ id: '456', activeVersion: { name: 'model-2' } }),
        ],
        modelConversionInProgress: 95,
      };
      const action = ModelsActions.updateModelConversionInProgress({ percentage: 100 });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.modelConversionInProgress).toBe(100);

      // Should not affect other state properties
      expect(result.modelsList.length).toBe(2);
      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.model3DTakeoffItemsAdded).toBeUndefined();
    });
  });

  describe('deleteModels', () => {
    it('should set isModelsOperationInProgress as true on deleteModels', () => {
      const state = { isModelsOperationInProgress: false };
      const action = ModelsActions.deleteModels({ modelIds: ['id1'] });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.isModelsOperationInProgress).toBe(true);
    });
  });

  describe('deleteModelsSuccess', () => {
    it('should remove deleted models from modelsList', () => {
      const state: Pick<ModelsState, 'modelsList'> = {
        modelsList: [
          createTestModel({ id: 'id1', activeVersion: { name: 'model 1' } }),
          createTestModel({ id: 'id2', activeVersion: { name: 'model 2' } }),
          createTestModel({ id: 'id3', activeVersion: { name: 'model 3' } }),
        ],
      };
      const action = ModelsActions.deleteModelsSuccess({ modelIds: ['id1', 'id3'] });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.modelsList.length).toBe(1);
      expect(result.modelsList[0].id).toBe('id2');
    });

    it('should set isModelsOperationInProgress as true on deleteModelsSuccess', () => {
      const state = {
        modelsList: [
          createTestModel({ id: 'id1', activeVersion: { name: 'model 1' } }),
          createTestModel({ id: 'id2', activeVersion: { name: 'model 2' } }),
          createTestModel({ id: 'id3', activeVersion: { name: 'model 3' } }),
        ],
        isModelsOperationInProgress: false,
      };
      const action = ModelsActions.deleteModelsSuccess({ modelIds: ['id1'] });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.isModelsOperationInProgress).toBe(false);
    });
  });

  describe('deleteModelsFailure', () => {
    it('should set isModelsOperationInProgress as false on deleteModelsFailure', () => {
      const state = { isModelsOperationInProgress: true };
      const action = ModelsActions.deleteModelsFailure({ error: 'error' });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.isModelsOperationInProgress).toBe(false);
    });
  });
});
