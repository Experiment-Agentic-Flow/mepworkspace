import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { UnittypesEffects } from './unittypes.effects';
import { LoadUnittypes, UnittypesLoaded, UnittypesLoadError } from './unittypes.actions';
import { UnitTypeService } from '../../units/service/unittype.service';
import { UnitTypeDto } from 'libs/twine-persist/src/lib/units/models/dto/unittype';
import { HttpClientModule } from '@angular/common/http';

describe('UnittypesEffects', () => {
  let actions: Observable<any>;
  let effects: UnittypesEffects;

  beforeEach(() => {
    const serviceStub: UnitTypeService = <any>{
      getUnitTypes() { }
    }

    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [UnittypesEffects, DataPersistence, provideMockActions(() => actions),
        { provide: UnitTypeService, useFactory: () => serviceStub }]
    });

    effects = TestBed.get(UnittypesEffects);
  });

  describe('loadUnittypes$', () => {
    it('should work', () => {
      let unitTypes = [new UnitTypeDto('1', 'count'), new UnitTypeDto('1', 'custom')];
      const serviceStub = TestBed.get(UnitTypeService);
      spyOn(serviceStub, 'getUnitTypes').and.returnValue(of(unitTypes));

      actions = hot('-a-|', { a: new LoadUnittypes() });
      let result = [unitTypes[0]];
      expect(effects.loadUnittypes$).toBeObservable(hot('-a-|', { a: new UnittypesLoaded(result) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(UnitTypeService);
      const response = cold("#", null, 'error')
      spyOn(serviceStub, 'getUnitTypes').and.returnValue(response);

      actions = hot('-a-|', { a: new LoadUnittypes() });
      expect(effects.loadUnittypes$).toBeObservable(hot('-a-|', { a: new UnittypesLoadError('error') }));
    });
  });
});
