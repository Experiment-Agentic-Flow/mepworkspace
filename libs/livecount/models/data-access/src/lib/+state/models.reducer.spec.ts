import { ColumnOptions, Model3D, PropertyInfo, PsetParams } from '@hcworkspace/livecount/models/model';
import * as ModelsActions from './models.actions';
import { ModelsState, initialState, modelsReducer } from './models.reducer';

describe('Models Reducer', () => {
  let psetParams: PsetParams = { estimateId: 'estimateId', projectId: 'projectId', customerId: 'customerId' };
  const models = <any>[{ id: '123', name: 'model', estimateId: 'estimateId' }];

  describe('valid models Actions', () => {
    it('should set modelsLoaded as true', () => {
      const state = { modelsLoaded: true, modelsLoadError: 'error', modelsList: models };
      const action = ModelsActions.loadModels({ psetParams });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsLoaded).toBe(false);
      expect(result.modelsLoadError).toBeUndefined();
    });

    it('should set selectedConnectFileId as undefined if current estimate is different from previous estimate', () => {
      const state = { modelsLoaded: true, modelsLoadError: 'error', modelsList: [] };
      const action = ModelsActions.loadModels({ psetParams });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.selectedConnectFileId).toBeUndefined();
      expect(result.modelsLoaded).toBe(false);
      expect(result.modelsLoadError).toBeUndefined();
    });

    it('should return list of models', () => {
      const models: Model3D[] = [
        {
          id: 'id1',
          name: '3DModel1',
          thumbnailPath: 'model.png',
          status: '1',
          createdDate: '21/06/23',
          estimateId: 'estimateId',
          connectFileId: 'connectFileId',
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
    it('should set psetLibraryCreated as true', () => {
      const state = { psetLibraryCreated: false };

      const action = ModelsActions.createLibrarySuccess({ psetParams });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.psetLibraryCreated).toBe(true);
    });
    it('should set psetLibraryCreated as false', () => {
      const state = { psetLibraryCreated: true };
      const action = ModelsActions.createLibrary({ psetParams });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.psetLibraryCreated).toBe(false);
    });
    it('should set psetDefinitionCreated as true', () => {
      const state = { psetDefinitionCreated: false };
      const action = ModelsActions.createDefinitionSuccess({ psetParams });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.psetDefinitionCreated).toBe(true);
    });
    it('should set psetDefinitionCreated as false', () => {
      const state = { psetDefinitionCreated: true };
      const action = ModelsActions.createDefinition({ psetParams });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.psetDefinitionCreated).toBe(false);
    });
    it('should set selectedConnectFileId', () => {
      const state = { selectedConnectFileId: undefined };
      const action = ModelsActions.selectedModel({ connectFileId: 'connectFileId' });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.selectedConnectFileId).toBe('connectFileId');
    });
    it('should clear clearselectedConnectFileId', () => {
      const state = { selectedConnectFileId: 'connectFileId' };
      const action = ModelsActions.clearSelectedModel();
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.selectedConnectFileId).toBe(undefined);
    });

    it('should set modelsList', () => {
      const state = { modelsList: [] };
      const model = <any>[{ id: '123', name: 'model' }];
      const action = ModelsActions.addModelSuccess({ model });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsList.length).toBe(1);
    });

    it('should remove deleted model from modelsList', () => {
      const state = { modelsList: models };
      const action = ModelsActions.deleteModelSuccess({ modelId: models[0].id });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsList.length).toBe(0);
    });
    it('should set model3DTakeoffItemsAdded as true', () => {
      const state = { model3DTakeoffItemsAdded: false, model3DTakeoffItemsAdding: true };
      const action = ModelsActions.add3DModelTakeoffItemsSuccess({ isSuccess: true });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(true);
      expect(result.model3DTakeoffItemsAdding).toBe(false);
    });
    it('should set model3DTakeoffItemsAdded as false', () => {
      const state = { model3DTakeoffItemsAdded: true, model3DTakeoffItemsAdding: true };
      const action = ModelsActions.add3DModelTakeoffItemsSuccess({ isSuccess: false });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(false);
      expect(result.model3DTakeoffItemsAdding).toBe(false);
    });
    it('should set model3DTakeoffItemsAdding as false on takeoffItem add error', () => {
      const state = { model3DTakeoffItemsAdded: true, model3DTakeoffItemsAdding: true };
      const action = ModelsActions.add3DModelTakeoffItemsError({ error: 'error' });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.model3DTakeoffItemsAdded).toBe(false);
      expect(result.model3DTakeoffItemsAdding).toBe(false);
    });

    it('should update model', () => {
      const state = { modelsList: models };
      const model = <any>{ id: '123', name: 'model', estimateId: 'estimateId' };
      const action = ModelsActions.updateModelSuccess({ model });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsList.length).toBe(1);
    });

    it('should set properties', () => {
      const state = { properties: [] };
      const properties: PropertyInfo[] = [{ id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string'}];
      const action = ModelsActions.modelPropertiesLoaded({ properties });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.properties.length).toBe(1);
    });

    it('should set properties as undefined', () => {
      const state = { properties: [] };
      const action = ModelsActions.loadModelProperties({ modelId: '123' });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.properties).toBeUndefined();
    });

    it('should set columnOptions as undefined', () => {
      const state = { columnOptions: [] };
      const action = ModelsActions.loadColumnOptions({ estimateId: 'estimateId' });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.columnOptions).toBeUndefined();
    });
    it('should set columnOptions', () => {
      const state = { columnOptions: [] };
      const columnOptions: ColumnOptions = { defaultVisibleColumns: ['column1'], jobModelProperties: ['property1'] };
      const action = ModelsActions.columnOptionsLoaded({ columnOptions });
      const result: ModelsState = modelsReducer(<any>state, action);
      expect(result.columnOptions).toBe(columnOptions);
    });
  });
});
