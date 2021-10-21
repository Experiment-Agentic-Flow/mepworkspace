import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss']
})
export class AnnotationDetailsComponent {

  enableAnnotationPropertiesFeature$: Observable<boolean>;
  annotationType$: Observable<string>;

  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade) {
    this.enableAnnotationPropertiesFeature$ = this.stateService.featureAnnotationProperties$;
    this.annotationType$ = this.annotationsFacade.annotationType$;
  }
}
