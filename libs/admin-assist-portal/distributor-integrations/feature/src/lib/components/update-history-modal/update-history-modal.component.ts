import { Component, EventEmitter, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  Activity,
  DistributorOnboardingFacade,
} from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { StateService } from '../../application-services/state.service';
import { filter, take } from 'rxjs';

@Component({
  standalone: false,
  selector: 'mep-update-history',
  templateUrl: './update-history-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./update-history-modal.component.scss'],
})
export class UpdateHistoryModalComponent implements OnInit {
  @Input() openModalEvent: EventEmitter<string> = new EventEmitter();

  isLoading: boolean = false;
  activities: Array<Activity> = new Array<Activity>();

  constructor(
    private distributorOnboardingFacade: DistributorOnboardingFacade,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.openModalEvent.subscribe((integrationId: string) => {
      this.isLoading = true;
      this.activities = [];

      document.querySelector<HTMLDialogElement>('#updateHistoryModal')?.showModal();

      this.loadActivities(integrationId);
    });

    this.distributorOnboardingFacade.activities$
      .pipe(filter((activities): activities is Array<Activity> => !!activities))
      .subscribe((activities) => {
        this.isLoading = false;
        this.activities = activities;
      });
  }

  closeBtnClick() {
    document.querySelector<HTMLDialogElement>('#updateHistoryModal')?.close();
  }

  private loadActivities(integrationId: string) {
    this.distributorOnboardingFacade.getActivities(integrationId);

    this.distributorOnboardingFacade.isLoadActivitiesFailure$.pipe(take(1)).subscribe((_) => {
      this.isLoading = false;
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to load history.', 'error'));
    });
  }
}
