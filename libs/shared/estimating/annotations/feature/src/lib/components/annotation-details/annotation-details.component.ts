import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  SCALE_TO_BE_CALIBRATED_ID,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, takeUntil, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss'],
})
export class AnnotationDetailsComponent implements OnInit, OnDestroy {
  alive = true;
  annotationCount: { counted: number; totalCount: number };
  annotationGroupDetails: AnnotationGroup;
  annotationLength$: Observable<number>;
  adderInfo$ = this.annotationsFacade.selectedGroupAdderInfo$;
  annotationLengthUom: string;
  annotationSegmentsCount: { countedSegments: number; totalCount: number };
  annotationType: string;
  enableAnnotationPropertiesFeature$: Observable<boolean>;
  form: FormGroup;
  includeInCount: boolean;
  isIsometricDrawingScale$: Observable<Boolean>;
  previousNoteTextValue: string;
  previousText: boolean = false;
  scales$: Observable<Scale[]>;
  updateNoteForm: FormGroup;
  updateNoteTextValue: Subject<string> = new Subject();
  updateNoteTextValue$ = this.updateNoteTextValue.asObservable();
  private updateCustomDescriptionTextValue: Subject<string> = new Subject();
  private updateCustomDescriptionTextValue$ = this.updateCustomDescriptionTextValue.asObservable();
  private updateAnnotationTagValue: Subject<string> = new Subject();
  private updateAnnotationTagValue$ = this.updateAnnotationTagValue.asObservable();
  unsubscribe = new Subject<void>();
  selectedAnnotationSegment: Annotation;
  includeInLength: boolean;
  groupId: string;
  customDescription: string = '';
  annotationTag: string = '';
  canDisplayAreaAndPerimeter = false;

  get detailScale() {
    return this.form.get('detailScale');
  }
  get label() {
    return this.form.get('label');
  }
  get text() {
    return this.updateNoteForm.get('text');
  }

  canApplyCustomDescription$ = this.annotationsFacade.selectedAnnotationGroup$.pipe(
    map((annotationGroup) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]);
    })
  );

  canApplyAnnotationTag$ = combineLatest([this.annotationsFacade.selectedAnnotationGroup$, this.stateService.featureRecommendedProducts$]).pipe(
    map(([annotationGroup, featureRecommendedProducts]) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]) && featureRecommendedProducts;
    })
  );

  constructor(
    private annotationsFacade: AnnotationsFacade,
    formBuilder: FormBuilder,
    private scalesService: ScalesService,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private annotationObjectInfo: AnnotationObjectInfo
  ) {
    this.form = formBuilder.group({
      label: ['', [Validators.required]],
      detailScale: [null, [Validators.required]],
    });

    this.updateNoteForm = formBuilder.group({
      text: [''],
    });

    this.annotationLength$ = this.annotationsFacade.annotationLength$;
  }

  ngOnInit(): void {
    this.annotationsFacade.selectedAnnotationGroup$.pipe(takeWhile(() => this.alive)).subscribe((annotationGroup) => {
      this.annotationGroupDetails = annotationGroup;

      const firstAnnotation = this.annotationGroupDetails?.annotations[0];
      if (firstAnnotation) {
        this.setCanDisplayAreaAndPerimeter();

        this.groupId = firstAnnotation.groupId;
        const detailScale: Scale = 'detailScale' in firstAnnotation ? firstAnnotation.detailScale : undefined;
        this.detailScale.setValue(detailScale?.name);
        this.label.setValue('label' in firstAnnotation ? firstAnnotation.label : undefined);
        this.customDescription = this.annotationGroupDetails.customDescription || '';
        if (firstAnnotation.groupType === AnnotationGroupType.note) {
          this.previousNoteTextValue = firstAnnotation.text;
          this.text.setValue(firstAnnotation.text);
        }
        this.annotationTag = this.annotationGroupDetails.annotationTag;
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

    this.annotationsFacade.annotationGroupType$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationType) => {
      this.annotationType = annotationType;
    });

    this.updateNoteTextValue$
      .pipe(
        takeWhile(() => this.alive),
        distinctUntilChanged(),
        debounceTime(1000)
      )
      .subscribe((selectedNoteTextValue) => {
        this.annotationsFacade.selectedAnnotationNoteTextChanged(selectedNoteTextValue);
      });

    this.updateCustomDescriptionTextValue$
      .pipe(
        takeWhile(() => this.alive),
        distinctUntilChanged(),
        debounceTime(1000)
      )
      .subscribe((customDescription: string) => {
        this.annotationsFacade.updateAnnotationProperties({
          groupId: this.groupId,
          customDescription: customDescription,
        });
      });

      this.updateAnnotationTagValue$
      .pipe(
        takeWhile(() => this.alive),
        distinctUntilChanged(),
        debounceTime(1000)
      )
      .subscribe((annotationTag: string) => {
        this.annotationsFacade.updateAnnotationProperties({
          groupId: this.groupId,
          annotationTag: annotationTag,
        });
      });

    this.annotationsFacade.selectedAnnotationId$.pipe(takeWhile(() => this.alive)).subscribe((annotationId) => {
      if (annotationId) {
        this.annotationsFacade.countedValueByAnnotationId$.pipe(takeWhile(() => this.alive)).subscribe((counted) => {
          this.includeInCount = this.annotationCount?.counted === 0 ? false : counted;
        });
      }
    });

    this.isIsometricDrawingScale$ = this.stateService.isCurrentDrawingScaleIsometric$;
    const calibratedScale = {
      id: SCALE_TO_BE_CALIBRATED_ID,
      name: this.translocoService.translate('sharedAnnotations.canvas.calibratedScaleName'),
    } as Scale;

    this.scales$ = this.scalesService.scales$.pipe(
      withLatestFrom(this.isIsometricDrawingScale$),
      map(([scales, isIsoScale]) => {
        const scalesFiltered = isIsoScale ? scales : scales.filter((s) => s.scaleType !== ScaleType.NoScale);
        return [...scalesFiltered, calibratedScale];
      })
    );

    this.annotationsFacade.selectedAnnotationSegmentDetails$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedAnnotationSegmentDetails) => {
        this.selectedAnnotationSegment = selectedAnnotationSegmentDetails?.annotation;
        this.includeInLength = selectedAnnotationSegmentDetails?.includeInLength;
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

  onIncludeInLengthChange(e) {
    this.annotationsFacade.includeInLength(e.target.checked);
  }

  onChangeNoteText(event: string) {
    if (event && this.previousNoteTextValue != event) {
      this.updateNoteTextValue.next(event);
    }
  }

  onChangeCustomDescriptionText(description: string) {
    this.updateCustomDescriptionTextValue.next(description);
  }

  onChangeAnnotationTagText(annotationTag: string) {
    this.updateAnnotationTagValue.next(annotationTag);
  }

  private setCanDisplayAreaAndPerimeter() {
    const groupType = this.annotationGroupDetails?.annotations[0]?.groupType;

    this.canDisplayAreaAndPerimeter =
      groupType === AnnotationsConstants.GROUP_TYPE.circle ||
      groupType === AnnotationsConstants.GROUP_TYPE.rectangle ||
      groupType === AnnotationsConstants.GROUP_TYPE.connectedPolygon ||
      groupType === AnnotationsConstants.GROUP_TYPE.areaAnnotation;
  }

  get canShowAnnotationBadge(): boolean {
    const { connectedLine, searchResults, pointGroup, areaAnnotation } = AnnotationsConstants.GROUP_TYPE;
    return [connectedLine, searchResults, pointGroup, areaAnnotation].includes(this.annotationType);
  }
}
