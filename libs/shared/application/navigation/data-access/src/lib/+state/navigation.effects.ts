import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import { NavigationSidebarPersistenceService } from '../services/navigation-sidebar-persistence.service';
import * as NavigationActions from './navigation.actions';

@Injectable()
export class NavigationEffects {
  private readonly actions$ = inject(Actions);
  private readonly navigationSidebarPersistenceService = inject(NavigationSidebarPersistenceService);

  /**
   * Effect to persist sidebar state to local storage when it changes
   */
  persistSidebarState$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(NavigationActions.setIsSidebarExpanded),
        tap((action) => {
          this.navigationSidebarPersistenceService.saveSidebarState({
            isSidebarExpanded: action.isSidebarExpanded,
            isSidebarExpandedOverride: action.isSidebarExpanded,
          });
        })
      ),
    { dispatch: false }
  );
}
