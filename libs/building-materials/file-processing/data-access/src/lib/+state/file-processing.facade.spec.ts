import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import * as FileProcessingActions from './file-processing.actions';
import { FileProcessingEffects } from './file-processing.effects';
import { FileProcessingFacade } from './file-processing.facade';
import { FileProcessingEntity } from '@hcworkspace/building-materials/file-processing/model';
import { FILE_PROCESSING_FEATURE_KEY, FileProcessingState, fileProcessingReducer } from './file-processing.reducer';

interface TestSchema {
  fileProcessing: FileProcessingState;
}

describe('FileProcessingFacade', () => {
  let facade: FileProcessingFacade;
  let store: Store<TestSchema>;
  const createFileProcessingEntity = (id: string, name = ''): FileProcessingEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(FILE_PROCESSING_FEATURE_KEY, fileProcessingReducer),
          EffectsModule.forFeature([FileProcessingEffects]),
        ],
        providers: [FileProcessingFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(FileProcessingFacade);
    });

    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await firstValueFrom(facade.allFileProcessing$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await firstValueFrom(facade.allFileProcessing$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    it('allFileProcessing$ should return the loaded list; and loaded flag == true', async () => {
      let list = await firstValueFrom(facade.allFileProcessing$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        FileProcessingActions.loadFileProcessingSuccess({
          fileProcessing: [createFileProcessingEntity('AAA'), createFileProcessingEntity('BBB')],
        })
      );

      list = await firstValueFrom(facade.allFileProcessing$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });

    it('should return undefined for selectedFileProcessing$ when no entity is selected', async () => {
      const selected = await firstValueFrom(facade.selectedFileProcessing$);

      expect(selected).toBeUndefined();
    });

    it('should return the selected entity when selectedId is set', async () => {
      const entities = [createFileProcessingEntity('AAA', 'Entity A'), createFileProcessingEntity('BBB', 'Entity B')];

      store.dispatch(FileProcessingActions.loadFileProcessingSuccess({ fileProcessing: entities }));

      store.dispatch(
        FileProcessingActions.updateFileProcessingState({
          restoredState: { selectedId: 'AAA' } as any,
        })
      );

      const selected = await firstValueFrom(facade.selectedFileProcessing$);

      expect(selected).toBeDefined();
      expect(selected?.id).toBe('AAA');
      expect(selected?.name).toBe('Entity A');
    });

    it('should dispatch fileProcessingInit action when init() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.init();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.fileProcessingInit());
    });

    it('should handle loadFileProcessingFailure action', async () => {
      store.dispatch(FileProcessingActions.loadFileProcessingFailure({ error: 'Test error' }));

      const isLoaded = await firstValueFrom(facade.loaded$);

      expect(isLoaded).toBe(false);
    });

    it('should reset state when resetState action is dispatched', async () => {
      store.dispatch(
        FileProcessingActions.loadFileProcessingSuccess({
          fileProcessing: [createFileProcessingEntity('AAA'), createFileProcessingEntity('BBB')],
        })
      );

      let list = await firstValueFrom(facade.allFileProcessing$);
      expect(list.length).toBe(2);

      store.dispatch(FileProcessingActions.resetState());

      list = await firstValueFrom(facade.allFileProcessing$);
      const isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);
    });

    it('should update state when updateFileProcessingState action is dispatched', async () => {
      const entities = [createFileProcessingEntity('AAA'), createFileProcessingEntity('BBB')];

      store.dispatch(
        FileProcessingActions.updateFileProcessingState({
          restoredState: {
            ids: ['AAA', 'BBB'],
            entities: {
              AAA: entities[0],
              BBB: entities[1],
            },
            loaded: true,
            selectedId: 'AAA',
          } as any,
        })
      );

      const list = await firstValueFrom(facade.allFileProcessing$);
      const isLoaded = await firstValueFrom(facade.loaded$);
      const selected = await firstValueFrom(facade.selectedFileProcessing$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
      expect(selected?.id).toBe('AAA');
    });
  });
});
