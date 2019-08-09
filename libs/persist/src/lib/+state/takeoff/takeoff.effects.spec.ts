import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { TakeoffEffects } from './takeoff.effects';
import { LoadTakeoff, TakeoffLoaded } from './takeoff.actions';
import { PersistConfigService } from '../../config/services/persist-config.service';

import { TakeoffService } from './services/takeoff.service';
import { TakeoffDataModel } from './models/takeoff-model';
import { LogsFacade } from '@hcworkspace/logger';

describe('TakeoffEffects', () => {
  let actions: Observable<any>;
  let effects: TakeoffEffects;

  const mockTakeoffService = jasmine.createSpyObj('TakeoffService',['getAllTakeoffByDrawingId'] );
  mockTakeoffService.getAllTakeoffByDrawingId.and.returnValue(of(new Array<TakeoffDataModel>()) );

  beforeEach(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        TakeoffEffects,
        DataPersistence,
        {provide: PersistConfigService, useValue: {}},
        {provide: TakeoffService, useValue: mockTakeoffService },
        { provide: LogsFacade, useFactory: () => logsFacade},
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(TakeoffEffects);
  });

  describe('loadTakeoff$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadTakeoff('abc') });
      expect(effects.loadTakeoff$).toBeObservable(
        hot('-a-|', { a: new TakeoffLoaded([]) })
      );
    });
  });
});
