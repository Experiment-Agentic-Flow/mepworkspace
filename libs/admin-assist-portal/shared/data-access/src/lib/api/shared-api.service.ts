import { Injectable } from "@angular/core";
import { SharedApi } from "./shared-api";
import { SharedFacade } from "../+state/shared.facade";

@Injectable({
  providedIn: 'root',
})
export class SharedApiService implements SharedApi {
  constructor(private sharedFacade: SharedFacade) {}

  showModal$ = this.sharedFacade.showModal$;
  
  showModal(): void {
    this.sharedFacade.showModal();
  }
  
  hideModal(): void {
    this.sharedFacade.hideModal();
  }
}