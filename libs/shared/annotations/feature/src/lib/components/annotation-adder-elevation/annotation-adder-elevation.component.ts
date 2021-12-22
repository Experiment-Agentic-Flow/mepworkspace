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
  previouseAdderElevationValue: number;
  updateAdderElevationValue: Subject<number> = new Subject();
  updateAdderElevationValue$ = this.updateAdderElevationValue.asObservable();
  adderOrElevationValue = 0;
  showAdderElevationForm: boolean;
  adderElevationMode = '';
  selectedAnnotationIsAdder: boolean;
  unsubscribe = new Subject();

  get adderElevationControl() {
    return this.updateAdderElevationForm.get('adderOrElevationValue');
  }

  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade) {}

  ngOnInit(): void {
    this.createAdderElevationForm();

    this.updateAdderElevationValue$
      .pipe(takeUntil(this.unsubscribe), debounceTime(1000))
      .subscribe((selectedAdderElevationValue) => {
        this.annotationsFacade.selectedAnnotationAdderElevationChanged(selectedAdderElevationValue);
        this.adderOrElevationValue = selectedAdderElevationValue;
      });

    this.annotationsFacade.selectedAnnotationId$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationId) => {
      if (annotationId) {
        this.annotationsFacade.selectedAnnotationAdderElevation$
          .pipe(takeUntil(this.unsubscribe))
          .subscribe((adderElevation) => {
            this.previouseAdderElevationValue = adderElevation;
            this.adderElevationControl.setValue(adderElevation);
          });
      }
    });

    this.annotationsFacade.selectedConnectedLineCircleAnnotations$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedConnectedLineCircleAnnotations) => {
        this.showAdderElevationForm = selectedConnectedLineCircleAnnotations?.length > 0;
      });

    this.stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((settings) => {
      this.adderElevationMode = settings.verticalLength;
    });

    this.annotationsFacade.selectedAnnotationIsAdder$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedAnnotationIsAdder) => {
        this.selectedAnnotationIsAdder = selectedAnnotationIsAdder;
        this.isAdderElevationFormDisabled
          ? this.updateAdderElevationForm.disable()
          : this.updateAdderElevationForm.enable();
      });
  }

  onChangeAdderElevation(event: number) {
    if (
      event !== undefined &&
      this.previouseAdderElevationValue !== event &&
      this.updateAdderElevationForm.controls['adderOrElevationValue'].valid
    ) {
      if (event < 0 && this.adderElevationMode === 'Adder' && this.selectedAnnotationIsAdder) {
        return;
      }
      this.updateAdderElevationValue.next(event);
    }
  }

  createAdderElevationForm(): void {
    const validators = [
      Validators.required,
      Validators.minLength(1),
      Validators.max(9999)
    ];
    if (this.adderElevationMode === 'Adder') {
      validators.push(Validators.min(0.01)); // ensure non-zero positive values
    }
    if (this.adderElevationMode === 'Elevation') {
      validators.push(Validators.min(-9999));
    }

    this.updateAdderElevationForm = new FormGroup({
      adderOrElevationValue: new FormControl(this.adderOrElevationValue, validators),
    });
  }

  get isAdderElevationFormDisabled(): boolean {
    return !(
      (this.adderElevationMode === 'Adder' && this.selectedAnnotationIsAdder) ||
      (this.adderElevationMode === 'Elevation' && !this.selectedAnnotationIsAdder)
    );
  }
}
