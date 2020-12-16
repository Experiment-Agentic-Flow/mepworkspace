import { Component, OnInit, Output, EventEmitter, ViewChild, Input, OnDestroy } from '@angular/core';
import { AuthFacade } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { takeWhile, take, map } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { Estimate, LaborUnits, DuplicateEstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';
import { McaaAuthDetails, McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { DateutilsService } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-dupestimate',
  templateUrl: './dupestimate.component.html',
  styleUrls: ['./dupestimate.component.scss']
})
export class DupestimateComponent implements OnInit, OnDestroy {
  alive = true;
  estimates: Estimate[];
  @ViewChild(DxFormComponent) duplicateForm: DxFormComponent;
  @ViewChild('nameTextBox') nameTextBoxInstance: DxSelectBoxComponent;
  @Input() model: DuplicateEstimateViewModel;
  @Output() duplicateComplete: EventEmitter<DuplicateEstimateViewModel> = new EventEmitter();

  mcaaLaborFeatureFlag$: Observable<boolean>;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  hasMcaaMcaaToken$: BehaviorSubject<boolean>;
  disableLabor$: Observable<boolean>;
  isEUContent: boolean;
  isMCaaAuthenticated = false;
  featureFlagData$ = this.estimateStateService.featureFlagData$;
  hideSystems: boolean;
  translationEstimates: any;
  dateInvalidMessage: string;

  constructor(
    private estimateFacade: EstimatesFacade,
    private mcaaFacade: McaaFacade,
    private dateUtilsService: DateutilsService,
    private translocoService: TranslocoService,
    private estimateStateService: StateService
  ) {
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);
    this.validateCallBackDateRangeValid = this.validateCallBackDateRangeValid.bind(this);
    this.translationEstimates = this.translocoService.translateObject('estimates');

    this.mcaaLaborFeatureFlag$ = this.estimateStateService.featureMCAALabor$;
    this.mcaaAuthDetails$ = this.mcaaFacade.mcaaAuthDetails$;
    this.hasMcaaMcaaToken$ = new BehaviorSubject(false);
    this.disableLabor$ = new BehaviorSubject(false);

    estimateStateService.isEUContent$.pipe(take(1)).subscribe(result => (this.isEUContent = result));

    this.mcaaFacade.mcaaAuthDetails$.pipe(takeWhile(() => this.alive)).subscribe(mcaaDetail => {
      if (mcaaDetail) {
        if (mcaaDetail.mcaaToken) {
          this.isMCaaAuthenticated = !mcaaDetail.mcaaTokenExpired;
        }
      }
    });
  }

  ngOnInit() {
    this.estimateFacade.allEstimates$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.estimates = data;
      const originalEstimate = data.find(e => e.id === this.model.originalId);

      this.disableLabor$ = combineLatest([this.mcaaLaborFeatureFlag$, this.mcaaAuthDetails$]).pipe(
        map(([mcaaLaborFeatureFlag, mcaaAuthDetails]) => {
          this.hasMcaaMcaaToken$.next(mcaaAuthDetails.mcaaToken !== undefined);
          return (
            originalEstimate.laborUnits === LaborUnits.MCAALabor &&
            mcaaLaborFeatureFlag !== undefined &&
            (mcaaAuthDetails.mcaaToken === undefined || mcaaAuthDetails.mcaaTokenExpired)
          );
        })
      );

      this.disableLabor$.pipe(take(1)).subscribe(disableLabor => {
        this.model.laborColumn = !disableLabor;
      });
    });

    this.spyDuplicateEstimatePopupVisible();

    this.checkHideSystems()
      .pipe(take(1))
      .subscribe(hideSystems => {
        this.hideSystems = hideSystems;
      });
  }

  onFormSubmit(e) {
    e.preventDefault();
    if (this.duplicateForm.instance.validate().isValid) {
      if (this.hideSystems) {
        this.model.systems = false;
      }
      const copy = { ...this.model };
      copy.duplicate = true;
      copy.isMCaaAuthenticated = this.isMCaaAuthenticated;
      this.duplicateForm.instance.resetValues();
      this.duplicateComplete.emit(copy);
    }
  }

  validateCallBackEstimateNameNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(
      p => p.name.toLowerCase().trim() === e.value.toLowerCase().trim()
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
    return e.isValid;
  }

  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(p => p.estimateid === e.value);
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
    return e.isValid;
  }

  addDays(date, daysToAdd) {
    const _24HoursInMilliseconds = 86400000;
    return new Date(date.getTime() + daysToAdd * _24HoursInMilliseconds);
  }

  validateCallBackDateRangeValid(e) {
    e.isValid = true;
    let mindate = new Date();
    mindate.setHours(0, 0, 0, 0); // last midnight

    let maxdate = this.addDays(mindate, 365);
    const dateTooLittle = this.translationEstimates.invalidDateTooLittle;
    if (e.value) {
      //verify biddate not greater than maxDate
      if (this.dateUtilsService.compareDate(e.value, maxdate) === 1) {
        e.isValid = false;
        this.dateInvalidMessage = this.translationEstimates.invalidDateMessage;
      }
      else if (this.dateUtilsService.compareDate(e.value, mindate) === -1) 
      {
        e.isValid = false;
        this.dateInvalidMessage = dateTooLittle;
      }
    }
    this.model.dueDate = e.value;
    return e.isValid;
  }

  onCancel() {
    const copy = { ...this.model };
    copy.duplicate = false;
    this.duplicateForm.instance.resetValues();
    this.duplicateComplete.emit(copy);
  }

  spyDuplicateEstimatePopupVisible() {
    this.estimateFacade.estimateDuplicatePopupVisibleStatus$
      .pipe(
        watch('Duplicate Estimate Popup Visible', 500),
        takeWhile(() => this.alive)
      )
      .subscribe(duplicateEstimatePopupVisible => {
        if (duplicateEstimatePopupVisible) {
          setTimeout(() => {
            this.nameTextBoxInstance.instance.focus();
          }, 1000);
        }
      });
  }

  // similar to the default hide-systems implementation, but this is for hiding systems in duplicate estimate popup for an estimate which has not been selected
  // the method from hide systems service takes the region and industry directly from the selected estimate
  checkHideSystems(): Observable<boolean> {
    return combineLatest([
      this.estimateStateService.featureFlagData$,
      this.estimateStateService.region$,
      this.estimateStateService.industry$
    ]).pipe(
      map(([featureData, region, industry]) => {
        if (featureData.TruEst_Hide_Systems) {
          if (region === 'UK' || region === 'CH') {
            return true;
          } else if ((region === 'CA' || region === 'US') && industry === 'Electrical') {
            return true;
          }
        }
        return false;
      })
    );
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
