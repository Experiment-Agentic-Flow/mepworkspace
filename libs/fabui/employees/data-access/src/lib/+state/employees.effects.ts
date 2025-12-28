import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as EmployeesActions from './employees.actions';
import { EmployeesService } from '../services/employees.services';

@Injectable()
export class EmployeesEffects {

  getEmployees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeesActions.getEmployees),
      mergeMap(() =>
        this.employeesService.getEmployees().pipe(
          map((employees) => EmployeesActions.getEmployeesSuccess({ employees })),
          catchError((error) => of(EmployeesActions.getEmployeesFailure({ error })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private employeesService: EmployeesService
  ) {}
}
