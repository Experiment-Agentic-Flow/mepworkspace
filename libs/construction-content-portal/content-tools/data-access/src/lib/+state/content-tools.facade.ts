import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ContentToolsActions from './content-tools.actions';
import * as ContentToolsSelectors from './content-tools.selectors';
import { EditComponentDetailsModel } from '@hcworkspace/construction-content-portal/content-tools/model';


@Injectable({ providedIn: 'root' })
export class ContentToolsFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  // constructor() {}
  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  isRowClicked$ = this.store.select(ContentToolsSelectors.isRowClicked);
  constructor(private readonly store: Store) {}

  rowClicked = (EditComponentDetails : EditComponentDetailsModel) => this.store.dispatch(ContentToolsActions.handleRowClickEditComponent({EditComponentDetails}));

}
