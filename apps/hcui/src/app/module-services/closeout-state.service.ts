import { CloseoutStateService } from "@hcworkspace/closeout";
import { Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { HideSystemsService } from "../services/hide-systems.service";

@Injectable({ providedIn: 'root' })
export class CloseoutStateApiService extends CloseoutStateService {
  hideSystems$: Observable<boolean>;

  constructor(private hideSystemsService: HideSystemsService ){
    super();
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
  }
}
