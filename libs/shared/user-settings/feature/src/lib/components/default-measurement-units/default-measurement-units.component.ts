import { Component, OnInit } from '@angular/core';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-default-measurement-units',
  templateUrl: './default-measurement-units.component.html',
  styleUrls: ['./default-measurement-units.component.scss']
})
export class DefaultMeasurementUnitsComponent implements OnInit {

  alive = true;
  measurementsUnitsForm: FormGroup;
  MeasurementSystemKeys: string[] = Object.keys(MeasurementSystem);
  isUkLicense: boolean;
  isCHLicense: boolean;
  selectedMeasuringUnit: string;

  constructor(
    private formBuilder: FormBuilder,
    private stateService: StateService
    ) {
    this.stateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
    this.stateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));
  }

  ngOnInit() {
    this.stateService.defaultMeasurementUnits$.pipe(takeWhile(() => this.alive)).subscribe(measuringUnit =>
      this.selectedMeasuringUnit = this.getEnumKeyAsString(MeasurementSystem[measuringUnit === 'Metric (centimeters, meters)'
        ? 'MetricScale' : 'UsScale']));
    this.measurementsUnitsForm = this.formBuilder.group({
      measurementUnits: [this.selectedMeasuringUnit],
    });
  }

  getEnumKeyAsString(scale: MeasurementSystem) {
    return this.MeasurementSystemKeys.filter((key) => MeasurementSystem[key] === scale)[0];
  }

  onMeasurementUnitsChanged(e) {
    this.stateService.setDefaultMeasurementUnits(MeasurementSystem[this.measurementsUnitsForm.get('measurementUnits').value]);
  }

  getTranslationString(choice) {
    switch (MeasurementSystem[choice]) {
      case MeasurementSystem.MetricScale:
        return 'metricMeasurementUnits';
      case MeasurementSystem.UsScale:
        return 'imperialMeasurementUnits';
    }
  }

}
