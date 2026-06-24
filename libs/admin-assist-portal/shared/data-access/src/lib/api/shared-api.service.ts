import { Injectable } from "@angular/core";
import { SharedApi } from "./shared-api";
import { SharedFacade } from "../+state/shared.facade";
import { InfoModal } from "@hcworkspace/admin-assist-portal/shared/feature";

@Injectable({
  providedIn: 'root',
})
export class SharedApiService implements SharedApi {
  constructor(private sharedFacade: SharedFacade) {}

  onSubmit$ = this.sharedFacade.onSubmit$;
  onCancel$ = this.sharedFacade.onCancel$;
  infoModal$ = this.sharedFacade.infoModal$;

  showModal(infoModal: InfoModal): void {
    this.sharedFacade.showModal(infoModal);
  }

  resetModal(): void {
    this.sharedFacade.resetModal();
  }

  onSubmit(): void {
    this.sharedFacade.onSubmit();
  }

  onCancel(): void {
    this.sharedFacade.onCancel();
  }
}