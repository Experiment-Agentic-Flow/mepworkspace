import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { UnitsystemsEffects } from './unitsystems.effects';
import { LoadUnitsystems, UnitsystemsLoaded, UnitsystemsLoadError } from './unitsystems.actions';
import { UnitSystemDto } from 'libs/twine-persist/src/lib/units/models/dto/unitsystem';
import { UnitSystemService } from '../../units/service/unitsystem.service';
import { cold } from 'jasmine-marbles';
import { HttpClientModule } from '@angular/common/http';

describe('UnitsystemsEffects', () => {
  let actions: Observable<any>;
  let effects: UnitsystemsEffects;

  beforeEach(() => {
    const serviceStub: UnitSystemService = <any>{
      getUnitSystems() { }
    }

    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [UnitsystemsEffects, DataPersistence, provideMockActions(() => actions),
        { provide: UnitSystemService, useFactory: () => serviceStub }]
    });

    effects = TestBed.get(UnitsystemsEffects);
  });

  describe('loadUnitsystems$', () => {
    it('should work', () => {
      let unitSystems = [new UnitSystemDto('1', 'US Customery'), new UnitSystemDto('2', 'Metric')];
      const serviceStub = TestBed.get(UnitSystemService);
      spyOn(serviceStub, 'getUnitSystems').and.returnValue(of(unitSystems));

      actions = hot('-a-|', { a: new LoadUnitsystems() });
      expect(effects.loadUnitsystems$).toBeObservable(hot('-a-|', { a: new UnitsystemsLoaded(unitSystems) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(UnitSystemService);
      const response = cold("#", null, 'error')
      spyOn(serviceStub, 'getUnitSystems').and.returnValue(response);

      actions = hot('-a-|', { a: new LoadUnitsystems() });
      expect(effects.loadUnitsystems$).toBeObservable(hot('-a-|', { a: new UnitsystemsLoadError('error') }));
    });
  });
});
