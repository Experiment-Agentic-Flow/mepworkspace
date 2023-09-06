import { Component, Input } from '@angular/core';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';
import { takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
import { FormGroup } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormOptions } from '@ngx-formly/core';
import { FormlyJsonschema } from '@ngx-formly/core/json-schema';

@Component({
  selector: 'mep-hvac-dimensions-tab',
  templateUrl: './hvac-dimensions-tab.component.html',
  styleUrls: ['./hvac-dimensions-tab.component.scss'],
})
export class HvacDimensionsTabComponent {
  @Input() isRequired = false;
  @Input() takeoffForm: FormGroup;
  
  private unsubscribe = new Subject<void>();

  isDynamicFormsEnabled$: Observable<boolean>;

  constructor(private stateService: TakeoffHvacFeatureStateServiceInterface ) { 
    this.isDynamicFormsEnabled$ = this.stateService.featureHvacDynamicForms$;
  }
}
