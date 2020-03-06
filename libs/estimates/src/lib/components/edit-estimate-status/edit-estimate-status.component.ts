import { EstimatesFacade } from '@hcworkspace/persist';
import { take, filter } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { EstimateViewModel, estimateStatus } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { DxDropDownButtonComponent } from 'devextreme-angular/ui/drop-down-button';

@Component({
  selector: 'mep-edit-estimate-status',
  templateUrl: './edit-estimate-status.component.html',
  styleUrls: ['./edit-estimate-status.component.scss']
})
export class EditEstimateStatusComponent implements OnInit {
  @Input() estimateViewModel: EstimateViewModel;
  @ViewChild('statusDropDown', { static: false }) statusDropDownInstance: DxDropDownButtonComponent;

  statusList: Array<{ statusKey: estimateStatus; localisedStatus: string }> = [
    { statusKey: 'Draft', localisedStatus: this.translocoService.translate('status.draft') },
    { statusKey: 'Pending', localisedStatus: this.translocoService.translate('status.pending') },
    { statusKey: 'Lost', localisedStatus: this.translocoService.translate('status.lost') },
    { statusKey: 'Won', localisedStatus: this.translocoService.translate('status.won') }
  ];

  currentStatusKey: estimateStatus;
  previousStatusKey: estimateStatus;
  wonStatus: estimateStatus = 'Won';
  isPopupTranferVisible = false;
  isUKLicense = false;

  constructor(
    private translocoService: TranslocoService,
    private licenseFacade: LicenseFacade,
    private estimateFacade: EstimatesFacade
  ) {}

  ngOnInit() {
    this.licenseFacade.isUkLicenseFlag$.pipe(take(1)).subscribe(result => (this.isUKLicense = result));

    const estStatus = this.statusList.find(item => item.statusKey === this.estimateViewModel.status);
    if (estStatus) {
      this.currentStatusKey = estStatus.statusKey;
    }
  }

  onStatusChanged(event) {
    this.previousStatusKey = event.previousItem.statusKey;

    //if status is Won and is UK license, show tranfer popup
    if (event.item.statusKey === this.wonStatus && this.isUKLicense) {
      this.isPopupTranferVisible = true;
    }

    //if status is different from the current one and transfer popup is not visible, edit estimate
    if (this.estimateViewModel.status !== event.item.statusKey && this.isPopupTranferVisible === false) {
      this.editEstimateStatus(event.item.statusKey);
    }
  }

  transferAndSetWonStatus() {
    this.isPopupTranferVisible = false;

    this.estimateFacade.transferWonEstimate(this.estimateViewModel.id);

    //if transfer didn't work, set previous status
    this.estimateFacade.isErrorOnEstimateTransfer$
      .pipe(
        filter(result => result),
        take(1)
      )
      .subscribe(() => this.setPreviousStatus());

    //if transfer was successfully, edit estimate with Won status
    this.estimateFacade.isSuccessOnEstimateTransfer$
      .pipe(
        filter(result => result),
        take(1)
      )
      .subscribe(() => {
        this.editEstimateStatus(this.wonStatus);
      });
  }

  setPreviousStatus() {
    this.isPopupTranferVisible = false;
    this.statusDropDownInstance.instance.option('selectedItemKey', this.previousStatusKey);
  }

  editEstimateStatus(status) {
    this.estimateViewModel.status = status;
    this.estimateFacade.editEstimate(this.estimateViewModel);
  }

  //called when the dx-popup is shown
  onContentReady(e) {
    //set padding to 0 for content element - this is a devextreme property
    const contentElement = e.component.content();
    contentElement.style.padding = '0px';
  }
}
