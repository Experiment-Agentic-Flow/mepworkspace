import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { LogsEffects } from './logs.effects';
import { LoadLogs, LogsLoaded } from './logs.actions';
import { LoggerService } from '../services/logger.service';
import { LoggerConfigService } from '../services/logger-config.service';

describe('LogsEffects', () => {
  let actions: Observable<any>;
  let effects: LogsEffects;

  let mockLoggerService = {
    getLogs() {return of([])}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [LogsEffects, DataPersistence, provideMockActions(() => actions),
        {provide: LoggerService, useFactory: () => mockLoggerService },
        { provide: LoggerConfigService, useValue: {}}
      ]
    });

    effects = TestBed.get(LogsEffects);
  });

  describe('loadLogs$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadLogs() });
      expect(effects.loadLogs$).toBeObservable(hot('-a-|', { a: new LogsLoaded([]) }));
    });
  });
});
