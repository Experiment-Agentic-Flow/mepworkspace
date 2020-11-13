import { TestBed } from '@angular/core/testing';
import { LoggerConfig, LoggerConfigService, LogsFacade, LogsState} from '@hcworkspace/logger';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { LoggerService } from '../services/logger.service';
import { LoadLogs } from './logs.actions';

describe('LogsFacade', () =>{

  const initialState: LogsState = {
    list: [],
    loaded: false
  };

  const loggerConfigService: LoggerConfig = {
    showToasts: true,
    loggerURI: '',
    production: false
  };

  const loggerService = {};
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers:[
        provideMockStore({ initialState }),
        LogsFacade,
        { provide: LoggerService, useValue: () => loggerService },
        { provide: LoggerConfigService, useFactory: () => loggerConfigService },
      ]
    })
  });

  describe('loadUserLogs', () => {
    it('should load user logs', ()=>{
      const store = TestBed.inject(Store);
      const loggerService = TestBed.inject(LoggerService);
      const logsFacade = new LogsFacade(store, loggerService);

      const dispatchSpy = spyOn(store, 'dispatch');
      logsFacade.loadUserLogs();
      expect(dispatchSpy).toHaveBeenCalledWith(new LoadLogs())
    })
  });
});
