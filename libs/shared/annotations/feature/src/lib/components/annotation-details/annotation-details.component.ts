import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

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
  annotationCount: {counted:number, totalCount:number};
  annotationSegmentsCount: {countedSegments:number, totalCount:number};
  includeInCount: boolean;

  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade) {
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

    this.annotationsFacade.annotationCount$.pipe(takeWhile(() => this.alive)).subscribe(annotationCount => {
      this.annotationCount = annotationCount;
    });

    this.annotationsFacade.selectedAnnotationSegmentsCount$.pipe(takeWhile(() => this.alive)).subscribe(annotationSegmentsCount => {
      this.annotationSegmentsCount = annotationSegmentsCount;
    });

    this.annotationsFacade.selectedAnnotationId$.pipe(takeWhile(() => this.alive)).subscribe(annotationId => {
      if (annotationId) {
        this.annotationsFacade.countedValueByAnnotationId$.pipe(takeWhile(() => this.alive)).subscribe(counted => {
          this.includeInCount = this.annotationCount?.counted === 0 ? false  : counted;
        });
      }
    });
  }
 
  ngOnDestroy(): void {
    this.alive = false;
  }
  
  onIncludeInCountChange(e) {
    this.annotationsFacade.includeInCount(e.target.checked);
  }
}
