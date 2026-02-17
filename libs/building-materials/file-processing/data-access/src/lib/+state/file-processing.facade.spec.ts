import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nx/angular/testing';

import * as FileProcessingActions from './file-processing.actions';
import { FileProcessingEffects } from './file-processing.effects';
import { FileProcessingFacade } from './file-processing.facade';
import { FileProcessingEntity } from './file-processing.models';
import {
  FILE_PROCESSING_FEATURE_KEY,
  FileProcessingState,
  initialFileProcessingState,
  fileProcessingReducer,
} from './file-processing.reducer';
import * as FileProcessingSelectors from './file-processing.selectors';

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

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allFileProcessing$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allFileProcessing$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadFileProcessingSuccess` to manually update list
     */
    it('allFileProcessing$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allFileProcessing$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        FileProcessingActions.loadFileProcessingSuccess({
          fileProcessing: [createFileProcessingEntity('AAA'), createFileProcessingEntity('BBB')],
        })
      );

      list = await readFirst(facade.allFileProcessing$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });
});
