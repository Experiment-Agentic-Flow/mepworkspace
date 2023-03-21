import { Injectable } from '@angular/core';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedUserSettingsDataAccessStateService {
  defaultMeasurementUnit$ = of(MeasurementSystem.UsScale);
}
