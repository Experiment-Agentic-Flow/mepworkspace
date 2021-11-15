import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';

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
  includeInCount;
  includeInCount$;
  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade) {
    this.enableAnnotationPropertiesFeature$ = this.stateService.featureAnnotationProperties$;
    this.annotationType$ = this.annotationsFacade.annotationType$;
    this.annotationLength$ = this.annotationsFacade.annotationLength$;
  }

  ngOnInit(): void {
   this.annotationsFacade.selectedAnnotationId$.pipe(takeWhile(() => this.alive)).subscribe(selectedId => {
    if(selectedId){
    this.annotationsFacade.annotationCountedValue$.pipe(takeWhile(() => this.alive)).subscribe(annotationId => {
      this.includeInCount = annotationId;
     });
    }
  });
    this.annotationsFacade.selectedAnnotationGroup$.pipe(takeWhile(() => this.alive)).subscribe(annotationGroup => {
      this.annotationGroupDetails = annotationGroup;
    });

    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe(activeDrawing => {
      this.annotationLengthUom = activeDrawing?.scale?.drawingUoM?.abbreviation;
    });

    this.annotationsFacade.annotationCount$.pipe(takeWhile(() => this.alive)).subscribe(annotationCount => {
      this.annotationCount = annotationCount;
    });
  }
 
  ngOnDestroy(): void {
    this.alive = false;
  }
  onCheckboxChange(e){
    //const count = this.includeInCount 
    this.annotationsFacade.includeInCount(e.target.checked);
  }
}
