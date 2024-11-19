import { TestBed } from '@angular/core/testing';
import { Log } from '@hcworkspace/shared/legacy/logger';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';

import { cold, hot } from 'jest-marbles';

import { LoggerConfigService } from '../services/logger-config.service';
import { LoggerService } from '../services/logger.service';
import { AddLog, AddLogError, LoadLogs, LogAdded, LogsLoaded, LogsLoadError } from './logs.actions';
import { LogsEffects } from './logs.effects';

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
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LogsEffects,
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
      jest.spyOn(mockLoggerService, 'getLogs').mockReturnValue(response);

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
      jest.spyOn(mockLoggerService, 'saveLog').mockReturnValue(of(expectedData));

      expect(effects.saveLog$).toBeObservable(hot('-a-|', { a: new LogAdded(expectedData) }));
    });

    it('should dispatch AddLogError action when the service returns an error', () => {
      const action = new AddLog('logType', 'message');
      const error = 'Add log error';
      const outcome = new AddLogError(error);

      actions = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      jest.spyOn(mockLoggerService, 'saveLog').mockReturnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.saveLog$).toBeObservable(expected);
    });
  });
});
