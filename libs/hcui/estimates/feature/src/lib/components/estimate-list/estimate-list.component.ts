import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { custom } from 'devextreme/ui/dialog';
import { ActivatedRoute } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, BehaviorSubject } from 'rxjs';
import { DxPopupComponent } from 'devextreme-angular';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile, take, withLatestFrom, map } from 'rxjs/operators';
import {
  Estimate,
  DuplicateEstimateViewModel,
  estimateStatus,
  EstimateCard,
  EstimateViewModel,
} from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '../../application-services/state.service';
import compareDesc from 'date-fns/compareDesc';
import parseJSON from 'date-fns/parseJSON';
import isValid from 'date-fns/isValid';

interface DateFnsType {
  isValid: Function;
  parseJSON: Function;
  compareDesc: Function;
}

@Component({
  selector: 'mep-estimate-list',
  templateUrl: './estimate-list.component.html',
  styleUrls: ['./estimate-list.component.scss'],
})
export class EstimateListComponent implements OnInit, OnDestroy {
  dateFns: DateFnsType = { isValid, parseJSON, compareDesc };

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
  isNewEstimatesFeatureEnabled = false;

  projectId: string;
  isProjectsFeatureEnabled = false;

  @ViewChild(DxPopupComponent, { static: true }) estimatePopup: DxPopupComponent;
  isPopupCreated: boolean;
  isCreateEstimatePopUpVisible: boolean;

  statusList: Array<{ statusKey: estimateStatus; localisedStatus: string }> = [
    { statusKey: 'Draft', localisedStatus: this.translocoService.translate('status.draft') },
    { statusKey: 'Pending', localisedStatus: this.translocoService.translate('status.pending') },
    { statusKey: 'Lost', localisedStatus: this.translocoService.translate('status.lost') },
    { statusKey: 'Won', localisedStatus: this.translocoService.translate('status.won') },
  ];

  allEstimatesCards: EstimateCard[];
  allEstimatesCopy: Estimate[];

  private showBusySpinner: BehaviorSubject<boolean> = new BehaviorSubject(false);
  showBusySpinner$ = this.showBusySpinner.asObservable();
  featureWbs: boolean;

  constructor(
    readonly estimatesFacade: EstimatesFacade,
    private logsFacade: LogsFacade,
    private route: ActivatedRoute,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.translationEstimates = translocoService.translateObject('estimates');
    this.stateService.featureScheduleItems$.pipe(takeWhile(() => this.alive)).subscribe((flagSet) => {
      this.scheduledItemsFlag = flagSet;
    });
    this.stateService.featureNewEstimates$.pipe(takeWhile(() => this.alive)).subscribe((flagSet) => {
      this.isNewEstimatesFeatureEnabled = flagSet;
    });
    this.stateService.featureProjects$.pipe(takeWhile(() => this.alive)).subscribe((flagSet) => {
      this.isProjectsFeatureEnabled = flagSet;
    });
    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
    });
  }

  ngOnInit() {
    this.user = this.route.snapshot.data['user'];

    // estimates being loaded via resolver service, page should not render if load fails therefore show message
    this.logsFacade.saveLog('Estimates Loaded', 'success');
    this.isPopupCreated = false;

    this.stateService.selectedProjectId$.pipe(takeWhile(() => this.alive))
    .subscribe((projectId) => {
      this.projectId = projectId;
    });

    this.estimatesFacade.allEstimates$
      .pipe(
        takeWhile(() => this.alive),
        withLatestFrom(this.estimatesFacade.loaded$)
      )
      .subscribe(([allEstimates, loaded]) => {
        if (loaded) {
          this.allEstimatesCopy = allEstimates;
          this.setupEstimateCardList();
          this.showBusySpinner.next(false);
        }
      });
  }

  setupEstimateCardList() {
    //create a deep copy of the estimate list in order to not refresh the entire DOM every time an estimate changes
    let updatedEstimateList = [...this.allEstimatesCopy];

    //only show estimates for the selected project if flag is set
    if(this.isProjectsFeatureEnabled && this.projectId) {
      updatedEstimateList = updatedEstimateList.filter(e => e.projectId == this.projectId);
    }

    updatedEstimateList = this.sortByDate(updatedEstimateList);

    //this goes first because we want to remove any deleted estimates so the copy array for displaying card estimates is updated in the same session
    if (this.allEstimatesCards && this.allEstimatesCards.length != updatedEstimateList.length) {
      this.allEstimatesCards.forEach((item) => {
        const estimateIndex = updatedEstimateList.findIndex((el) => item.id === el.id);
        //if an index is not found, we consider this estimate was deleted so we remove that from the estimate card list as well
        if (estimateIndex === -1) {
          this.allEstimatesCards.splice(this.allEstimatesCards.indexOf(item), 1);
        }
      });
    }

    //using object.assign we reasign only the estimate which has changes - this helps to not render all the estimate cards every time an estimate is changed
    this.allEstimatesCards = Object.assign([], this.allEstimatesCards, updatedEstimateList);
  }

  selectEstimate(id: string) {
    // when user goes estimate1 -> estimates -> estimate2: reset this so UnassignedScheduleItemsGuard can determine if user should be forced to /systems
    this.stateService.resetUnassignedScheduleItems();
    this.estimatesFacade.selectEstimate(id);
    if (this.featureWbs) {
      this.stateService.resetLastUserWbsNode();
    }
  }

  createEstimate() {
    this.estimateViewModel = new EstimateViewModel(this.user);
    this.estimatesFacade.setEstimateCreatePopupVisibleStatus(true);
    this.isCreateEstimatePopupVisible$ = this.estimatesFacade.estimateCreatePopupVisibleStatus$;
    if(this.isNewEstimatesFeatureEnabled){
      this.isCreateEstimatePopUpVisible = true;
    } else{
      this.isPopupCreated = true;
    }
    if (this.featureWbs) {
      this.stateService.resetLastUserWbsNode();
    }
  }


  deleteEstimate(estimate: EstimateCard) {
    const result = custom({
      title: this.translationEstimates.deleteEstimate,
      messageHtml:
        this.translationEstimates.warningDelete +
        '<strong>' +
        estimate.name +
        '</strong>?' +
        this.translationEstimates.cannotBeUndone,
      buttons: [
        {
          text: this.translocoService.translate('cancel'),
          onClick: (e) => {
            return false;
          },
        },
        {
          text: this.translationEstimates.delete,
          elementAttr: { class: 'modal-delete-button' },
          onClick: (e) => {
            return true;
          },
        },
      ],
      showTitle: true,
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.estimatesFacade.deleteEstimate(estimate.id, this.isNewEstimatesFeatureEnabled);
      }
    });
  }

  editEstimate(id: string) {
    this.editedEstimateId = id;
    const estimate = this.allEstimatesCopy.find((item) => item.id === id);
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

  copyEstimate(id: string, contentLanguage: string) {
    this.dupEstimateViewModel = new DuplicateEstimateViewModel(id, this.user, contentLanguage);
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

      this.estimatesFacade.duplicateEstimate(estimate, this.isNewEstimatesFeatureEnabled);
      if (this.featureWbs) {
        this.stateService.resetLastUserWbsNode();
      }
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

  getCurrentStatus(id: string): Observable<string> {
    return this.estimatesFacade.currentStatus$.pipe(
      take(1),
      map((getStatus) => {
        const status = getStatus(id);
        return this.statusList.find((item) => item.statusKey === status).localisedStatus;
      })
    );
  }

  onStatusChanged(statusKey, estimateId: string) {
    this.editedEstimateId = estimateId;
    const estimate = this.allEstimatesCopy.find((item) => item.id === estimateId);

    if (estimate.status !== statusKey) {
      estimate.status = statusKey;
      this.estimatesFacade.editEstimateStatus(estimate, this.scheduledItemsFlag, this.isNewEstimatesFeatureEnabled);
    }
  }

  openStatusDropDown(estimate: EstimateCard) {
    estimate.isCardClicked = true;
  }

  sortByDate(data) {
    return this.sortDates(data, this.dateFns);
  }

  sortDates(data: any[], dateFns: DateFnsType) {
    const sortFn = (a, b) => {
      const date1 = dateFns.parseJSON(a.createdDate);
      const date2 = dateFns.parseJSON(b.createdDate);

      const isValidDate1 = dateFns.isValid(date1);
      const isValidDate2 = dateFns.isValid(date2);

      if (!isValidDate1 && !isValidDate2) {
        return 0;
      }
      if (!isValidDate1) {
        return -1;
      }
      if (!isValidDate2) {
        return 1;
      }
      return dateFns.compareDesc(date1, date2);
    };
    return data.sort(sortFn);
  }

  ngOnDestroy() {
    this.alive = false;
  }

  onClosePopup() {
    this.isCreateEstimatePopUpVisible = false;
  }
}
