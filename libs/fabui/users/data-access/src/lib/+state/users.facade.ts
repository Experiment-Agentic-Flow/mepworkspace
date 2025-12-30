import { Injectable, signal } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { User } from './users.models';
import * as UsersActions from './users.actions';
import { usersQuery } from './users.selectors';

@Injectable({ providedIn: 'root' })
export class UsersFacade {
  public readonly users$: Observable<User[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    this.users$ = this.store.pipe(select(usersQuery.getUsers));
    this.loading$ = this.store.pipe(select(usersQuery.getLoading));
    this.error$ = this.store.pipe(select(usersQuery.getError));
  }

  public getUsers(): void {
    this.store.dispatch(UsersActions.getUsers());
  }

}
