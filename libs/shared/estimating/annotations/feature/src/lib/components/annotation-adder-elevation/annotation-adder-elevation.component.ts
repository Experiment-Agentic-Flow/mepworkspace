import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { TranslocoService } from '@jsverse/transloco';
import { fromEvent, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-annotation-adder-elevation',
  templateUrl: './annotation-adder-elevation.component.html',
  styleUrls: ['./annotation-adder-elevation.component.scss'],
  standalone: false,
})
export class AnnotationAdderElevationComponent implements AfterViewInit, OnDestroy {
  updateAdderElevationForm: FormGroup;
  showAdderElevationForm = false;
  adderElevationMode = '';
  selectedAnnotationAdderElevationString: string;
  hasDifferentAddersOrElevations = false;
  unsubscribe = new Subject<void>();

  @ViewChild('editAdderElevation') public editAdderElevation: ElementRef;
  @ViewChild('adderLabel') public adderLabel;

  get adderElevationControl() {
    return this.updateAdderElevationForm.get('editAdderOrElevationValue');
  }

  constructor(
    private translocoService: TranslocoService,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi
  ) {
    this.graphicalTakeoffSettingsApi.canvasSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((settings) => {
      this.adderElevationMode = settings.verticalLength;
    });

    this.updateAdderElevationForm = new FormGroup({
      editAdderOrElevationValue: new FormControl(''),
    });
  }

  ngAfterViewInit() {
    this.annotationsFacade.selectedAnnotationsAdderElevation$
      .pipe(takeUntil(this.unsubscribe), distinctUntilChanged())
      .subscribe((selectedAddersOrElevations) => {
        if (!selectedAddersOrElevations.length) {
          this.showAdderElevationForm = false;
          return;
        }
        this.showAdderElevationForm = true;
        this.hasDifferentAddersOrElevations = selectedAddersOrElevations.length > 1;

        if (!this.hasDifferentAddersOrElevations) {
          this.adderElevationControl.setValue(selectedAddersOrElevations[0]);
          this.editAdderElevation.nativeElement.placeholder = '';
        } else {
          this.adderElevationControl.setValue('');
          this.editAdderElevation.nativeElement.placeholder = this.translocoService.translate(
            'stylesFeature.style.multipleValues'
          );
        }
      });

    this.annotationsFacade.selectedAnnotationHasAdderOrElevation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((adderOrElevation) => {
        this.selectedAnnotationAdderElevationString = adderOrElevation;
        switch (adderOrElevation || this.adderElevationMode.toLowerCase()) {
          case 'adder':
            this.adderElevationControl.setValidators([Validators.required, Validators.min(0), Validators.max(9999)]);
            this.editAdderElevation.nativeElement.min = 0;
            break;
          case 'elevation':
            this.adderElevationControl.setValidators([
              Validators.required,
              Validators.min(-9999),
              Validators.max(9999),
            ]);
            this.editAdderElevation.nativeElement.min = -9999;
            break;
        }
        this.adderLabel.nativeElement.innerText = this.adderElevationLabel;
      });

    fromEvent<any>(this.editAdderElevation.nativeElement, 'keyup')
      .pipe(
        takeUntil(this.unsubscribe),
        map((event) => parseFloat(event.target.value)),
        debounceTime(1000),
        distinctUntilChanged()
      )
      .subscribe((value) => {
        if (this.updateAdderElevationForm.controls['editAdderOrElevationValue'].valid) {
          this.annotationsFacade.selectedAnnotationAdderElevationChanged(
            value,
            this.selectedAnnotationAdderElevationString || this.adderElevationMode.toLowerCase()
          );
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  get adderElevationLabel(): string {
    const key =
      this.selectedAnnotationAdderElevationString === 'adder' ||
      (!this.selectedAnnotationAdderElevationString && this.adderElevationMode === 'Adder')
        ? 'adderLabel'
        : 'elevationLabel';
    return this.translocoService.translate('sharedAnnotations.annotationDetails.' + key);
  }
}
