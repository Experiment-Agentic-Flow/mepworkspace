import { Component, OnInit, Input, ViewChild, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { custom } from 'devextreme/ui/dialog';
import { ActivatedRoute } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { DxPopupComponent } from 'devextreme-angular';
import { TranslocoService } from '@ngneat/transloco';
import { ScheduleItemsFacade } from 'libs/schedule-items/src/lib/+state/schedule-items/schedule-items.facade';
import { takeWhile, take } from 'rxjs/operators';
import { Estimate, EstimateViewModel, DuplicateEstimateViewModel, estimateStatus } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {

  @Input() allEstimatesCopy: Estimate[];
  searchTerm = '';
  estimatesFilter: { name: string };
  isCreateEstimatePopupVisible$: Observable<boolean>;
  isEditEstimatePopupVisible$: Observable<boolean>;
  isDuplicateEstimatePopupVisible$: Observable<boolean>;
  isDuplicateEstimateSpinnerVisible$: Observable<boolean>;

  editedEstimateId: string;
  estimatesLoaded$ = this.estimatesFacade.loaded$;
  estimateLaborChangeSaving$ = this.estimatesFacade.estimateLaborChangeSaving$;
  selectedEstimate: Estimate;
  selectedIndex: number;
  deleteEstimateIndex: number;
  user: string;

  estimateViewModel: EstimateViewModel;
  dupEstimateViewModel: DuplicateEstimateViewModel;

  translationEstimates: any;
  alive = true;
  scheduledItemsFlag = false;

  isFinalPricingLoaded: boolean = false;

  @ViewChild(DxPopupComponent, {static: true}) estimatePopup: DxPopupComponent;
  isPopupCreated: boolean;

  statusList: Array<{ statusKey: estimateStatus; localisedStatus: string }> = [
    { statusKey: 'Draft', localisedStatus: this.translocoService.translate('status.draft') },
    { statusKey: 'Pending', localisedStatus: this.translocoService.translate('status.pending') },
    { statusKey: 'Lost', localisedStatus: this.translocoService.translate('status.lost') },
    { statusKey: 'Won', localisedStatus: this.translocoService.translate('status.won') }
  ];

  isUKLicense = false;
  isPopupTransferVisible = false;
  wonStatus: estimateStatus = 'Won';

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, readonly estimatesFacade: EstimatesFacade, private logsFacade: LogsFacade, private route: ActivatedRoute,
    private translocoService: TranslocoService, private stateService: StateService ) {
    this.translationEstimates = translocoService.translateObject('estimates');
    this.stateService.featureScheduleItems$.pipe(
      takeWhile( () => this.alive) ).subscribe( flagSet => {
        this.scheduledItemsFlag = flagSet;
      })
  }

  ngOnInit() {
    this.user = this.route.snapshot.data['user'];
    // estimates being loaded via resolver service, page should not render if load fails therefore show message
    this.logsFacade.saveLog('Estimates Loaded', 'success');
    this.isPopupCreated = false;

    this.stateService.isUkLicense$.pipe(take(1)).subscribe(result => (this.isUKLicense = result));
  }

  selectEstimate(id: string) {
    // when user goes estimate1 -> estimates -> estimate2: reset this so UnassignedScheduleItemsGuard can determine if user should be forced to /systems
    this.scheduleItemsFacade.resetUnassignedScheduleItems();
    this.estimatesFacade.selectEstimate(id);
  }

  createEstimate() {
    this.estimateViewModel = new EstimateViewModel(this.user);
    this.estimatesFacade.setEstimateCreatePopupVisibleStatus(true);
    this.isCreateEstimatePopupVisible$ = this.estimatesFacade.estimateCreatePopupVisibleStatus$;
    this.isPopupCreated = true;
  }

  deleteEstimate(estimate: Estimate) {
    const result = custom({
      title: this.translationEstimates.deleteEstimate,
      message:  this.translationEstimates.warningDelete + '<strong>' + estimate.name + '</strong>?' + this.translationEstimates.cannotBeUndone,
      buttons: [{
        text: this.translocoService.translate('cancel'),
        onClick: (e) => {
          return false;
        }
      }, {
        text: this.translationEstimates.delete,
        elementAttr: { class: 'modal-delete-button' },
        onClick: (e) => {
          return true;
        }
      }],
      showTitle: true
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.estimatesFacade.deleteEstimate(estimate.id);
      }
    });
  }

  editEstimate(estimate: Estimate) {
    this.editedEstimateId = estimate.id;
    this.estimateViewModel = { ...estimate };
    this.estimatesFacade.setEstimateEditPopupVisibleStatus(true);
    this.isEditEstimatePopupVisible$ = this.estimatesFacade.estimateEditPopupVisibleStatus$;
    this.isPopupCreated = true;
    return false;
  }

  onEstimateEdited() {
    this.estimatesFacade.setEstimateEditPopupVisibleStatus(false);
  }

  onEstimateSaveCanceled() {
    this.estimatesFacade.setEstimateEditPopupVisibleStatus(false);
    this.estimatesFacade.setEstimateCreatePopupVisibleStatus(false);
  }

  onEstimateCreated() {
    this.estimatesFacade.setEstimateCreatePopupVisibleStatus(false);
  }

  copyEstimate(estimate) {
    this.dupEstimateViewModel = new DuplicateEstimateViewModel(estimate.id);
    this.dupEstimateViewModel.scheduleItemsFlagSet = this.scheduledItemsFlag;

    this.estimatesFacade.setEstimateDuplicatePopupVisibleStatus(true);
    this.isDuplicateEstimatePopupVisible$ = this.estimatesFacade.estimateDuplicatePopupVisibleStatus$;
    this.isPopupCreated = true;
  }

  onEstimateDuplicate(estimate: DuplicateEstimateViewModel) {
    if (estimate.duplicate) {
      this.editedEstimateId = estimate.originalId;
      this.estimatesFacade.setEstimateDuplicateSpinnerVisibleStatus(true);
      this.isDuplicateEstimateSpinnerVisible$ = this.estimatesFacade.estimateDuplicateSpinnerVisibleStatus$;

      this.estimatesFacade.duplicateEstimate(estimate);
    }
    this.estimatesFacade.setEstimateDuplicatePopupVisibleStatus(false);
  }

  onEstimateDuplicateCanceled() {
    this.estimatesFacade.setEstimateDuplicatePopupVisibleStatus(false);
  }

  onFilterChanged(searchTerm: string) {
    this.estimatesFilter = { name: searchTerm };
  }

  onHidden() {
    this.isPopupCreated = false;
  }

  onStatusChanged(event, estimate: Estimate) {
    this.estimateViewModel = estimate;

    //if status is Won and is UK license, show transfer popup
    if (event.item.statusKey === this.wonStatus && this.isUKLicense) {
      this.estimatesFacade.loadEstimateFinalPricing(estimate.id);

      // this.estimatesFacade.isFinalPricingLoaded$.pipe(timeout(1100)).subscribe((isFinalPricingLoaded) =>
      //  { this.isFinalPricingLoaded = isFinalPricingLoaded (estimate.id); this.isPopupTransferVisible = true;});

      this.isPopupTransferVisible = true;
    }

    //if status is different from the current one and transfer popup is not visible, edit estimate
    if (estimate.status !== event.item.statusKey && this.isPopupTransferVisible === false) {
      this.estimateViewModel.status = event.item.statusKey;
      this.estimatesFacade.editEstimate(this.estimateViewModel);
    }
  }

  transferWonEstimate() {
    this.isPopupTransferVisible = false;
    this.estimatesFacade.transferWonEstimate(this.estimateViewModel.id);
  }

  setPreviousStatus() {
    this.isPopupTransferVisible = false;
    this.estimatesFacade.reloadEstimate(this.estimateViewModel);
  }

  //called when the dx-popup is shown
  onContentReady(e) {
    //set padding to 0 for content element - this is a devextreme property
    const contentElement = e.component.content();
    contentElement.style.padding = '0px';
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
