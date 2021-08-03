import { Component, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';
import { LaborUnits } from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.scss'],
})
export class CreateEstimateComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('nameEstimate') nameEstimateInput;

  estimateForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };
  allowedLaborUnits: any;
  isUkLicense: boolean;
  isCHLicense: boolean;
  laborUnits: Array<LaborUnits | { text: string; disabled: boolean }> = [...Object.values(LaborUnits)];
  industry: DiscriminatorIndustry;
  currentLaborUnit: any;
  selectedMeasuringUnit: string;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private estimateStateService: StateService
  ) {
    this.estimateStateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
    this.estimateStateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));
    this.estimateStateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.industry = companySettings.industry;
    });
    this.selectedMeasuringUnit = "imperial";

  }

  ngOnInit(): void {
    this.isPopUpVisible = false;
    this.estimateForm = this.formBuilder.group({
      id: [],
      estimateName: [],
      estimateId: [],
      status: [],
      submitDate: [],
      laborUnits: [],
      measurementUnits: []
    });

    this.statuses = Object.entries(this.translocoService.translateObject('estimates.statuses')).map(([key, value]) => ({
      type: key,
      name: value,
    }));
    this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];

    const isMechanicalNA = this.industry === DiscriminatorIndustry.Mechanical;
    this.allowedLaborUnits = this.laborUnits.filter((laborUnit) => {
      if (laborUnit === LaborUnits.MCAALabor) {
        if (isMechanicalNA) {
          return true;
        } else {
          return false;
        }
      }
      if (laborUnit === LaborUnits.UKLabour || laborUnit === LaborUnits.CHLabour) {
        return false;
      }
      return true;
    });
    if (isMechanicalNA) {
      this.currentLaborUnit = this.allowedLaborUnits.filter((laborUnit) => laborUnit === LaborUnits.MCAALabor)[0];
    } else {
      this.currentLaborUnit = this.allowedLaborUnits.filter((laborUnit) => laborUnit === LaborUnits.TrimbleLabor)[0];
    }

    locale(this.translocoService.getActiveLang());
  }

  closePopUp() {
    this.close.emit(false);
  }

  onShown(){
    this.nameEstimateInput.nativeElement.focus();
  }
}
