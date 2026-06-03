import { Component, OnInit } from '@angular/core';
import { DistributorOnboardingFacade, Integration } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { StateService } from '../application-services/state.service';
import { ToastMessageConfig } from 'apps/admin-assist-portal/src/app/models/shared/toast-message-config.model';
import { filter } from 'rxjs';

@Component({
  selector: 'mep-distributor-integrations',
  templateUrl: './distributor-integrations.component.html',
  styleUrl: './distributor-integrations.component.scss',
  standalone: false,
})
export class DistributorIntegrationsComponent implements OnInit {
  isLoading = false;
  integrations: Array<Integration> = [];

  constructor(
    private stateService: StateService,
    private distributorOnboardingFacade: DistributorOnboardingFacade
  ) {}

  ngOnInit() {
    this.loadIntegrations();
    
    this.stateService.showSpinner$.subscribe((showSpinner) => {
      this.isLoading = showSpinner;
    });
  }

  private loadIntegrations() {
    this.stateService.showSpinner();
    this.distributorOnboardingFacade.getIntegrations();

    this.distributorOnboardingFacade.isLoadIntegrationsFailure$.subscribe((_) => {
      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to load integrations!', 'error'));
    });

    this.distributorOnboardingFacade.integrations$.pipe(filter((integrations): integrations is Array<Integration> => !!integrations)).subscribe((integrations) => {
      this.stateService.hideSpinner();
      this.integrations = integrations;
    });
  }
}