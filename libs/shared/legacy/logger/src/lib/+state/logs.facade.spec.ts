import { TestBed } from '@angular/core/testing';
import { LoggerConfig, LoggerConfigService, LogsFacade, LogsState } from '@hcworkspace/shared/legacy/logger';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { LoggerService } from '../services/logger.service';
import { LoadLogs } from './logs.actions';
import { using } from 'jasmine-test-cases';

describe('LogsFacade', () => {
  const initialState: LogsState = {
    list: [],
    loaded: false,
  };

  const loggerConfigService: LoggerConfig = {
    showToasts: true,
    loggerURI: '',
    production: false,
  };

  const loggerService = {
    saveLog() {
      return of({});
    },
    saveShowMessage() {
      return of({});
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({ initialState }),
        LogsFacade,
        { provide: LoggerService, useFactory: () => loggerService },
        { provide: LoggerConfigService, useFactory: () => loggerConfigService },
      ],
    });
  });

  it('should load user logs', () => {
    const store = TestBed.inject(Store);
    const loggerService = TestBed.inject(LoggerService);
    const logsFacade = new LogsFacade(store, loggerService);

    const dispatchSpy = spyOn(store, 'dispatch');
    logsFacade.loadUserLogs();
    expect(dispatchSpy).toHaveBeenCalledWith(new LoadLogs());
  });

  using.cases([undefined], ['info']).it('should call logger service to save the log', (type) => {
    const store = TestBed.inject(Store);
    const loggerService = TestBed.inject(LoggerService);
    const saveLogSpy = spyOn(loggerService, 'saveLog');
    const logsFacade = new LogsFacade(store, loggerService);

    logsFacade.saveLog('message', type);

    expect(saveLogSpy).toHaveBeenCalledWith('info', 'message');
  });

  it('should call logger service to save the log with success', () => {
    const store = TestBed.inject(Store);
    const loggerService = TestBed.inject(LoggerService);
    const saveShowMessageSpy = spyOn(loggerService, 'saveShowMessage');
    const logsFacade = new LogsFacade(store, loggerService);

    logsFacade.saveLogSuccess('message', 'type');

    expect(saveShowMessageSpy).toHaveBeenCalledWith('type', 'message');
  });
});
