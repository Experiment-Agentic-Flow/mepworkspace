import { Component, OnInit } from "@angular/core";
import { CompanySummary, IntegrationTypeEnum } from "@hcworkspace/admin-assist-portal/app";
import { StateService } from "../../application-services/state.service";

@Component({
  selector: 'mep-new-integration-modal',
  templateUrl: './new-integration.modal.html',
  styleUrl: './new-integration.modal.scss',
  standalone: false
})
export class NewIntegrationModal implements OnInit { 
  company: CompanySummary | null = null;
  selectedType: IntegrationTypeEnum | null = null;

  constructor(private stateService: StateService) {}

  ngOnInit(): void {
    this.stateService.openCreateIntegrationModal$.subscribe((action) => {
      this.company = action.company;
      document.querySelector<HTMLDialogElement>('#newIntegrationModal')?.showModal();
    });
  }

  radioBtnChanged(event: any) {
    const value = event.target.value;
    this.selectedType = value as IntegrationTypeEnum;
  }

  startBtnClick() {
    
  }

  cancelBtnClick() {
    document.querySelector<HTMLDialogElement>('#newIntegrationModal')?.close();
  }
}