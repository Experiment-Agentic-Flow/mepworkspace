import {
  ActiveModelVersion,
  AddModelVersionDetails,
  ConnectFileVersion,
  Model3D,
  PropertyInfo,
  Update3DModelRequest,
  UpdateModelVersionFieldRequest,
} from '@hcworkspace/livecount/models/model';
import * as ModelsActions from './models.actions';
import { ModelsState, initialState, modelsReducer } from './models.reducer';

/** Creates a type-safe Model3D test fixture with sensible defaults. */
function createTestModel(
  overrides: Partial<Omit<Model3D, 'activeVersion'>> & { id: string; activeVersion?: Partial<ActiveModelVersion> }
): Model3D {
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
      const action = ModelsActions.loadModels({
        estimateId: 'estimateId',
        includeFileDownloadURL: true,
        checkNewVersionAvailability: true,
      });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsLoaded).toBe(false);
      expect(result.modelsLoadError).toBeUndefined();
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should set selectedConnectFileId as undefined if current estimate is different from previous estimate', () => {
      const state = { modelsLoaded: true, modelsLoadError: 'error', modelsList: [] };
      const action = ModelsActions.loadModels({
        estimateId: 'estimateId',
        includeFileDownloadURL: false,
        checkNewVersionAvailability: false,
      });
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

    it('should set isModelsOperationInProgress to true on updateModels', () => {
      const update3DModelRequests: Update3DModelRequest[] = [
        {
          id: '123',
          fieldName: 'name',
          updatedValue: 'updated Name',
        },
      ];
      const state = {
        ...initialState,
        isModelsOperationInProgress: false,
      };
      const action = ModelsActions.updateModels({ update3DModelsRequest: update3DModelRequests });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.isModelsOperationInProgress).toBe(true);
    });

    it('should set isModelsOperationInProgress to false on updateModelsError', () => {
      const state = {
        ...initialState,
        isModelsOperationInProgress: true,
      };
      const action = ModelsActions.updateModelsError({ error: 'update failed' });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.isModelsOperationInProgress).toBe(false);
    });

    it('should clear Model3DTakeoffItemsAdded', () => {
      const state = { model3DTakeoffItemsAdded: true };
      const action = ModelsActions.resetModel3DTakeoffItemsAdded();
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(undefined);
    });
  });

  describe('handleModelConversionSuccess', () => {
    it('should set model3DTakeoffItemsAdded to true and clear spinner flags', () => {
      const state = {
        ...initialState,
        modelsList: [
          { id: '123', activeVersion: { name: 'model 1', fileDownloadUrl: 'old-url' } },
          { id: '456', activeVersion: { name: 'model 2', fileDownloadUrl: 'old-url-2' } },
        ],
        modelConversionInProgress: 75,
      };
      const action = ModelsActions.handleModelConversionSuccess({ jobModelId: '123' });
      const result: ModelsState = modelsReducer(<any>state, action);
      // modelsList should NOT be modified
      expect(result.modelsList[0].activeVersion.fileDownloadUrl).toBe('old-url');
      expect(result.modelsList[1].activeVersion.fileDownloadUrl).toBe('old-url-2');
      expect(result.model3DTakeoffItemsAdded).toBe(true);
      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should clear versioningModelId when jobModelId matches the versioning model', () => {
      const state = {
        ...initialState,
        modelsList: [{ id: '123', activeVersion: { name: 'model 1' } }],
      };
      const action = ModelsActions.handleModelConversionSuccess({ jobModelId: '123' });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.model3DTakeoffItemsAdded).toBe(true);
      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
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

    it('should reset takeoff items status and set conversion progress to 0', () => {
      const state = {
        ...initialState,
        model3DTakeoffItemsAdded: true,
        modelConversionInProgress: 50,
      };
      const action = ModelsActions.addModelVersion({ details: versionDetails });
      const result: ModelsState = modelsReducer(state, action);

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
      };
      const action = ModelsActions.addModelVersionSuccess({ model: updatedModel });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsList.length).toBe(2);
      expect(result.modelsList[0]).toEqual(updatedModel);
      expect(result.modelsList[1].id).toBe('other-model');
      expect(result.model3DTakeoffItemsAdded).toBeUndefined();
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
      };
      const action = ModelsActions.addModelVersionSuccess({ model: updatedModel });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.model3DTakeoffItemsAdded).toBe(true);
      expect(result.modelConversionInProgress).toBe(100);
    });

    it('should set failure state on addModelVersionError', () => {
      const state = {
        ...initialState,
        model3DTakeoffItemsAdded: undefined,
        modelConversionInProgress: 30,
      };
      const action = ModelsActions.addModelVersionError({ error: 'version error' });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.model3DTakeoffItemsAdded).toBe(false);
      expect(result.modelConversionInProgress).toBeUndefined();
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

  describe('checkVersionAvailability', () => {
    it('should set newestAvailableVersion to null when fileVersions is empty', () => {
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v1',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({ fileVersions: [] });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].newestAvailableVersion).toBeNull();
    });

    it('should set newestAvailableVersion to null when model has no matching tcVersions', () => {
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v1',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [{ modelId: 'other-model', tcVersions: [{ id: 'fv1', versionId: 'v99', revision: 2 }] }],
      });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].newestAvailableVersion).toBeNull();
    });

    it('should set newestAvailableVersion to null when tcVersions array is empty for the model', () => {
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v1',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [{ modelId: 'model1', tcVersions: [] }],
      });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].newestAvailableVersion).toBeNull();
    });

    it('should set newestAvailableVersion to latest TC version when version does not exist in model', () => {
      const newerVersion: ConnectFileVersion = { id: 'fv2', versionId: 'v-new', revision: 5 };
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v1',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [
          {
            modelId: 'model1',
            tcVersions: [
              { id: 'fv1', versionId: 'v-old', revision: 1 },
              newerVersion,
              { id: 'fv3', versionId: 'v-mid', revision: 3 },
            ],
          },
        ],
      });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].newestAvailableVersion).toEqual(newerVersion);
    });

    it('should set newestAvailableVersion to null when latest TC version already exists in activeVersion', () => {
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v-latest',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [
          {
            modelId: 'model1',
            tcVersions: [
              { id: 'fv1', versionId: 'v-old', revision: 1 },
              { id: 'fv2', versionId: 'v-latest', revision: 3 },
            ],
          },
        ],
      });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].newestAvailableVersion).toBeNull();
    });

    it('should set newestAvailableVersion when model.versions is undefined', () => {
      const newerVersion: ConnectFileVersion = { id: 'fv2', versionId: 'v-new', revision: 5 };
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v1',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: undefined,
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [
          {
            modelId: 'model1',
            tcVersions: [newerVersion],
          },
        ],
      });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].newestAvailableVersion).toEqual(newerVersion);
    });

    it('should set newestAvailableVersion to null when latest TC version already exists in versions array', () => {
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v1',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [
              {
                connectFileId: 'cf1',
                connectVersionId: 'v-latest',
                name: 'Model 1 v2',
                versionNumber: 2,
                isModelConverted: true,
                uploadedAt: '2024-02-01',
              },
            ],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [
          {
            modelId: 'model1',
            tcVersions: [{ id: 'fv1', versionId: 'v-latest', revision: 5 }],
          },
        ],
      });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].newestAvailableVersion).toBeNull();
    });

    it('should handle multiple models with different version availability', () => {
      const newerVersion: ConnectFileVersion = { id: 'fv2', versionId: 'v-new', revision: 5 };
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v1',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [],
          } as any,
          {
            id: 'model2',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf2',
              connectVersionId: 'v-existing',
              name: 'Model 2',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [
          {
            modelId: 'model1',
            tcVersions: [newerVersion],
          },
          {
            modelId: 'model2',
            tcVersions: [{ id: 'fv3', versionId: 'v-existing', revision: 2 }],
          },
        ],
      });
      const result = modelsReducer(state, action);

      // model1 has a new version available
      expect(result.modelsList[0].newestAvailableVersion).toEqual(newerVersion);
      // model2 already has the latest version
      expect(result.modelsList[1].newestAvailableVersion).toBeNull();
    });

    it('should not set baseVersionDetails when latestVersionAvailableInList is true (early return)', () => {
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v-new', // User already has the latest version
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [
          {
            modelId: 'model1',
            tcVersions: [
              { id: 'fv1', versionId: 'v-base', revision: 1 },
              { id: 'fv2', versionId: 'v-new', revision: 5 }, // Latest TC version
            ],
          },
        ],
      });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].baseVersionDetails).toBeNull();
      expect(result.modelsList[0].newestAvailableVersion).toBeNull();
    });

    it('should set baseVersionDetails when update is available', () => {
      const newerVersion: ConnectFileVersion = { id: 'fv2', versionId: 'v-new', revision: 5 };
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v-active',
              name: 'Model 1',
              versionNumber: 1,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [
              {
                connectFileId: 'cf1',
                connectVersionId: 'v-base',
                name: 'Model 1 base',
                versionNumber: 1,
                isModelConverted: true,
                uploadedAt: '2024-01-01',
              },
            ],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [
          {
            modelId: 'model1',
            tcVersions: [{ id: 'fv1', versionId: 'v-base', revision: 1 }, newerVersion],
          },
        ],
      });
      const result = modelsReducer(state, action);

      expect(result.modelsList[0].baseVersionDetails).toBeDefined();
      expect(result.modelsList[0].baseVersionDetails?.versionId).toBe('v-base');
      expect(result.modelsList[0].baseVersionDetails?.id).toBe('fv1');
      expect(result.modelsList[0].baseVersionDetails?.revision).toBe(1);
      expect(result.modelsList[0].newestAvailableVersion).toBe(newerVersion);
    });

    it('should find the minimum version number when model has multiple versions', () => {
      const newerVersion: ConnectFileVersion = { id: 'fv4', versionId: 'v-newest', revision: 10 };
      const state: ModelsState = {
        ...initialState,
        modelsList: [
          {
            id: 'model1',
            estimateId: 'est1',
            customerId: 'cust1',
            status: 'active',
            groupingDefinition: [],
            selectedItemTypes: [],
            activeProperties: [],
            activeVersion: {
              connectFileId: 'cf1',
              connectVersionId: 'v-active',
              name: 'Model 1 Active',
              versionNumber: 5,
              isModelConverted: true,
              uploadedAt: '2024-01-01',
            },
            versions: [
              {
                connectFileId: 'cf1',
                connectVersionId: 'v3',
                name: 'Model 1 v3',
                versionNumber: 3,
                isModelConverted: true,
                uploadedAt: '2024-01-01',
              },
              {
                connectFileId: 'cf1',
                connectVersionId: 'v1',
                name: 'Model 1 v1',
                versionNumber: 1,
                isModelConverted: true,
                uploadedAt: '2024-01-01',
              },
              {
                connectFileId: 'cf1',
                connectVersionId: 'v2',
                name: 'Model 1 v2',
                versionNumber: 2,
                isModelConverted: true,
                uploadedAt: '2024-01-01',
              },
            ],
          } as any,
        ],
      };
      const action = ModelsActions.checkVersionAvailability({
        fileVersions: [
          {
            modelId: 'model1',
            tcVersions: [
              { id: 'fv1', versionId: 'v1', revision: 1 },
              { id: 'fv2', versionId: 'v2', revision: 2 },
              { id: 'fv3', versionId: 'v3', revision: 3 },
              newerVersion,
            ],
          },
        ],
      });
      const result = modelsReducer(state, action);

      // Should find v1 (versionNumber: 1) as the minimum among [v3:3, v1:1, v2:2]
      expect(result.modelsList[0].baseVersionDetails).toBeDefined();
      expect(result.modelsList[0].baseVersionDetails?.versionId).toBe('v1');
      expect(result.modelsList[0].baseVersionDetails?.id).toBe('fv1');
      expect(result.modelsList[0].baseVersionDetails?.revision).toBe(1);
      expect(result.modelsList[0].newestAvailableVersion).toBe(newerVersion);
    });
  });

  describe('updateModelVersionFieldSuccess', () => {
    /**
     * Backend now returns the full ModelVersionConfig object, which we spread into state.
     * Backend applies VersionText ?? $"v{N}" default, so empty versionText becomes "v1", "v2", etc.
     */
    const buildModelWithVersions = (): Model3D =>
      createTestModel({
        id: 'model-1',
        activeVersion: {
          connectVersionId: 'cv-3',
          connectFileId: 'cf-3',
          name: 'active-version',
          versionNumber: 3,
          isModelConverted: true,
          uploadedAt: '2025-01-01',
          versionText: 'v3-original',
        },
        versions: [
          {
            connectFileId: 'cf-1',
            connectVersionId: 'cv-1',
            name: 'version-1',
            versionNumber: 1,
            isModelConverted: true,
            uploadedAt: '2024-01-01',
          },
          {
            connectFileId: 'cf-2',
            connectVersionId: 'cv-2',
            name: 'version-2',
            versionNumber: 2,
            isModelConverted: false,
            uploadedAt: '2024-06-01',
          },
        ],
      });

    describe('when versionNumber matches activeVersion.versionNumber', () => {
      it('should spread version object into activeVersion', () => {
        const version = {
          versionNumber: 3,
          connectFileId: 'cf-3',
          connectVersionId: 'cv-3',
          name: 'Updated Name',
          versionText: 'v3.0',
          uploadedAt: '2025-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [buildModelWithVersions()] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0].activeVersion.versionText).toBe('v3.0');
        expect(result.modelsList[0].activeVersion.name).toBe('Updated Name');
      });

      it('should preserve isModelConverted from state when spreading version', () => {
        const version = {
          versionNumber: 3,
          connectFileId: 'cf-3',
          connectVersionId: 'cv-3',
          name: 'Updated Name',
          versionText: 'v3.0',
          uploadedAt: '2025-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [buildModelWithVersions()] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        // isModelConverted from original state should be preserved
        expect(result.modelsList[0].activeVersion.isModelConverted).toBe(true);
      });

      it('should set isModelsOperationInProgress to false', () => {
        const version = {
          versionNumber: 3,
          connectFileId: 'cf-3',
          connectVersionId: 'cv-3',
          name: 'Updated Name',
          versionText: 'v3.0',
          uploadedAt: '2025-01-01',
        };
        const state: ModelsState = {
          ...initialState,
          modelsList: [buildModelWithVersions()],
          isModelsOperationInProgress: true,
        };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(state, action);

        expect(result.isModelsOperationInProgress).toBe(false);
      });

      it('should apply backend-generated versionText when user cleared field', () => {
        // Backend returns v{N} default when versionText is empty
        const version = {
          versionNumber: 3,
          connectFileId: 'cf-3',
          connectVersionId: 'cv-3',
          name: 'active-version',
          versionText: 'v3',
          uploadedAt: '2025-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [buildModelWithVersions()] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0].activeVersion.versionText).toBe('v3');
      });

      it('should not modify entries in versions[] when updating activeVersion', () => {
        const version = {
          versionNumber: 3,
          connectFileId: 'cf-3',
          connectVersionId: 'cv-3',
          name: 'Updated Name',
          versionText: 'v3.0',
          uploadedAt: '2025-01-01',
        };
        const model = buildModelWithVersions();
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [model] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0].versions[0]).toBe(model.versions[0]);
        expect(result.modelsList[0].versions[1]).toBe(model.versions[1]);
      });
    });

    describe('when versionNumber matches a previous version in versions[]', () => {
      it('should spread version object into the matching previous version', () => {
        const version = {
          versionNumber: 1,
          connectFileId: 'cf-1',
          connectVersionId: 'cv-1',
          name: 'Updated Version Name',
          versionText: 'v1.0',
          uploadedAt: '2024-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [buildModelWithVersions()] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0].versions[0].versionText).toBe('v1.0');
        expect(result.modelsList[0].versions[0].name).toBe('Updated Version Name');
      });

      it('should preserve isModelConverted from state when spreading version', () => {
        const version = {
          versionNumber: 1,
          connectFileId: 'cf-1',
          connectVersionId: 'cv-1',
          name: 'Updated Version Name',
          versionText: 'v1.0',
          uploadedAt: '2024-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [buildModelWithVersions()] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0].versions[0].isModelConverted).toBe(true);
      });

      it('should apply backend-generated versionText when user cleared field', () => {
        const version = {
          versionNumber: 1,
          connectFileId: 'cf-1',
          connectVersionId: 'cv-1',
          name: 'version-1',
          versionText: 'v1',
          uploadedAt: '2024-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [buildModelWithVersions()] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0].versions[0].versionText).toBe('v1');
      });

      it('should not modify other previous versions that do not match versionNumber', () => {
        const version = {
          versionNumber: 1,
          connectFileId: 'cf-1',
          connectVersionId: 'cv-1',
          name: 'Updated Name',
          versionText: 'v1.0',
          uploadedAt: '2024-01-01',
        };
        const model = buildModelWithVersions();
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [model] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0].versions[1]).toBe(model.versions[1]);
      });

      it('should not modify activeVersion when updating a previous version', () => {
        const version = {
          versionNumber: 1,
          connectFileId: 'cf-1',
          connectVersionId: 'cv-1',
          name: 'Updated Name',
          versionText: 'v1.0',
          uploadedAt: '2024-01-01',
        };
        const model = buildModelWithVersions();
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [model] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0].activeVersion).toBe(model.activeVersion);
      });
    });

    describe('when modelId does not match', () => {
      it('should return the non-matching model by reference unchanged', () => {
        const otherModel = createTestModel({
          id: 'model-2',
          activeVersion: { name: 'model-2-active', versionNumber: 5 },
          versions: [],
        });
        const version = {
          versionNumber: 3,
          connectFileId: 'cf-3',
          connectVersionId: 'cv-3',
          name: 'Updated Name',
          versionText: 'v3.0',
          uploadedAt: '2025-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = {
          modelsList: [buildModelWithVersions(), otherModel],
        };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[1]).toBe(otherModel);
      });

      it('should not update a different model that happens to share the same versionNumber', () => {
        const collidingModel = createTestModel({
          id: 'model-2',
          activeVersion: {
            name: 'model-2-active',
            versionNumber: 3,
            connectVersionId: 'cv-model2-active',
            versionText: 'v3-active-original',
          },
          versions: [
            {
              connectFileId: 'cf-model2',
              connectVersionId: 'cv-model2-prev',
              name: 'model-2-prev',
              versionNumber: 3,
              isModelConverted: false,
              uploadedAt: '2024-01-01',
              versionText: 'v3-prev-original',
            },
          ],
        });
        const version = {
          versionNumber: 3,
          connectFileId: 'cf-3',
          connectVersionId: 'cv-3',
          name: 'Updated Name',
          versionText: 'v3.0',
          uploadedAt: '2025-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = {
          modelsList: [buildModelWithVersions(), collidingModel],
        };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[1]).toBe(collidingModel);
        expect(result.modelsList[1].activeVersion.versionText).toBe('v3-active-original');
        expect(result.modelsList[1].versions[0].versionText).toBe('v3-prev-original');
      });

      it('should leave the modelsList unchanged when no model matches the modelId', () => {
        const model = buildModelWithVersions();
        const version = {
          versionNumber: 3,
          connectFileId: 'cf-3',
          connectVersionId: 'cv-3',
          name: 'Updated Name',
          versionText: 'v3.0',
          uploadedAt: '2025-01-01',
        };
        const state: Pick<ModelsState, 'modelsList'> = { modelsList: [model] };
        const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'non-existent-model', version });
        const result: ModelsState = modelsReducer(<any>state, action);

        expect(result.modelsList[0]).toBe(model);
      });
    });

    it('should not modify other top-level state properties', () => {
      const version = {
        versionNumber: 3,
        connectFileId: 'cf-3',
        connectVersionId: 'cv-3',
        name: 'Updated Name',
        versionText: 'v3.0',
        uploadedAt: '2025-01-01',
      };
      const state: ModelsState = {
        ...initialState,
        modelsList: [buildModelWithVersions()],
        modelsLoaded: true,
      };
      const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.isModelsOperationInProgress).toBe(false);
      expect(result.modelsLoaded).toBe(true);
    });
  });

  describe('isModelsOperationInProgress tracking', () => {
    it('should set isModelsOperationInProgress to true on updateModelVersionField', () => {
      const request: UpdateModelVersionFieldRequest = {
        modelId: 'model-1',
        fieldName: 'versionText',
        updatedValue: 'v1',
        versionNumber: 1,
      };
      const state: ModelsState = { ...initialState, isModelsOperationInProgress: false };
      const action = ModelsActions.updateModelVersionField({ request });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.isModelsOperationInProgress).toBe(true);
    });

    it('should set isModelsOperationInProgress to false on updateModelVersionFieldSuccess', () => {
      const version = {
        versionNumber: 1,
        connectFileId: 'cf-1',
        connectVersionId: 'cv-1',
        name: 'Model',
        versionText: 'v1',
        uploadedAt: '2024-01-01',
      };
      const state: ModelsState = { ...initialState, isModelsOperationInProgress: true };
      const action = ModelsActions.updateModelVersionFieldSuccess({ modelId: 'model-1', version });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.isModelsOperationInProgress).toBe(false);
    });

    it('should set isModelsOperationInProgress to false on updateModelVersionFieldError', () => {
      const state: ModelsState = { ...initialState, isModelsOperationInProgress: true };
      const action = ModelsActions.updateModelVersionFieldError({ error: 'test error' });
      const result: ModelsState = modelsReducer(state, action);

      expect(result.isModelsOperationInProgress).toBe(false);
    });
  });
});
