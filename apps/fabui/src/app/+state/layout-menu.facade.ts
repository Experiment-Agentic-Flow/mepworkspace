import { Injectable, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import * as LayoutMenuActions from './layout-menu.actions';

@Injectable({ providedIn: 'root' })
export class LayoutMenuFacade {
  isSideBarVisible = signal<boolean>(false);

  private readonly store = inject(Store);

  setLayoutMenuVisibility(isVisible: boolean): void {
    this.isSideBarVisible.set(isVisible);
    this.store.dispatch(LayoutMenuActions.fabSetLayoutMenuVisibility({ isVisible }));
  }
}
