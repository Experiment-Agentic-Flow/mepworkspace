import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  SCALE_TO_BE_CALIBRATED_ID,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss'],
  standalone: false,
})
export class AnnotationDetailsComponent implements OnInit, OnDestroy {
  annotationCount: { counted: number; totalCount: number };
  annotationGroupDetails: AnnotationGroup;
  annotationLength$: Observable<number>;
  adderInfo$ = this.annotationsFacade.selectedGroupAdderInfo$;
  annotationLengthUom: string;
  annotationSegmentsCount: { countedSegments: number; totalCount: number };
  annotationType: AnnotationGroupType;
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
  private updateSourceNameValue: Subject<string> = new Subject();
  private updateSourceNameValue$ = this.updateSourceNameValue.asObservable();
  unsubscribe = new Subject<void>();
  selectedAnnotationSegment: Annotation;
  includeInLength: boolean;
  groupId: string;
  customDescription: string = '';
  sourceName: string = '';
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

  private selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroups$.pipe(
    map((annotationGroups) => (annotationGroups.length === 1 ? annotationGroups[0] : undefined))
  );

  canApplyCustomDescription$ = this.selectedAnnotationGroup$.pipe(
    map((annotationGroup) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]);
    })
  );

  itemDescription$ = this.selectedAnnotationGroup$.pipe(
    map((annotationGroup) => {
      return annotationGroup?.description;
    })
  );

  canApplySourceName$ = combineLatest([this.selectedAnnotationGroup$, this.stateService.featureShowSourceName$]).pipe(
    map(([annotationGroup, featureShowSourceName]) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]) && featureShowSourceName;
    })
  );

  readonly enableAutoBranching = this.sharedGraphicalTakeoffFeatures.autoBranching();

  constructor(
    private annotationsFacade: AnnotationsFacade,
    formBuilder: FormBuilder,
    private scalesService: ScalesService,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private annotationObjectInfo: AnnotationObjectInfo,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures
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
    this.selectedAnnotationGroup$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationGroup) => {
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
        this.sourceName = this.annotationGroupDetails.sourceName || '';
      }
    });

    this.stateService.selectedDrawing$.pipe(takeUntil(this.unsubscribe)).subscribe((activeDrawing) => {
      this.annotationLengthUom = activeDrawing?.scale?.drawingUoM?.abbreviation;
    });

    this.annotationsFacade.annotationCount$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationCount) => {
      this.annotationCount = annotationCount;
    });

    this.annotationsFacade.selectedAnnotationSegmentsCount$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((annotationSegmentsCount) => {
        this.annotationSegmentsCount = annotationSegmentsCount;
      });

    this.annotationsFacade.annotationGroupType$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationType) => {
      this.annotationType = annotationType;
    });

    this.updateNoteTextValue$
      .pipe(takeUntil(this.unsubscribe), distinctUntilChanged(), debounceTime(1000))
      .subscribe((selectedNoteTextValue) => {
        this.annotationsFacade.selectedAnnotationNoteTextChanged(selectedNoteTextValue);
      });

    this.updateCustomDescriptionTextValue$
      .pipe(takeUntil(this.unsubscribe), distinctUntilChanged(), debounceTime(1000))
      .subscribe((customDescription: string) => {
        this.annotationsFacade.updateAnnotationProperties({
          groupId: this.groupId,
          customDescription: customDescription,
        });
      });

    this.updateSourceNameValue$
      .pipe(takeUntil(this.unsubscribe), distinctUntilChanged(), debounceTime(1000))
      .subscribe((sourceName: string) => {
        this.annotationsFacade.updateAnnotationProperties({
          groupId: this.groupId,
          sourceName: sourceName,
        });
      });

    this.annotationsFacade.selectedAnnotationId$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationId) => {
      if (annotationId) {
        this.annotationsFacade.countedValueByAnnotationId$.pipe(takeUntil(this.unsubscribe)).subscribe((counted) => {
          this.includeInCount = this.annotationCount?.counted === 0 ? false : counted;
        });
      }
    });

    this.isIsometricDrawingScale$ = this.stateService.isCurrentDrawingScaleIsometric$;

    this.scales$ = this.scalesService.scales$.pipe(
      withLatestFrom(this.isIsometricDrawingScale$),
      map(([scales, isIsoScale]) => {
        const scalesFiltered = isIsoScale ? scales : scales.filter((s) => s.scaleType !== ScaleType.NoScale);
        return [...scalesFiltered];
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

  onChangeSourceNameText(sourceName: string) {
    this.updateSourceNameValue.next(sourceName);
  }

  onCalibrate() {
    this.onWorkspaceDetailScaleChanged({ id: SCALE_TO_BE_CALIBRATED_ID } as Scale);
  }

  private setCanDisplayAreaAndPerimeter() {
    const groupType = this.annotationGroupDetails?.annotations[0]?.groupType;

    this.canDisplayAreaAndPerimeter =
      groupType === AnnotationGroupType.circle ||
      groupType === AnnotationGroupType.rectangle ||
      groupType === AnnotationGroupType.polygon ||
      groupType === AnnotationGroupType.areaTakeoff;
  }

  get canShowAnnotationBadge(): boolean {
    return [
      AnnotationGroupType.lengthTakeoff,
      AnnotationGroupType.autoCountTakeoff,
      AnnotationGroupType.manualCountTakeoff,
      AnnotationGroupType.areaTakeoff,
    ].includes(this.annotationType);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
