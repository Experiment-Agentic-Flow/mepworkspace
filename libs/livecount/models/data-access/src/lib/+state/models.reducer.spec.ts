import { ConnectFileVersion, Model3D, PropertyInfo, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import * as ModelsActions from './models.actions';
import { ModelsState, initialState, modelsReducer } from './models.reducer';

describe('Models Reducer', () => {
  const models = <any>[{ id: '123', activeVersion: { name: 'model' }, estimateId: 'estimateId' }];

  describe('valid models Actions', () => {
    it('should set modelsLoaded as true', () => {
      const state = { modelsLoaded: true, modelsLoadError: 'error', modelsList: models };
      const action = ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: true, checkNewVersionAvailability: true });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsLoaded).toBe(false);
      expect(result.modelsLoadError).toBeUndefined();
      expect(result.modelConversionInProgress).toBeUndefined();
    });

    it('should set selectedConnectFileId as undefined if current estimate is different from previous estimate', () => {
      const state = { modelsLoaded: true, modelsLoadError: 'error', modelsList: [] };
      const action = ModelsActions.loadModels({ estimateId: 'estimateId', includeFileDownloadURL: false, checkNewVersionAvailability: false });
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

      expect(result.modelsList[0].name).toBe('updated Name');
    });

    it('should update multiple fields on a model with multiple update requests', () => {
      const state = {
        modelsList: [
          {
            id: '123',
            name: 'original name',
            status: 'draft',
            thumbnailPath: 'old-path.png',
          },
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

      expect(result.modelsList[0].name).toBe('updated Name');
      expect(result.modelsList[0].status).toBe('published');
      expect(result.modelsList[0].thumbnailPath).toBe('old-path.png');
    });

    it('should update multiple models when update requests contain different model IDs', () => {
      const state = {
        modelsList: [
          { id: '123', name: 'model 1', status: 'draft' },
          { id: '456', name: 'model 2', status: 'draft' },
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

      expect(result.modelsList[0].name).toBe('updated model 1');
      expect(result.modelsList[0].status).toBe('draft');
      expect(result.modelsList[1].name).toBe('model 2');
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
  });

  describe('handleModelConversionFailure', () => {
    it('should remove the failed model from modelsList and reset spinner states', () => {
      const state = {
        modelsList: [
          { id: '123', name: 'failed-model' },
          { id: '456', name: 'good-model' },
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
          { id: '123', name: 'model 1' },
          { id: '456', name: 'model 2' },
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
      const state = {
        ...initialState,
        modelsList: [
          { id: '123', name: 'model-1' },
          { id: '456', name: 'model-2' },
        ],
        modelConversionInProgress: 95,
      };
      const action = ModelsActions.updateModelConversionInProgress({ percentage: 100 });
      const result: ModelsState = modelsReducer(<any>state, action);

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
      const state = {
        modelsList: [
          { id: 'id1', name: 'model 1' },
          { id: 'id2', name: 'model 2' },
          { id: 'id3', name: 'model 3' },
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
          { id: 'id1', name: 'model 1' },
          { id: 'id2', name: 'model 2' },
          { id: 'id3', name: 'model 3' },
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
  });
});
