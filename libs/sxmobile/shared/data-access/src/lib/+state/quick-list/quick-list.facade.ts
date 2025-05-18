import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProjects from './quick-list.reducer';
import { Actions, ofType } from '@ngrx/effects';
import { quickListQuery } from './quick-list.selectors';
import * as QuickListActions from './quick-list.actions';
import { ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { CreateRequisitionRequest } from '@hcworkspace/sxmobile/shared/model';

@Injectable()
export class SxmobileQuickListFacade {
  getQuickLists$ = this.store.select(quickListQuery.getQuickLists);
  getActiveQuickList$ = this.store.select(quickListQuery.getActiveQuickList);
  isSubmitRequisitionSuccess$ = this.actions$.pipe(ofType(QuickListActions.submitQuickListSuccess));
  isSubmitRequisitionFailure$ = this.actions$.pipe(ofType(QuickListActions.submitQuickListFailure));

  constructor(
    protected store: Store<fromProjects.QuickListPartialState>,
    protected actions$: Actions
  ) {}
  
  setActiveQuickList(activeQuickList: string): void {
    this.store.dispatch(QuickListActions.setActiveQuickList({ activeQuickList }));
  }

  resetActiveQuickList(): void {
    this.store.dispatch(QuickListActions.resetActiveQuickList());
  }

  addToQuickList(projectId: string, productItem: ProductItem) {
    this.store.dispatch(QuickListActions.addToQuickList({ projectId, productItem }));
  }

  removeFromQuickList(projectId: string, productId: string) {
    this.store.dispatch(QuickListActions.removeFromQuickList({ projectId, productId }));
  }

  changeProductQuantity(projectId: string, productId: string, quantity: number) {
    this.store.dispatch(QuickListActions.changeProductQuantity({ projectId, productId, quantity }));
  }

  addQuickListItemComment(projectId: string, productItem: ProductItem, comment: string) {
    this.store.dispatch(QuickListActions.addQuickListItemComment({ projectId, productItem, comment }));
  }

  updateQuickListComment(projectId: string, comment: string) {
    this.store.dispatch(QuickListActions.updateQuickListComment({ projectId, comment }));
  }

  removeQuickListItemComment(projectId: string, productItem: ProductItem) {
    this.store.dispatch(QuickListActions.removeQuickListItemComment({ projectId, productItem }));
  }

  updateQuickListDate(projectId: string, date: number) {
    this.store.dispatch(QuickListActions.updateQuickListDate({ projectId, date }));
  }

  updateQuickListDeliveryAddress(projectId: string, address: string) {
    this.store.dispatch(QuickListActions.updateQuickListDeliveryAddress({ projectId, address }));
  }

  submitQuickList(requisitionPayload: CreateRequisitionRequest) {
    this.store.dispatch(QuickListActions.submitQuickList({ requisitionPayload }));
  }

  updateCustomQuickListItemDescription(projectId: string, productItem: ProductItem, description: string) {
    this.store.dispatch(QuickListActions.updateCustomQuickListItemDescription({ projectId, productItem, description }));
  }

  updateRequisitionName(projectId: string, name: string) {
    this.store.dispatch(QuickListActions.updateRequisitionName({ projectId, name }));
  }
}
