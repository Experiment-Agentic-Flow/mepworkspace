import { TestBed, waitForAsync } from '@angular/core/testing';
import { Log } from '@hcworkspace/shared/legacy/logger';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { cold, hot } from 'jasmine-marbles';

import { LogsEffects } from './logs.effects';
import { AddLog, AddLogError, LoadLogs, LogAdded, LogsLoaded, LogsLoadError } from './logs.actions';
import { LoggerService } from '../services/logger.service';
import { LoggerConfigService } from '../services/logger-config.service';

describe('LogsEffects', () => {
  let actions: Observable<any>;
  let effects: LogsEffects;

  let mockLoggerService = {
    getLogs() {
      return of([]);
    },
    saveLog() {
      return of({});
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LogsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: LoggerService, useFactory: () => mockLoggerService },
        { provide: LoggerConfigService, useValue: {} },
      ],
    });

    effects = TestBed.inject(LogsEffects);
  });

  describe('loadLogs$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadLogs() });

      expect(effects.loadLogs$).toBeObservable(hot('-a-|', { a: new LogsLoaded([]) }));
    });

    it('should dispatch LogsLoadError action when the service returns an error', () => {
      const action = new LoadLogs();
      const error = 'Logs load error';
      const outcome = new LogsLoadError(error);

      actions = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      spyOn(mockLoggerService, 'getLogs').and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadLogs$).toBeObservable(expected);
    });
  });

  describe('saveLog$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new AddLog('logType', 'message') });

      const expectedData: Log = {
        id: 'logType' + Date.now(),
        type: 'logType',
        message: 'logType' + ': ' + 'message',
        occured: new Date(),
      };
      const mockLoggerService = TestBed.inject(LoggerService);
      spyOn(mockLoggerService, 'saveLog').and.returnValue(of(expectedData));

      expect(effects.saveLog$).toBeObservable(hot('-a-|', { a: new LogAdded(expectedData) }));
    });

    it('should dispatch AddLogError action when the service returns an error', () => {
      const action = new AddLog('logType', 'message');
      const error = 'Add log error';
      const outcome = new AddLogError(error);

      actions = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      spyOn(mockLoggerService, 'saveLog').and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.saveLog$).toBeObservable(expected);
    });
  });
});
