import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss']
})
export class AnnotationDetailsComponent implements OnInit, OnDestroy {

  alive = true;
  annotationGroupDetails: AnnotationGroup;
  enableAnnotationPropertiesFeature$: Observable<boolean>;
  annotationType$: Observable<string>;
  annotationLength$: Observable<number>;
  annotationLengthUom: string;
  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade, private scalesService: ScalesService) {
    this.enableAnnotationPropertiesFeature$ = this.stateService.featureAnnotationProperties$;
    this.annotationType$ = this.annotationsFacade.annotationType$;
    this.annotationLength$ = this.annotationsFacade.annotationLength$;
  }

  ngOnInit(): void {
    this.annotationsFacade.selectedAnnotationGroup$.pipe(takeWhile(() => this.alive)).subscribe(annotationGroup => {
      this.annotationGroupDetails = annotationGroup;
    });

    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe(activeDrawing => {
      this.annotationLengthUom = activeDrawing?.scale?.drawingUoM?.abbreviation;
    });
  }
 
  ngOnDestroy(): void {
    this.alive = false;
  }
}
