import { Component, OnInit, Output, EventEmitter, ViewChild, Input, OnDestroy } from '@angular/core';
import { DuplicateEstimateViewModel, EstimatesFacade, Estimate, AuthFacade, LicenseFacade, LaborUnits } from '@hcworkspace/persist';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { takeWhile, take, map } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { McaaAuthDetails } from '@hcworkspace/mepauthenticate';

@Component({
  selector: 'mep-dupestimate',
  templateUrl: './dupestimate.component.html',
  styleUrls: ['./dupestimate.component.scss']
})
export class DupestimateComponent implements OnInit, OnDestroy {
  alive = true;
  estimates: Estimate[];
  @ViewChild(DxFormComponent, { static: true }) duplicateForm: DxFormComponent;
  @ViewChild("nameTextBox", { static: true }) nameTextBoxInstance: DxSelectBoxComponent;
  @ViewChild("mcaaExpiredWarning", { static: true }) mcaaExpiredWarning;
  @Input() model: DuplicateEstimateViewModel;
  @Output() duplicateComplete: EventEmitter<DuplicateEstimateViewModel> = new EventEmitter();

  mcaaLaborFeatureFlag$: Observable<boolean>;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  hasMcaaMcaaToken$: BehaviorSubject<boolean>;
  disableLabor$: Observable<boolean>;
  isUkLicense: boolean;

  featureFlagData$ = this.licenseFacade.featureFlagData$;

  constructor(private estimateFacade: EstimatesFacade, private licenseFacade: LicenseFacade, authFacade: AuthFacade) {
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);

    this.mcaaLaborFeatureFlag$ = licenseFacade.featureMCAALabor$;
    this.mcaaAuthDetails$ = authFacade.mcaaAuthDetails$;
    this.hasMcaaMcaaToken$ = new BehaviorSubject(false);
    this.disableLabor$ = new BehaviorSubject(false);
    licenseFacade.isUkLicenseFlag$.pipe(
      take(1)).subscribe((isUkLicense) => this.isUkLicense = isUkLicense);
  }

  ngOnInit() {
    this.estimateFacade.allEstimates$.pipe(
      takeWhile(() => this.alive)
    ).subscribe(data => {
      this.estimates = data;
      const originalEstimate = data.find(e => e.id === this.model.originalId);

      this.disableLabor$ = combineLatest(this.mcaaLaborFeatureFlag$, this.mcaaAuthDetails$).pipe(
        map(([mcaaLaborFeatureFlag, mcaaAuthDetails]) => {
          this.hasMcaaMcaaToken$.next(mcaaAuthDetails.mcaaToken !== undefined);
          return originalEstimate.laborUnits === LaborUnits.MCAALabor &&
            mcaaLaborFeatureFlag !== undefined && (mcaaAuthDetails.mcaaToken === undefined || mcaaAuthDetails.mcaaTokenExpired);
        }));

      this.disableLabor$.pipe(
        take(1)
      ).subscribe(disableLabor => {
          this.model.laborColumn = !disableLabor;
      });
    });

    this.spyDuplicateEstimatePopupVisible();
  }

  ngOnDestroy() {
    this.alive = false;
  }

  onFormSubmit(e) {
    e.preventDefault();
    if (this.duplicateForm.instance.validate().isValid) {
      const copy = { ...this.model };
      copy.duplicate = true;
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
    const selectedJobIndex = this.estimates.findIndex(
      p => p.estimateid === e.value
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
    return e.isValid;
  }

  onCancel() {
    const copy = { ...this.model };
    copy.duplicate = false;
    this.duplicateForm.instance.resetValues();
    this.duplicateComplete.emit(copy);
  }

  spyDuplicateEstimatePopupVisible() {
    this.estimateFacade.estimateDuplicatePopupVisibleStatus$.pipe(
      watch('Duplicate Estimate Popup Visible', 500),
      takeWhile(() => this.alive)
    ).subscribe(duplicateEstimatePopupVisible => {
      if (duplicateEstimatePopupVisible) {
        setTimeout(() => {
          this.nameTextBoxInstance.instance.focus();
        }, 1000);
      }
    })
  }

  ngAfterViewInit() {
    if (this.isUkLicense) {
      this.duplicateForm.instance.itemOption('checkboxGroup.laborColumn', 'visible', false);
    }
  }
}
