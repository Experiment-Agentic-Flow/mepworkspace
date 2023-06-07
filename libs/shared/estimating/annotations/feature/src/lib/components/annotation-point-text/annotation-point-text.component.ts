import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AutoCountTakeoffAnnotation,
  LengthTakeoffCircleAnnotation,
  ManualCountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { fromEvent, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-point-text',
  templateUrl: './annotation-point-text.component.html',
  styleUrls: ['./annotation-point-text.component.scss'],
})
export class AnnotationPointTextComponent implements AfterViewInit, OnDestroy {
  @ViewChild('updatePointTextInput') updatePointTextInput: ElementRef;
  private readonly unsubscribe$ = new Subject<void>();
  updatePointTextform: FormGroup;
  selectedCountAnnotations: (
    | ManualCountTakeoffAnnotation
    | LengthTakeoffCircleAnnotation
    | AutoCountTakeoffAnnotation
  )[];
  get pointText() {
    return this.updatePointTextform.get('pointText');
  }
  constructor(private annotationsFacade: AnnotationsFacade, formBuilder: FormBuilder) {
    this.updatePointTextform = formBuilder.group({
      pointText: [''],
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  ngAfterViewInit(): void {
    this.annotationsFacade.selectedCircleAnnotations$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedCircleAnnotations) => {
        this.selectedCountAnnotations = selectedCircleAnnotations;

        if (this.selectedCountAnnotations?.length === 1) {
          this.pointText.setValue(this.selectedCountAnnotations[0].pointText);
        } else {
          this.pointText.setValue('');
        }
      });

    fromEvent<any>(this.updatePointTextInput.nativeElement, 'keyup')
      .pipe(
        takeUntil(this.unsubscribe$),
        map((event) => event.target.value),
        debounceTime(1000),
        distinctUntilChanged()
      )
      .subscribe((value) => {
        this.annotationsFacade.selectedAnnotationPointTextChanged(value);
      });
  }
}
