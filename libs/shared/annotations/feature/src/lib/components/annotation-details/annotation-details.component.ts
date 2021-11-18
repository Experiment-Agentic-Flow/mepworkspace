import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeWhile } from 'rxjs/operators';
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
  annotationType: string;
  updateNoteform: FormGroup;
  annotationCount: {counted:number, totalCount:number};
  previouseText:boolean = false;
  annotationSegmentsCount: {countedSegments:number, totalCount:number};
  previouseNoteTextValue: string;
  private updateNotetextValue: Subject<string> = new Subject();
  get text() {
    return this.updateNoteform.get('text');
  }
  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade, private formBuilder: FormBuilder) {
    this.enableAnnotationPropertiesFeature$ = this.stateService.featureAnnotationProperties$;
    this.annotationType$ = this.annotationsFacade.annotationType$;
    this.annotationLength$ = this.annotationsFacade.annotationLength$;
    this.updateNoteform = formBuilder.group({
      text: [''],    
    });
  }

  ngOnInit(): void {
    this.annotationsFacade.selectedAnnotationGroup$.pipe(takeWhile(() => this.alive)).subscribe(annotationGroup => {
      this.annotationGroupDetails = annotationGroup;
      if (this.annotationGroupDetails?.annotations[0]?.groupType ===  AnnotationsConstants.GROUP_TYPE.stickyNote) {
        this.previouseNoteTextValue = this.annotationGroupDetails.annotations[0]?.text;
        this.text.setValue(this.annotationGroupDetails.annotations[0]?.text);
      }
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

    this.annotationsFacade.annotationType$.pipe(takeWhile(() => this.alive)).subscribe(annotationType => {
      this.annotationType = annotationType;
    });

    this.updateNotetextValue.pipe(takeWhile(() => this.alive), distinctUntilChanged(), debounceTime(1000)).subscribe(selectedNoteTextValue => {
     if(this.previouseNoteTextValue != selectedNoteTextValue){
      this.annotationsFacade.selectedAnnotationNoteTextChanged(selectedNoteTextValue);
     }   
    });
    
  }
 
  ngOnDestroy(): void {
    this.alive = false;
  }
  changeNoteText(ev) {
    this.updateNotetextValue.next(ev);
  }
}
