import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { AssembliesEffects } from './assemblies.effects';
import { AssembliesFacade } from './assemblies.facade';

import * as AssembliesActions from './assemblies.actions';
import { ASSEMBLIES_FEATURE_KEY, AssembliesState, initialAssembliesState, reducer } from './assemblies.reducer';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { HttpClientModule } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostLibraryConfig } from '../../config/cost-library.config';
import { RouterTestingModule } from '@angular/router/testing';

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
  ) =>
    new AssemblyDto();
    /*{
      id,
      name: name || `name-${id}`,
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

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(ASSEMBLIES_FEATURE_KEY, reducer),
          EffectsModule.forFeature([AssembliesEffects])
        ],
        providers: [AssembliesFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ],
        providers: [{ provide: CostLibraryConfig, useFactory: () => config }]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(AssembliesFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    // TODO: Fix it when work on loading assemblies stories
    xit('loadAll() should return empty list with loaded == true', async () => {
        let list = await readFirst(facade.allAssemblies$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(AssembliesActions.loadAssemblies());

        list = await readFirst(facade.allAssemblies$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadAssembliesSuccess` to manually update list
     */
    it('allAssemblies$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.allAssemblies$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          AssembliesActions.loadAssembliesSuccess({
            payload: [
              createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
              createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', '')
            ]
          })
        );

        list = await readFirst(facade.allAssemblies$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
    });

    it('loadAllAssemblies should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        facade.loadAllAssemblies();

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblies());
    });

    /**
     * Use `loadAssembliesByLibraryIdSuccess` to manually update list
     */
    it('assembliesByLibraryId$ should return the loaded list; and loaded flag == true', async () => {
        let list = await readFirst(facade.assembliesByLibraryId$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          AssembliesActions.loadAssembliesByLibraryIdSuccess({
            payload: [
              createAssembly('1', 'AAA', '12', '1', 'AAS', '', '', '', '', '', '', '', ''),
              createAssembly('2', 'BBB', '12', '1', 'BBS', '', '', '', '', '', '', '', '')
            ]
          })
        );

        list = await readFirst(facade.assembliesByLibraryId$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
    });

    it('updateAssemblyError$ should return the undefined values', async () => {
        let updateAssembly = await readFirst(facade.updateAssemblyError$);
        let deleteAssembly = await readFirst(facade.deleteAssemblyError$);

        expect(updateAssembly).toBeUndefined();
        expect(deleteAssembly).toBeUndefined();
    });

    it('loadAssembliesByLibraryId should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        facade.loadAssembliesByLibraryId('1');

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssembliesByLibraryId({ payload: '1' }));
    });

    it('addAssembly should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const assembly = createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '', '');
        facade.addAssembly(assembly);

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.addAssembly({ payload: assembly }));
    });

    it('updateAssembly should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const assembly = createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '', '');
        const patch = new JsonPatch();
        facade.updateAssembly(assembly.id, patch);

        expect(mockStore.dispatch).toHaveBeenCalledWith(
          AssembliesActions.updateAssembly({ id: assembly.id, patch: patch })
        );
    });

    it('deleteAssembly should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const assembly = createAssembly('3', 'CCC', '12', '1', 'CCS', '', '', '', '', '', '', '', '');
        facade.deleteAssembly(assembly.id);

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssembly({ payload: assembly.id }));
    });

    it('clearAssembly should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        facade.clearAssembly();

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.clearAssembly());
    });

    it('clearDeletedAssembly should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        facade.clearDeletedAssembly();

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.clearDeletedAssembly());
    });

    it('clearDeletedAssembly should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        facade.clearAssemblyError();

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.clearAssemblyError());
    });

    it('clearAssembly should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        facade.uploadImage(new FormData());

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.uploadImage({ payload: new FormData() }));
    });

    it('downloadImage should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        facade.downloadImage('');

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.downloadImage({ payload: '' }));
    });

    it('deleteImage should dispatch appropriate action', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        facade.deleteImage(new FormData());

        expect(mockStore.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteImage({ payload: new FormData() }));
    });
  });
});
