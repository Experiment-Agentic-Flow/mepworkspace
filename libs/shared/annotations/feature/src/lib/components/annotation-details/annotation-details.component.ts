import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup, SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/annotations/model';
import { Observable, Subject } from 'rxjs';
import { map, takeWhile, takeUntil, distinctUntilChanged, debounceTime } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { ScalesService } from '../../services/scales.service';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { Scale } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss'],
})
export class AnnotationDetailsComponent implements OnInit, OnDestroy {
  alive = true;
  annotationGroupDetails: AnnotationGroup;
  enableAnnotationPropertiesFeature$: Observable<boolean>;
  annotationLength$: Observable<number>;
  annotationLengthUom: string;
  annotationType: string;
  updateNoteform: FormGroup;
  updateAdderElevationForm: FormGroup;
  annotationCount: { counted: number; totalCount: number };
  previouseText: boolean = false;
  annotationSegmentsCount: { countedSegments: number; totalCount: number };
  includeInCount: boolean;
  scales$: Observable<Scale[]>;
  form: FormGroup;
  unsubscribe = new Subject();
  previouseNoteTextValue: string;
  updateNotetextValue: Subject<string> = new Subject();
  updateNotetextValue$ = this.updateNotetextValue.asObservable();

  previouseAdderElevationValue: number;
  updateAdderElevationValue: Subject<number> = new Subject();
  updateAdderElevationValue$ = this.updateAdderElevationValue.asObservable();
  adderOrElevationValue = 0;
  showAdderElevationForm: boolean;
  adderElevationMode = '';
  selectedAnnotationIsAdder: boolean;

  get label() {
    return this.form.get('label');
  }

  get detailScale() {
    return this.form.get('detailScale');
  }

  get text() {
    return this.updateNoteform.get('text');
  }

  get adderElevationControl() {
    return this.updateAdderElevationForm.get('adderOrElevationValue');
  }

  constructor(
    private stateService: StateService,
    private annotationsFacade: AnnotationsFacade,
    formBuilder: FormBuilder,
    translocoService: TranslocoService,
    private scalesService: ScalesService
  ) {
    this.form = formBuilder.group({
      label: ['', [Validators.required]],
      detailScale: [null, [Validators.required]],
    });
    this.updateNoteform = formBuilder.group({
      text: [''],
    });

    this.enableAnnotationPropertiesFeature$ = this.stateService.featureAnnotationProperties$;
    this.annotationLength$ = this.annotationsFacade.annotationLength$;

    const calibratedScale = {
      id: SCALE_TO_BE_CALIBRATED_ID,
      name: translocoService.translate('sharedAnnotations.canvas.calibratedScaleName'),
    } as Scale;

    this.scales$ = scalesService.scales$.pipe(map((scales) => [...scales, calibratedScale]));
  }

  ngOnInit(): void {
    this.createAdderElevationForm();

    this.annotationsFacade.selectedAnnotationGroup$.pipe(takeWhile(() => this.alive)).subscribe((annotationGroup) => {
      this.annotationGroupDetails = annotationGroup;
      if (this.annotationGroupDetails?.annotations[0]) {
        const detailScale: Scale = this.annotationGroupDetails.annotations[0].detailScale as any;
        this.detailScale.setValue(detailScale?.name);
        this.label.setValue(this.annotationGroupDetails.annotations[0].label);
        if (this.annotationGroupDetails.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.stickyNote) {
          this.previouseNoteTextValue = this.annotationGroupDetails.annotations[0].text;
          this.text.setValue(this.annotationGroupDetails.annotations[0].text);
        }
      }
    });

    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe((activeDrawing) => {
      this.annotationLengthUom = activeDrawing?.scale?.drawingUoM?.abbreviation;
    });

    this.annotationsFacade.annotationCount$.pipe(takeWhile(() => this.alive)).subscribe((annotationCount) => {
      this.annotationCount = annotationCount;
    });

    this.annotationsFacade.selectedAnnotationSegmentsCount$
      .pipe(takeWhile(() => this.alive))
      .subscribe((annotationSegmentsCount) => {
        this.annotationSegmentsCount = annotationSegmentsCount;
      });

    this.annotationsFacade.annotationType$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationType) => {
      this.annotationType = annotationType;
    });

    this.updateNotetextValue$
      .pipe(
        takeWhile(() => this.alive),
        distinctUntilChanged(),
        debounceTime(1000)
      )
      .subscribe((selectedNoteTextValue) => {
        this.annotationsFacade.selectedAnnotationNoteTextChanged(selectedNoteTextValue);
      });

    this.updateAdderElevationValue$
      .pipe(
        takeWhile(() => this.alive),
        distinctUntilChanged(),
        debounceTime(1000)
      )
      .subscribe((selectedAdderElevationValue) => {
        this.annotationsFacade.selectedAnnotationAdderElevationChanged(selectedAdderElevationValue);
        this.adderOrElevationValue = selectedAdderElevationValue;
      });

    this.annotationsFacade.selectedAnnotationId$.pipe(takeWhile(() => this.alive)).subscribe((annotationId) => {
      if (annotationId) {
        this.annotationsFacade.countedValueByAnnotationId$.pipe(takeWhile(() => this.alive)).subscribe((counted) => {
          this.includeInCount = this.annotationCount?.counted === 0 ? false : counted;
        });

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

  onWorkspaceLabelChanged() {
    this.label.setValue((this.label.value || '').trim());
    if (this.label.invalid) {
      return;
    }
    this.annotationsFacade.selectedAnnotationWorkspaceLabelChanged(this.label.value);
  }

  onWorkspaceDetailScaleChanged(event: Scale) {
    this.annotationsFacade.selectedAnnotationWorkspaceDetailScaleChanged(event);
  }

  ngOnDestroy(): void {
    this.alive = false;
    this.unsubscribe.next();
  }

  onIncludeInCountChange(e) {
    this.annotationsFacade.includeInCount(e.target.checked);
  }

  onChangeNoteText(event: string) {
    if (event && this.previouseNoteTextValue != event) {
      this.updateNotetextValue.next(event);
    }
  }

  onChangeAdderElevation(event) {
    if (event && this.previouseAdderElevationValue !== event && this.updateAdderElevationForm.controls['adderOrElevationValue'].valid) {
      this.updateAdderElevationValue.next(Number(event));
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
      (this.adderElevationMode === 'Elevation' &&
        !this.selectedAnnotationIsAdder &&
        this.previouseAdderElevationValue > 0)
    );
  }
}
