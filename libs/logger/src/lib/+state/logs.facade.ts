
import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { LogsPartialState, Log } from './logs.reducer';
import { logsQuery } from './logs.selectors';
import { LogAdded, AddLog, LoadLogs } from './logs.actions';

@Injectable({
  providedIn: 'root'
})
export class LogsFacade {
  loadedLogs$ = this.store.pipe(select(logsQuery.getLoaded));
  allLogs$ = this.store.pipe(select(logsQuery.getAllLogs));



  constructor(private store: Store<LogsPartialState>) { }

  loadUserLogs() {
    this.store.dispatch(new LoadLogs());
  }

  saveLog(message: string, type = 'info'){
    this.store.dispatch(new AddLog(type, message));
  }

}
