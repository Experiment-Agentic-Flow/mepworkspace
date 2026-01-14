import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromSidebar from './sidebar.reducer';
import { Actions } from '@ngrx/effects';
import * as SidebarActions from './sidebar.actions';
import { sidebarQuery } from './sidebar.selectors';

@Injectable()
export class SidebarFacade {
  toggleSidebar$ = this.store.select(sidebarQuery.getToggleSidebar);
  openThread$ = this.store.select(sidebarQuery.getOpenThread);
  threads$ = this.store.select(sidebarQuery.getThreads);

  constructor(
    protected store: Store<fromSidebar.SidebarPartialState>,
    protected actions$: Actions
  ) {}

  toggleSidebar(toggleSidebar: boolean): void {
    this.store.dispatch(SidebarActions.toggleSidebar({ toggleSidebar }));
  }

  resetToggleSidebar() {
    this.store.dispatch(SidebarActions.resetToggleSidebar());
  }

  openThread(id: string): void {
    this.store.dispatch(SidebarActions.openThread({ id }));
  }

  resetThread(): void {
    this.store.dispatch(SidebarActions.resetThread());
  }

  loadThreads(): void {
    this.store.dispatch(SidebarActions.loadThreads());
  }

  deleteThread(id: string): void {
    this.store.dispatch(SidebarActions.deleteThread({ id }));
  }
}
