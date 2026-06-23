import { Injectable } from "@angular/core";
import { HideModal, ShowModal } from "./shared.actions";
import { SharedState } from "./shared.reducer";
import { Store } from "@ngrx/store";
import { sharedQuery } from "./shared.selector";

@Injectable({
  providedIn: 'root',
})
export class SharedFacade {
  showModal$ = this.store.select(sharedQuery.getShowModal);

  constructor(private store: Store<{ state: SharedState }>) {}

  showModal() {
    this.store.dispatch(new ShowModal());
  }

  hideModal() {
    this.store.dispatch(new HideModal());
  }
}