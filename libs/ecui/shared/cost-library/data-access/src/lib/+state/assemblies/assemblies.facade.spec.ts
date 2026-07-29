import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { AssembliesEffects } from './assemblies.effects';
import { AssembliesFacade } from './assemblies.facade';

import * as AssembliesActions from './assemblies.actions';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState } from './assemblies-state.interface';
import { initialAssembliesState, reducer } from './assemblies.reducer';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { RouterTestingModule } from '@angular/router/testing';
import { AssemblyDto } from '../../models/assembly';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

interface TestSchema {
  assemblies: AssembliesState;
}

describe('AssembliesFacade', () => {
  let facade: AssembliesFacade;
  let store: Store<TestSchema>;
  // TODO: Fix it: error TS2352: Conversion of type
  const createAssembly = (
    id: string,
    name = '',
    code,
    libraryId,
    description,
    formulaDefinition,
    formulaMetaData,
    members,
    unit,
    variables,
    wbses,
    note,
    imageId
  ) => new AssemblyDto();
  /*{
      id,
      name: name || \`name-\${id}\`,
      code,
      libraryId,
      description,
      formulaDefinition,
      members,
      unit,
      variables,
      wbses,
      note,
      imageId
    } as AssemblyDto*/

  beforeEach(() => {
    @NgModule({
      imports: [StoreModule.forFeature(ASSEMBLIES_FEATURE_KEY, reducer), EffectsModule.forFeature([AssembliesEffects])],
      providers: [AssembliesFacade],
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }],
    })
    class RootModule {}

    TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(AssembliesFacade);
  });

  describe('allAssemblies$', () => {
    /**
     * The initially generated facade::loadAll() returns empty array
     */
    // TODO: Fix it when work on loading assemblies stories
    xit('loadAll() should return empty list with loaded == true', async () => {
      let list = await firstValueFrom(facade.allAssemblies$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.dispatch(AssembliesActions.loadAssemblies());

      list = await firstValueFrom(facade.allAssemblies$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use \`loadAssembliesSuccess\` to manually update list
     */
    it('allAssemblies$ should return the loaded list; and loaded flag == true', async () => {
      let list = await firstValueFrom(facade.allAssemblies$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.dispatch(
        AssembliesActions.loadAssembliesSuccess({
          payload: [
            createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
            createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
          ],
        })
      );

      list = await firstValueFrom(facade.allAssemblies$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });

  describe('loadAllAssemblies', () => {
    it('loadAllAssemblies should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      facade.loadAllAssemblies();

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblies());
    });
  });

  describe('assembliesByLibraryId$', () => {
    /**
     * Use \`loadAssembliesByLibraryIdSuccess\` to manually update list
     */
    it('assembliesByLibraryId$ should return the loaded list; and loaded flag == true', async () => {
      let list = await firstValueFrom(facade.assembliesByLibraryId$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.dispatch(
        AssembliesActions.loadAssembliesByLibraryIdSuccess({
          payload: [
            createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
            createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', ''),
          ],
        })
      );

      list = await firstValueFrom(facade.assembliesByLibraryId$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });

  describe('updateAssemblyError$', () => {
    it('updateAssemblyError$ should return the undefined values', async () => {
      // COVERAGE_ONLY
      let updateAssembly = await firstValueFrom(facade.updateAssemblyError$);
      let deleteAssembly = await firstValueFrom(facade.deleteAssemblyError$);

      expect(updateAssembly).toBeUndefined();
      expect(deleteAssembly).toBeUndefined();
    });
  });

  describe('loadAssembliesByLibraryId', () => {
    it('loadAssembliesByLibraryId should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      facade.loadAssembliesByLibraryId('1');

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssembliesByLibraryId({ payload: '1' }));
    });
  });

  describe('addAssembly', () => {
    it('addAssembly should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      const assembly = createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '', '');
      facade.addAssembly(assembly);

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.addAssembly({ payload: assembly }));
    });
  });

  describe('updateAssembly', () => {
    it('updateAssembly should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      const assembly = createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '', '');
      const patch = new JsonPatch();
      facade.updateAssembly(assembly.id, patch);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        AssembliesActions.updateAssembly({ id: assembly.id, patch: patch })
      );
    });
  });

  describe('deleteAssembly', () => {
    it('deleteAssembly should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      const assembly = createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '', '');
      facade.deleteAssembly(assembly.id);

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssembly({ payload: assembly.id }));
    });
  });

  describe('clearAssembly', () => {
    it('clearAssembly should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      facade.clearAssembly();

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.clearAssembly());
    });
  });

  describe('clearDeletedAssembly', () => {
    it('clearDeletedAssembly should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      facade.clearDeletedAssembly();

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.clearDeletedAssembly());
    });
  });

  describe('clearAssemblyError', () => {
    it('clearAssemblyError should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      facade.clearAssemblyError();

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.clearAssemblyError());
    });
  });

  describe('uploadImage', () => {
    it('uploadImage should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      facade.uploadImage(new FormData());

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.uploadImage({ payload: new FormData() }));
    });
  });

  describe('downloadImage', () => {
    it('downloadImage should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      facade.downloadImage('');

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.downloadImage({ payload: '' }));
    });
  });

  describe('deleteImage', () => {
    it('deleteImage should dispatch appropriate action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn();
      facade.deleteImage(new FormData());

      expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteImage({ payload: new FormData() }));
    });
  });
});
