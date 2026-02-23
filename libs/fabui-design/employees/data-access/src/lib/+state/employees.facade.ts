import { Injectable, signal } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Employee } from './employees.models';
import * as EmployeesActions from './employees.actions';
import { employeesQuery } from './employees.selectors';

@Injectable({ providedIn: 'root' })
export class EmployeesFacade {
  public readonly employees$: Observable<Employee[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    this.employees$ = this.store.pipe(select(employeesQuery.getEmployees));
    this.loading$ = this.store.pipe(select(employeesQuery.getLoading));
    this.error$ = this.store.pipe(select(employeesQuery.getError));
  }

  public getEmployees(): void {
    this.store.dispatch(EmployeesActions.getEmployees());
  }

}
