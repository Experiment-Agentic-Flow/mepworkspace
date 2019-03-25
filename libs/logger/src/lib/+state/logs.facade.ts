
import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { LogsPartialState, Log } from './logs.reducer';
import { logsQuery } from './logs.selectors';
import { LogAdded } from './logs.actions';

@Injectable({
  providedIn: 'root'
})
export class LogsFacade {
  loadedLogs$ = this.store.pipe(select(logsQuery.getLoaded));
  allLogs$ = this.store.pipe(select(logsQuery.getAllLogs));



  constructor(private store: Store<LogsPartialState>) { }

  saveLog(log: Log){
    this.store.dispatch(new LogAdded(log));
  }

}
