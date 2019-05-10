import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { CostLibrariesEffects } from './costlibraries.effects';
import { LoadCostLibraries, CostLibrariesLoaded, CostLibrariesLoadError } from './costlibraries.actions';
import { CostLibraryService } from '../../costlibraries/services/costlibrary.service';

describe(CostLibrariesEffects.name, () => {
  let actions: Observable<any>;
  let effects: CostLibrariesEffects;

  describe('loadCostlibraries$', () => {
    beforeEach(() => {
      const serviceStub: CostLibraryService = <any> {
        getCostLibraries() {}
      }
  
      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useFactory: () => serviceStub },]
      });
  
      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should emit an error action when there has been error retrieving cost libraries', () => {
      const serviceStub = TestBed.get(CostLibraryService);

      const response = cold('#', null, 'Expected error');
      spyOn(serviceStub, 'getCostLibraries').and.returnValue(response);
     
      actions = hot('-a', { a: new LoadCostLibraries() });
      expect(effects.loadCostlibraries$).toBeObservable(hot('-a', { a: new CostLibrariesLoadError('Expected error') }));
    });
  });

  describe('loadCostlibraries$', () => {
    beforeEach(() => {
      const serviceStub = jasmine.createSpyObj('CostLibraryService', ['getCostLibraries']);
      serviceStub.getCostLibraries.and.returnValue( of( [] ));
  
      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
        providers: [CostLibrariesEffects, DataPersistence, provideMockActions(() => actions), { provide: CostLibraryService, useValue: serviceStub }]
      });
  
      effects = TestBed.get(CostLibrariesEffects);
    });

    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCostLibraries() });
      expect(effects.loadCostlibraries$).toBeObservable(hot('-a-|', { a: new CostLibrariesLoaded([]) }));
    });
  });
});