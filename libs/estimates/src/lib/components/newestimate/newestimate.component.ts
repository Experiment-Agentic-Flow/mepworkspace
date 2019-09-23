import { EstimatesFacade, AuthState, MeasurementSystem, EstimateViewModel, LaborUnits, Estimate, AuthFacade, McaaAuthDetails, LicenseFacade } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { DxFormComponent } from 'devextreme-angular';
import { takeWhile, map } from 'rxjs/operators';
import { of, combineLatest } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';

@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss']
})
export class NewestimateComponent implements OnInit, OnDestroy {
  alive = true;
  @ViewChild(DxFormComponent, { static: true }) estimateForm: DxFormComponent;
  authState: Observable<AuthState>;

  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  mcaaLaborFeatureFlag$: Observable<boolean>;

  estimateIdIsUnique: false;
  estimateViewModelClone: EstimateViewModel;
  isExistingEstimate = false;

  minDate = new Date(); // today!
  maxDate = new Date();

  laborUnits: LaborUnits[] = [...Object.values(LaborUnits)];
  allowedLaborUnits$: Observable<LaborUnits[]>;
  uoms: string[] = [...Object.values(MeasurementSystem)];
  estimates: Estimate[];
  buttonText: string;

  @Input() estimateViewModel: EstimateViewModel;
  @Output() saved: EventEmitter<boolean> = new EventEmitter();
  @Output() canceled: EventEmitter<boolean> = new EventEmitter();

  constructor(private estimateFacade: EstimatesFacade, private logsFacade: LogsFacade, private authFacade: AuthFacade, private licenseFacade: LicenseFacade) {
    //devnote: needed so devextreme callback method can see the component properties
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
    this.mcaaAuthDetails$ = authFacade.mcaaAuthDetails$;
    this.mcaaLaborFeatureFlag$ = licenseFacade.featureMCAALabor$;

    this.allowedLaborUnits$ = combineLatest(this.mcaaLaborFeatureFlag$, this.mcaaAuthDetails$, of(this.laborUnits)).pipe(
      map(([mcaaLaborFeatureFlag, mcaaAuthDetails, laborUnits]) => {
        // Default to "Trimble Labor" if "MCCA Labour" is unavailable
        if (!mcaaLaborFeatureFlag || !mcaaAuthDetails.mcaaToken || mcaaAuthDetails.mcaaTokenExpired) {
          if (this.estimateViewModel) {
            this.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
          }
        }

        return laborUnits.filter(laborUnit => {
          if (laborUnit === LaborUnits.MCAALabor &&
            (!mcaaLaborFeatureFlag ||
              (!mcaaAuthDetails.mcaaToken || mcaaAuthDetails.mcaaToken === '')
              || mcaaAuthDetails.mcaaTokenExpired)) return false;
          return true;
        });
      }));
  }

  ngOnInit() {
    this.maxDate = this.addDays(this.maxDate, 365);
    this.estimateViewModelClone = { ...this.estimateViewModel };
    this.isExistingEstimate = this.estimateViewModelClone.id !== undefined;
    this.isExistingEstimate ? this.buttonText = 'Save estimate' : this.buttonText = 'Create estimate';

    this.estimateFacade.allEstimates$.pipe(
      takeWhile(() => this.alive)
    ).subscribe(data => {
      this.estimates = data;
    });

    if (this.estimateViewModel) {
      this.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
    }
  }

  addDays(date, daysToAdd) {
    const _24HoursInMilliseconds = 86400000;
    return new Date(date.getTime() + daysToAdd * _24HoursInMilliseconds);
  }

  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(
      p => p.estimateid === e.value && p.id !== this.estimateViewModel.id
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
    return e.isValid;
  }

  validateCallBackEstimateNameNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(
      p => p.name.toLowerCase().trim() === e.value.toLowerCase().trim() && p.id !== this.estimateViewModel.id
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
    return e.isValid;
  }

  onFormSubmit(e) {
    const result = this.estimateForm.instance.validate().isValid;
    // UPDATE
    if (result) {
      if (this.estimateViewModel.id) {
        this.estimateFacade.editEstimate(this.estimateViewModel);
        this.logsFacade.saveLog('Estimate updated', 'success');
      }
      // INSERT
      else {
        //devnote: keep this console log as we're using it to determine why
        //multiple estimates can sometimes get created on a single create estimate
        console.log('Form Submit New Estimate created temp log:' + this.estimateViewModel.name);
        this.estimateFacade.createEstimate(this.estimateViewModel);
        this.logsFacade.saveLog('Estimate created', 'success');
      }
      this.saved.emit(true);
    }
  }

  onCancel() {
    this.estimateForm.instance.resetValues();
    this.canceled.emit(true);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}