import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss']
})
export class AnnotationDetailsComponent {

  enableAnnotationPropertiesFeature$: Observable<boolean>;

  constructor(public stateService: StateService) {
    this.enableAnnotationPropertiesFeature$ = this.stateService.featureAnnotationProperties$;
  }
}
