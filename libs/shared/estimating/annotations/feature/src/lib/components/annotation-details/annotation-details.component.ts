import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  SCALE_TO_BE_CALIBRATED_ID,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Observable, Subject } from 'rxjs';
import { map, takeWhile, takeUntil, distinctUntilChanged, debounceTime, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { ScalesService } from '../../services/scales.service';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/scales/model';
const { GROUP_TYPE } = AnnotationsConstants;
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
  annotationLengthUom: string;
  annotationSegmentsCount: { countedSegments: number; totalCount: number };
  annotationType: string;
  enableAnnotationPropertiesFeature$: Observable<boolean>;
  form: FormGroup;
  descriptionForm: FormGroup;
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
  unsubscribe = new Subject();
  selectedAnnotationSegment: Annotation;
  includeInLength: boolean;
  groupId: string;

  get detailScale() {
    return this.form.get('detailScale');
  }
  get label() {
    return this.form.get('label');
  }
  get text() {
    return this.updateNoteForm.get('text');
  }
  get customDescription() {
    return this.descriptionForm.get('customDescription');
  }

  canApplyCustomDescription$ = this.annotationsFacade.selectedAnnotationGroup$.pipe(
    map((annotationGroup) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]);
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

    this.descriptionForm = formBuilder.group({
      customDescription: ['', [Validators.required]],
    });

    this.updateNoteForm = formBuilder.group({
      text: [''],
    });

    this.enableAnnotationPropertiesFeature$ = this.stateService.featureAnnotationProperties$;
    this.annotationLength$ = this.annotationsFacade.annotationLength$;
  }

  ngOnInit(): void {
    this.annotationsFacade.selectedAnnotationGroup$.pipe(takeWhile(() => this.alive)).subscribe((annotationGroup) => {
      this.annotationGroupDetails = annotationGroup;
      if (this.annotationGroupDetails?.annotations[0]) {
        this.groupId = this.annotationGroupDetails.annotations[0].groupId;
        const detailScale: Scale = this.annotationGroupDetails.annotations[0].detailScale as any;
        this.detailScale.setValue(detailScale?.name);
        this.label.setValue(this.annotationGroupDetails.annotations[0].label);
        this.customDescription.setValue(this.annotationGroupDetails.customDescription);
        if (this.annotationGroupDetails.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.stickyNote) {
          this.previousNoteTextValue = this.annotationGroupDetails.annotations[0].text;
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
    if (description) {
      this.updateCustomDescriptionTextValue.next(description);
    }
  }

  canDisplayAreaAndPerimeter() {
    const groupType = this.annotationGroupDetails?.annotations[0].groupType;
    return (
      groupType === AnnotationsConstants.GROUP_TYPE.circle ||
      groupType === AnnotationsConstants.GROUP_TYPE.rectangle ||
      groupType === AnnotationsConstants.GROUP_TYPE.connectedPolygon ||
      groupType === AnnotationsConstants.GROUP_TYPE.areaAnnotation
    );
  }

  get canShowAnnotationBadge(): boolean {
    const { connectedLine, searchResults, pointGroup, areaAnnotation } = AnnotationsConstants.GROUP_TYPE;
    return [connectedLine, searchResults, pointGroup, areaAnnotation].includes(this.annotationType);
  }
}
