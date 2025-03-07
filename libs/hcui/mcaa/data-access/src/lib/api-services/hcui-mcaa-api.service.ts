import { HcuiMcaaApi } from "@hcworkspace/hcui/mcaa/api";
import { Store } from "@ngrx/store";
import { mcaaQuery } from "../+state/mcaa.selectors";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root',
})
export class HcuiMcaaApiService implements HcuiMcaaApi {
  mcaaAuthDetails = this.store.selectSignal(mcaaQuery.getMcaaAuthDetails);

  constructor(private store: Store) { }
}
