import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { Subject } from 'rxjs';
import { takeUntil, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-point-text',
  templateUrl: './annotation-point-text.component.html',
  styleUrls: ['./annotation-point-text.component.scss']
})
export class AnnotationPointTextComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  updatePointTextform: FormGroup;
  selctedCountAnnotations : Annotation[];
  get pointText() {
    return this.updatePointTextform.get('pointText');
  }
  constructor(private annotationsFacade: AnnotationsFacade, formBuilder: FormBuilder) {
    this.updatePointTextform = formBuilder.group({
      pointText: [''],    
    });
   }

  ngOnInit(): void {
    this.annotationsFacade.selectedAnnotations$.pipe(takeUntil(this.unsubscribe$)).subscribe(selctedAnnotations => {
      this.selctedCountAnnotations = selctedAnnotations;
      if (this.selctedCountAnnotations?.length === 1) {
          this.pointText.setValue(this.selctedCountAnnotations[0].pointText);      
      }
     else{
      this.pointText.setValue('');
     }
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
