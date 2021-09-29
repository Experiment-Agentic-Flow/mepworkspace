import { Component, OnInit } from '@angular/core';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { combineLatest, Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { map, take, takeWhile } from 'rxjs/operators';
import { MeasurementUnits } from '@hcworkspace/data-models/estimate-models';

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
  isEURegion: boolean;
  measurementUnit: MeasurementUnits;

  constructor(
    private formBuilder: FormBuilder,
    private stateService: StateService
  ) {
    this.stateService.isEUContent$.pipe(take(1)).subscribe((isEUContent) => (this.isEURegion = isEUContent));
  }

  ngOnInit() {
    this.stateService.defaultMeasurementUnits$.pipe(takeWhile(() => this.alive)).subscribe(measurementUnit =>
      this.measurementUnit  = measurementUnit ?? 'UsScale');
    this.measurementsUnitsForm = this.formBuilder.group({
      measurementUnits: [this.measurementUnit],
    });
  }

  onMeasurementUnitsChanged(e) {
    this.stateService.setDefaultMeasurementUnits(this.measurementsUnitsForm.get('measurementUnits').value);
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
