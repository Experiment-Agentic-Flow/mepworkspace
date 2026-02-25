import { inject, Injectable } from '@angular/core';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { CreateTypicalRequest, TypicalDefinition } from '@hcworkspace/hcui/takeoff/typicals/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { TypicalsPartialState } from './typicals.reducer';
import { typicalsQuery } from './typicals.selectors';

@Injectable({
  providedIn: 'root',
})
export class TypicalsFacade {
  private readonly store = inject(Store<TypicalsPartialState>);
  private readonly actions$ = inject(Actions);

  isTypicalSuccessfullyCreated$ = this.store.select(typicalsQuery.getIsTypicalSuccessfullyCreated);
  isTypicalSuccessfullyUpdated$ = this.store.select(typicalsQuery.getIsTypicalSuccessfullyUpdated);
  itemsSuccesfullyAddedToTypical$ = this.store.select(typicalsQuery.getItemsSuccesfullyAddedToTypical);
  isExistingTypical$ = this.store.select(typicalsQuery.getIsExistingTypical);
  typicalDefinition$ = this.store.select(typicalsQuery.getTypicalDefinition);
  isErrorOnTypical$ = this.store.select(typicalsQuery.getIsErrorOnTypical);
  editTypicalSuccess$ = this.actions$.pipe(ofType(TakeoffOrchestratorEvents.editTypicalSuccess));
  addItemsToTypicalSuccess$ = this.actions$.pipe(ofType(TypicalsActions.addItemsToTypicalSuccess));

  createTypical(typicalData: CreateTypicalRequest) {
    this.store.dispatch(TypicalsActions.createTypical({ typicalData }));
  }

  editTypical(
    typicalData: TypicalDefinition,
    deletedLineItemIdsWithLinkedAnnotations: string[],
    annotationGroupIdsToDelete: string[],
    estimateId: string
  ) {
    this.store.dispatch(
      TypicalsActions.editTypical({
        typicalData,
        deletedLineItemIdsWithLinkedAnnotations,
        annotationGroupIdsToDelete,
        estimateId,
      })
    );
  }

  resetTypical() {
    this.store.dispatch(TypicalsActions.resetTypical());
  }

  isExistingTypical(typicalData: { estimateId: string; name: string }) {
    this.store.dispatch(TypicalsActions.checkIsExistingTypical({ typicalData }));
  }

  addItemsToTypical(typicalHeaderId: string, typicalDefinitionIds: string[]) {
    this.store.dispatch(TypicalsActions.addItemsToTypical({ typicalInfo: { typicalHeaderId, typicalDefinitionIds } }));
  }

  getTypicalDefinition(estimateId: string, typicalHeaderId: string) {
    this.store.dispatch(TypicalsActions.getTypicalDefinition({ estimateId, typicalHeaderId }));
  }
}
