import { Component, OnInit } from '@angular/core';
import { Validators, FormGroup, FormControl } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { StateService } from '../../application-services/state.service';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-annotation-adder-elevation',
  templateUrl: './annotation-adder-elevation.component.html',
  styleUrls: ['./annotation-adder-elevation.component.scss'],
})
export class AnnotationAdderElevationComponent implements OnInit {
  updateAdderElevationForm: FormGroup;
  previousAdderElevationValue: number;
  updateAdderElevationValue: Subject<number> = new Subject();
  updateAdderElevationValue$ = this.updateAdderElevationValue.asObservable();
  adderOrElevationValue = 0;
  showAdderElevationForm: boolean;
  adderElevationMode = '';
  selectedAnnotationHasAdderOrElevation: string;
  sameValuesAoE:boolean;
  selectedAnnotationsAdderElevation: number[];
  unsubscribe = new Subject();

  get adderElevationControl() {
    return this.updateAdderElevationForm.get('adderOrElevationValue');
  }

  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade) {
    this.stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((settings) => {
      this.adderElevationMode = settings.verticalLength;
    });
  }

  ngOnInit(): void {
    this.createAdderElevationForm();
    this.annotationsFacade.selectedAnnotationsAdderElevation$.pipe(takeUntil(this.unsubscribe)).subscribe(selectedAnnotationsAdderElevation => {
      this.selectedAnnotationsAdderElevation = selectedAnnotationsAdderElevation;
     this.sameValuesAoE =  selectedAnnotationsAdderElevation?.every( (val, i, arr) => val === arr[0] );
     console.log(selectedAnnotationsAdderElevation)
      if (selectedAnnotationsAdderElevation?.length > 0) {
        if (this.sameValuesAoE) {
          this.previousAdderElevationValue = selectedAnnotationsAdderElevation[0]
          this.adderElevationControl.setValue(selectedAnnotationsAdderElevation[0]);
        }
        else {
          this.adderElevationControl.setValue('');
        }
      }
    
     
    });

    this.annotationsFacade.selectedAnnotationHasAdderOrElevation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((adderOrElevation) => (this.selectedAnnotationHasAdderOrElevation = adderOrElevation)); //'adder', 'elevation' or null

    this.annotationsFacade.selectedAnnotationAdderElevationValue$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((adderElevationValue) => {
        if(!this.selectedAnnotationsAdderElevation){
        this.previousAdderElevationValue = adderElevationValue;
        this.adderElevationControl.setValue(adderElevationValue);
        }
      });

    this.annotationsFacade.selectedConnectedLineCircleAnnotation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedConnectedLineCircleAnnotation) => {
        this.showAdderElevationForm = !!selectedConnectedLineCircleAnnotation;
      });

    this.updateAdderElevationValue$
      .pipe(takeUntil(this.unsubscribe), debounceTime(1000))
      .subscribe((selectedAdderElevationValue) => {
        let aOe = this.selectedAnnotationHasAdderOrElevation; //'adder', 'elevation' or null

        if (!aOe) {
          aOe = this.adderElevationMode.toLowerCase();
        }

        this.annotationsFacade.selectedAnnotationAdderElevationChanged(selectedAdderElevationValue, aOe);
        this.adderOrElevationValue = selectedAdderElevationValue;
      });
  }

  onChangeAdderElevation(event: number) {
    if (
      event !== undefined &&
      this.previousAdderElevationValue !== event &&
      this.updateAdderElevationForm.controls['adderOrElevationValue'].valid
    ) {
      if (
        event < 0 &&
        (this.selectedAnnotationHasAdderOrElevation === 'adder' ||
          (this.selectedAnnotationHasAdderOrElevation === null && this.adderElevationMode === 'Adder'))
      ) {
        return;
      }
      this.updateAdderElevationValue.next(event);
    }
  }

  createAdderElevationForm(): void {
    const validators = [Validators.required, Validators.minLength(1), Validators.max(9999)];
    if (this.adderElevationMode === 'Elevation') {
      validators.push(Validators.min(-9999));
    }

    this.updateAdderElevationForm = new FormGroup({
      adderOrElevationValue: new FormControl(this.adderOrElevationValue, validators),
    });
  }

  get isAdderLabel(): boolean {
    if (this.selectedAnnotationHasAdderOrElevation) {
      return this.selectedAnnotationHasAdderOrElevation === 'adder';
    } else {
      return this.adderElevationMode === 'Adder';
    }
  }
}
