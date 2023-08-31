import { Component, Input } from '@angular/core';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';
import { takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-hvac-takeoff-dimensions',
  templateUrl: './hvac-takeoff-dimensions.component.html',
  styleUrls: ['./hvac-takeoff-dimensions.component.scss'],
})
export class HvacTakeoffDimensionsComponent {
  @Input() isRequired = false;
  private unsubscribe = new Subject<void>();

  isDynamicFormsEnabled$: Observable<boolean>;

  constructor(private stateService: TakeoffHvacFeatureStateServiceInterface ) { 
    this.isDynamicFormsEnabled$ = this.stateService.featureHvacDynamicForms$;
  }
}
