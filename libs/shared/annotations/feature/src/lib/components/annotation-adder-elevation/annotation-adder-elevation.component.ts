import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { fromEvent, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-adder-elevation',
  templateUrl: './annotation-adder-elevation.component.html',
  styleUrls: ['./annotation-adder-elevation.component.scss'],
})
export class AnnotationAdderElevationComponent implements AfterViewInit {
  @ViewChild('adderElevationInput', { static: true }) adderElevationInput: ElementRef;

  updateAdderElevationForm: FormGroup;
  showAdderElevationForm = false;
  adderElevationMode = '';
  selectedAnnotationHasAdderOrElevation: string;
  hasDifferentAddersOrElevations = false;
  unsubscribe = new Subject();

  get adderElevationControl() {
    return this.updateAdderElevationForm.get('adderOrElevationValue');
  }

  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade) {
    this.stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((settings) => {
      this.adderElevationMode = settings.verticalLength;
    });

    this.updateAdderElevationForm = new FormGroup({
      adderOrElevationValue: new FormControl(''),
    });
  }

  ngAfterViewInit(): void {
    //Returns the selectedAnnotations Adders or Elevation values
    this.annotationsFacade.selectedAnnotationsAdderElevation$.pipe(
        takeUntil(this.unsubscribe),
        filter(value => !!value),
        distinctUntilChanged())
      .subscribe(selectedAddersOrElevations => {
        if (!selectedAddersOrElevations.length) {
          this.showAdderElevationForm = false;
          return;
        }
        this.showAdderElevationForm = true;
        this.hasDifferentAddersOrElevations = selectedAddersOrElevations.length > 1;

        if (!this.hasDifferentAddersOrElevations) {
          this.adderElevationControl.setValue(selectedAddersOrElevations[0]);
        } else {
          this.adderElevationControl.setValue('');
        }
      });

    //Returns a string 'adder' or 'elevation' for the selected annotation
    this.annotationsFacade.selectedAnnotationHasAdderOrElevation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((adderOrElevation) => {
        this.selectedAnnotationHasAdderOrElevation = adderOrElevation
        switch(adderOrElevation){
          case 'adder':
            this.adderElevationControl.setValidators(
                [Validators.required, Validators.min(0), Validators.max(9999)]
            );
            this.adderElevationInput.nativeElement.min = 0;
            break;
          case 'elevation':
            this.adderElevationControl.setValidators(
                [Validators.required, Validators.min(-9999), Validators.max(9999)]
            );
            this.adderElevationInput.nativeElement.min = -9999;
            break;
        }
      }); //'adder', 'elevation' or null

    fromEvent<any>(this.adderElevationInput.nativeElement, 'keyup')
      .pipe(takeUntil(this.unsubscribe),
          map(event => event.target.value),
          debounceTime(1000),
          distinctUntilChanged())
      .subscribe(value => {
        if (this.updateAdderElevationForm.controls['adderOrElevationValue'].valid){
          this.annotationsFacade.selectedAnnotationAdderElevationChanged(value, this.selectedAnnotationHasAdderOrElevation || this.adderElevationMode.toLowerCase());
        }
      });
  }

  get isAdderLabel(): boolean {
    return this.selectedAnnotationHasAdderOrElevation === 'adder' ||
        (!this.selectedAnnotationHasAdderOrElevation && this.adderElevationMode === 'Adder');
  }
}
