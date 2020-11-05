import { TestBed, async } from '@angular/core/testing';
import { Log } from '@hcworkspace/logger';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { LogsEffects } from './logs.effects';
import { AddLog, LoadLogs, LogAdded, LogsLoaded } from './logs.actions';
import { LoggerService } from '../services/logger.service';
import { LoggerConfigService } from '../services/logger-config.service';

describe('LogsEffects', () => {
  let actions: Observable<any>;
  let effects: LogsEffects;

  let mockLoggerService = {
    getLogs() {return of([])},
    saveLog() { return of({})}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [LogsEffects, DataPersistence, provideMockActions(() => actions),
        {provide: LoggerService, useFactory: () => mockLoggerService },
        { provide: LoggerConfigService, useValue: {}}
      ]
    });

    effects = TestBed.inject(LogsEffects);
  });

  describe('loadLogs$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadLogs() });
      expect(effects.loadLogs$).toBeObservable(hot('-a-|', { a: new LogsLoaded([]) }));
    });
  });

  describe('saveLog$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new AddLog('logType', 'message') });

      const expectedData: Log = {
        id: 'logType'+Date.now(),
        type: 'logType',
        message: 'logType' + ': ' + 'message',
        occured: new Date()
      };
      const mockLoggerService = TestBed.inject(LoggerService);
      const saveLogSpy = spyOn(mockLoggerService, 'saveLog').and.returnValue(of(expectedData));

      expect(effects.saveLog$).toBeObservable(hot('-a-|', { a: new LogAdded(expectedData) }));
    })
  })
});
