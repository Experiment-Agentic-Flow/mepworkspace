import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { LabEqTradesPartialState } from './labeqtrades.reducer';
import { LabEqTradesQuery } from './labeqtrades.selectors';
import { LoadLabEqTrades, CreateLabEqTrade, LabEqTradeUpdate, LabEqTradeDelete, DuplicateLabEqTrade, RestoreLabEqTrade, ClearLabEqTradeUpdateError, LabEqTradeHardDelete, ClearRestoredLabEqTrade, ClearDeletedLabEqTrade, ClearLabEqTrade, ClearDuplicatedLabEqTrade, ClearCreatedLabEqTrade, ClearUpdatedLabEqTrade } from './labeqtrades.actions';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { of } from "rxjs";

@Injectable()
export class LabEqTradesFacade {
  loaded$ = this.store.pipe(select(LabEqTradesQuery.getLoaded));
  allLabEqTrades$ = this.store.pipe(select(LabEqTradesQuery.getAllLabEqTrades));
  error$ = this.store.pipe(select(LabEqTradesQuery.getError));
  getCreated$ = this.store.pipe(select(LabEqTradesQuery.getCreated));
  createdId$ = this.store.pipe(select(LabEqTradesQuery.getCreatedId));
  getUpdated$ = this.store.pipe(select(LabEqTradesQuery.getUpdated));
  updateError$ = this.store.pipe(select(LabEqTradesQuery.getUpdatedError));
  duplicatedLabEqTradeId$ = this.store.pipe(select(LabEqTradesQuery.getDuplicatedLabEqTradeId));
  getDuplicatedLabEqTrade$ = this.store.pipe(select(LabEqTradesQuery.getDuplicatedLabEqTrade));
  restoredLabEqTradeId$ = this.store.pipe(select(LabEqTradesQuery.getRestoredLabEqTradeId));
  restoredLabEqTrade$ = this.store.pipe(select(LabEqTradesQuery.getRestoredLabEqTrade));
  deletedLabEqTrade$ = this.store.pipe(select(LabEqTradesQuery.getDeletedLabEqTrade));

  constructor(private store: Store<LabEqTradesPartialState>) { }

  loadAllLabEqTrades(databaseId: string) {
    this.store.dispatch(new LoadLabEqTrades(databaseId));
  }

  createLabEqTrade(LabEqTrade: LabEqTradeDto) {
    this.store.dispatch(new CreateLabEqTrade(LabEqTrade));
  }

  // Reducer needs dto to merge updated w/ existing ones
  updateLabEqTrade(dto: LabEqTradeDto, patch: JsonPatch) {
    this.store.dispatch(new LabEqTradeUpdate(dto, patch));
  }

  deleteLabEqTrade(id: string) {
    this.store.dispatch(new LabEqTradeDelete(id))
  }

  duplicateLabEqTrade(id: string) {
    this.store.dispatch(new DuplicateLabEqTrade(id));
  }

  restoreLabEqTrade(id: string) {
    this.store.dispatch(new RestoreLabEqTrade(id));
  }

  clearLabEqTradeUpdateError() {
    this.store.dispatch(new ClearLabEqTradeUpdateError());
  }

  hardDeleteLabEqTrade(id: string) {
    this.store.dispatch(new LabEqTradeHardDelete(id));
  }

  clearRestoredLabEqTrade() {
    this.store.dispatch(new ClearRestoredLabEqTrade());
  }

  clearDeletedLabEqTrade() {
    this.store.dispatch(new ClearDeletedLabEqTrade());
  }

  clearLabEqTrade() {
    this.store.dispatch(new ClearLabEqTrade());
  }

  clearDuplicatedLabEqTrade() {
    this.store.dispatch(new ClearDuplicatedLabEqTrade());
  }

  clearCreatedLabEqTrade(){
    this.store.dispatch(new ClearCreatedLabEqTrade());
  }

  clearUpdatedLabEqTrade(){
    this.store.dispatch(new ClearUpdatedLabEqTrade());
  }

}

// export class stub {

//   allLabEqTrades$() {
//       return of([]);
//   }
//   loaded$() {
//       return of(true);
//   }
//     get error$() {
//       return of({});
//     },      
//     get restoredLabEqTrades$() {
//       return of(undefined);
//     },
//     get deletedLabEqTrade$() {
//       return of(undefined);
//     },
//     get duplicatedLabEqTradesId$() {
//       return of("");
//     },
//     get updateError$() {
//       return of(undefined);
//     },
//     get createdId$() {
//       return of(undefined);
//     },
//     get getCreated$() {
//       return of(undefined);
//     },
//     get getUpdated$() {
//       return of(undefined);
//     },
//     get getDuplicatedLabEqTrades$() {
//       return of(undefined);
//     },
//     get restoredLabEqTradeId$() {
//       return of(undefined);
//     },
//     createLabEqTrade: (LabEqTrade: LabEqTradeDto) => {},
//     updateLabEqTrade: () => {},
//     loadAllLabEqTrades: () => {},
//     clearDeletedLabEqTrade: () => {},
//     clearRestoredLabEqTrade: () => {},
//     clearLabEqTrade: () => {},
//     deleteLabEqTrade: () => {},
//     duplicateLabEqTrade: () => {},
//     restoreLabEqTrade: () => {},
//     clearDuplicatedLabEqTrade: () => {},
//     clearCreatedLabEqTrades: () => {}
//   };

// }
