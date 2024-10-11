import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { ReportsPartialState } from './reports.reducer';

@Injectable({
  providedIn: 'root',
})
export class ReportsFacade {
  constructor(private store: Store<ReportsPartialState>, private actions$: Actions) {
  }
}
