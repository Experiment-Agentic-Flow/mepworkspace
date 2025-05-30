import { inject, Injectable } from "@angular/core";
import { HcuiMcaaApi } from "@hcworkspace/hcui/mcaa/api";
import { Store } from "@ngrx/store";
import { mcaaQuery } from "../+state/mcaa.selectors";
import { McaaAuthDetails } from "@hcworkspace/hcui/mcaa/models";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root',
})
export class HcuiMcaaApiService implements HcuiMcaaApi {
  private readonly store = inject(Store);

  mcaaAuthDetails = this.store.selectSignal(mcaaQuery.getMcaaAuthDetails);
  mcaaAuthDetails$ = this.store.select(mcaaQuery.getMcaaAuthDetails);
}
