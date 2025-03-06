import { HcuiMcaaApi } from "@hcworkspace/hcui/mcaa/api";
import { Store } from "@ngrx/store";
import { mcaaQuery } from "../+state/mcaa.selectors";
import { toSignal } from "@angular/core/rxjs-interop";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root',
})
export class HcuiMcaaApiService implements HcuiMcaaApi {
  mcaaAuthDetails = toSignal(this.store.select(mcaaQuery.getMcaaAuthDetails));

  constructor(private store: Store) { }
}
