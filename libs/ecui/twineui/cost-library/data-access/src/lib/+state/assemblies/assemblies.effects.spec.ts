import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';

import { AssembliesEffects } from './assemblies.effects';
import * as AssembliesActions from './assemblies.actions';
import { HttpClientModule } from '@angular/common/http';
import { CostLibraryAssemblyService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '../../config/cost-library.config';
import { hot, cold } from 'jasmine-marbles';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

describe('AssembliesEffects', () => {
  let actions: Observable<any>;
  let effects: AssembliesEffects;

  const assemblyServiceStub = <any>{
    getAssemblies() {
      return of([]);
    },
    add() {
      return of();
    },
    update() {
      return of();
    },
    delete() {
      return of();
    },
    uploadImage() {
      return of();
    },
    downloadImage() {
      return of(new ArrayBuffer(1));
    },
    deleteImage() {
      return of(true);
    },
  };

  const costLibraryServiceStub = <any>{
    getCostLibraryAssemblies() {
      return of([]);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot()],
      providers: [
        AssembliesEffects,
        DataPersistence,
        provideMockActions(() => actions),
        provideMockStore(),
        { provide: CostLibraryConfig, useFactory: () => config },
        { provide: CostLibraryAssemblyService, useFactory: () => assemblyServiceStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
      ],
    });

    effects = TestBed.inject(AssembliesEffects);
  });

  describe('loadAssemblies$', () => {
    it('should load all assemblies', () => {
      spyOn(assemblyServiceStub, 'getAssemblies').and.returnValue(of([]) as any);

      actions = hot('-a-|', { a: AssembliesActions.loadAssemblies() });
      const expected = hot('-a-|', { a: AssembliesActions.loadAssembliesSuccess({ payload: [] }) });

      expect(effects.loadAssemblies$).toBeObservable(expected);
    });

    it('should emit an appropriate action error', () => {
      const response = cold('#', null, 'Expected error');
      spyOn(assemblyServiceStub, 'getAssemblies').and.returnValue(response as any);

      actions = hot('-a-|', { a: AssembliesActions.loadAssemblies() });

      const expected = hot('-a-|', { a: AssembliesActions.loadAssembliesFailure({ error: 'Expected error' }) });

      expect(effects.loadAssemblies$).toBeObservable(expected);
    });
  });

  describe('loadAssembliesByLibraryId$', () => {
    it('should load all assemblies by library Id', () => {
      spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').and.returnValue(of([]) as any);

      actions = hot('-a-|', { a: AssembliesActions.loadAssembliesByLibraryId({ payload: '1' }) });
      const expected = hot('-a-|', { a: AssembliesActions.loadAssembliesByLibraryIdSuccess({ payload: [] }) });

      expect(effects.loadAssembliesByLibraryId$).toBeObservable(expected);
    });

    it('should emit an appropriate action error', () => {
      const response = cold('#', null, 'Expected error');
      spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').and.returnValue(response as any);

      actions = hot('-a-|', { a: AssembliesActions.loadAssembliesByLibraryId({ payload: '1' }) });

      const expected = hot('-a-|', {
        a: AssembliesActions.loadAssembliesByLibraryIdFailure({ error: 'Expected error' }),
      });

      expect(effects.loadAssembliesByLibraryId$).toBeObservable(expected);
    });
  });

  describe('addAssembly$', () => {
    it('should add assembly', () => {
      const assembly = new AssemblyDto();
      spyOn(assemblyServiceStub, 'add').and.returnValue(of(assembly) as any);

      actions = hot('-a-|', { a: AssembliesActions.addAssembly({ payload: assembly }) });
      expect(effects.addAssembly$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblySuccess({ payload: assembly }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const assembly = new AssemblyDto();
      const response = cold('#', null, 'Error');
      spyOn(assemblyServiceStub, 'add').and.returnValue(response as any);

      actions = hot('-a-|', { a: AssembliesActions.addAssembly({ payload: assembly }) });
      expect(effects.addAssembly$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.addAssemblyFailure({ error: 'Error' }) })
      );
    });
  });

  describe('updateAssembly$', () => {
    it('should update assembly', () => {
      const assembly = new AssemblyDto();
      assembly.id = '1';
      const patch = new JsonPatch();
      spyOn(assemblyServiceStub, 'update').and.returnValue(of(assembly) as any);

      actions = hot('-a-|', { a: AssembliesActions.updateAssembly({ id: '1', patch: patch }) });
      expect(effects.updateAssembly$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.updateAssemblySuccess({ payload: assembly }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const patch = new JsonPatch();
      const response = cold('#', null, 'Error');
      spyOn(assemblyServiceStub, 'update').and.returnValue(response as any);

      actions = hot('-a-|', { a: AssembliesActions.updateAssembly({ id: '1', patch: patch }) });
      expect(effects.updateAssembly$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.updateAssemblyFailure({ error: 'Error' }) })
      );
    });
  });

  describe('deleteAssembly$', () => {
    it('should delete assembly', () => {
      const assembly = new AssemblyDto();
      assembly.id = '1';
      spyOn(assemblyServiceStub, 'delete').and.returnValue(of(assembly) as any);

      actions = hot('-a-|', { a: AssembliesActions.deleteAssembly({ payload: '1' }) });
      expect(effects.deleteAssembly$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.deleteAssemblySuccess({ payload: '1' }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const assembly = new AssemblyDto();
      assembly.id = '1';
      const response = cold('#', null, 'Error');
      spyOn(assemblyServiceStub, 'delete').and.returnValue(response as any);

      actions = hot('-a-|', { a: AssembliesActions.deleteAssembly({ payload: '1' }) });
      expect(effects.deleteAssembly$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.deleteAssemblyFailure({ error: 'Error' }) })
      );
    });
  });

  describe('uploadImage$', () => {
    it('should upload Image', () => {
      spyOn(assemblyServiceStub, 'uploadImage').and.returnValue(of('') as any);

      actions = hot('-a-|', { a: AssembliesActions.uploadImage({ payload: new FormData() }) });
      expect(effects.uploadImage$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.uploadImageSuccess({ payload: '' }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const response = cold('#', null, 'Error');
      spyOn(assemblyServiceStub, 'uploadImage').and.returnValue(response as any);

      actions = hot('-a-|', { a: AssembliesActions.uploadImage({ payload: new FormData() }) });
      expect(effects.uploadImage$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.uploadImageFailure({ error: 'Error' }) })
      );
    });
  });

  describe('downloadImage$', () => {
    it('should download Image', () => {
      spyOn(assemblyServiceStub, 'downloadImage').and.returnValue(of(new ArrayBuffer(1)) as any);

      actions = hot('-a-|', { a: AssembliesActions.downloadImage({ payload: '' }) });
      expect(effects.downloadImage$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.downloadImageSuccess({ payload: new ArrayBuffer(1) }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const response = cold('#', null, 'Error');
      spyOn(assemblyServiceStub, 'downloadImage').and.returnValue(response as any);

      actions = hot('-a-|', { a: AssembliesActions.downloadImage({ payload: '' }) });
      expect(effects.downloadImage$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.downloadImageFailure({ error: 'Error' }) })
      );
    });
  });

  describe('deleteImage$', () => {
    it('should delete Image', () => {
      spyOn(assemblyServiceStub, 'deleteImage').and.returnValue(of(true) as any);

      actions = hot('-a-|', { a: AssembliesActions.deleteImage({ payload: new FormData() }) });
      expect(effects.deleteImage$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.deleteImageSuccess({ payload: true }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const response = cold('#', null, 'Error');
      spyOn(assemblyServiceStub, 'deleteImage').and.returnValue(response as any);

      actions = hot('-a-|', { a: AssembliesActions.deleteImage({ payload: new FormData() }) });
      expect(effects.deleteImage$).toBeObservable(
        hot('-a-|', { a: AssembliesActions.deleteImageFailure({ error: 'Error' }) })
      );
    });
  });
});
