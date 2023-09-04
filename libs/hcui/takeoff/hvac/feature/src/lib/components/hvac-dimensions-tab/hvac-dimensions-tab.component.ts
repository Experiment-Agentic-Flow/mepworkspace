import { Component, Input } from '@angular/core';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';
import { takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-hvac-dimensions-tab',
  templateUrl: './hvac-dimensions-tab.component.html',
  styleUrls: ['./hvac-dimensions-tab.component.scss'],
})
export class HvacDimensionsTabComponent {
  @Input() isRequired = false;
  private unsubscribe = new Subject<void>();

  isDynamicFormsEnabled$: Observable<boolean>;

  constructor(private stateService: TakeoffHvacFeatureStateServiceInterface ) { 
    this.isDynamicFormsEnabled$ = this.stateService.featureHvacDynamicForms$;
  }
}
