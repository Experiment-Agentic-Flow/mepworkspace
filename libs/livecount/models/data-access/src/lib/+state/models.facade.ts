import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { StateService } from "../application-services/state.service";
import { LoadModels } from "./models.actions";

@Injectable({
    providedIn: 'root',
  })
export class ModelsFacade{
    constructor(
    private store: Store<any>,
    private stateService: StateService

    ){}

    loadAll(estimateId:string) {
        this.store.dispatch(new LoadModels(estimateId));
      }
}