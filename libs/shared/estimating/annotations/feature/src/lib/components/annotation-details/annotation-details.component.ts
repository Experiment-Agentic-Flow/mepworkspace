import { Component, computed, effect } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroupType,
  AnnotationType,
  SCALE_TO_BE_CALIBRATED_ID,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { combineLatest } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss'],
  standalone: false,
})
export class AnnotationDetailsComponent {
  readonly selectedAnnotationGroup = computed(() => {
    const groups = this.annotationsFacade.selectedAnnotationGroups();
    // This component is only displayed when a single annotation group is selected (it does not support showing and
    // editing properties of multiple groups at a time).
    return groups.length === 1 ? groups[0] : undefined;
  });
  private readonly selectedAnnotationGroup$ = toObservable(this.selectedAnnotationGroup);

  private readonly firstAnnotation = computed(() => {
    const group = this.selectedAnnotationGroup();
    if (!group) {
      return undefined;
    }

    const selectedAnnotationIds = this.annotationsFacade.selectedAnnotationIds();
    const firstSelectedAnnotation = group.annotations.find((a) => selectedAnnotationIds.includes(a.id));
    return firstSelectedAnnotation;
  });
  private readonly groupId = computed(() => this.selectedAnnotationGroup()?.id);
  readonly groupType = computed(() => this.firstAnnotation()?.groupType);

  readonly annotationCount = this.annotationsFacade.annotationCount;
  readonly annotationLength$ = this.annotationsFacade.annotationLength$;
  readonly adderInfo$ = this.annotationsFacade.selectedGroupAdderInfo$;
  readonly annotationLengthUom = computed(() => this.drawingsApi.selectedDrawing()?.scale?.drawingUoM?.abbreviation);
  readonly annotationSegmentsCount = this.annotationsFacade.selectedAnnotationSegmentsCount;
  readonly counted = computed(() => {
    const annotation = this.firstAnnotation();
    return annotation && 'counted' in annotation ? annotation.counted : false;
  });
  readonly isIsometricDrawingScale$ = this.stateService.isCurrentDrawingScaleIsometric$;
  private readonly previousNoteTextValue = computed(() => {
    const annotation = this.firstAnnotation();
    return annotation?.type === AnnotationType.note ? annotation.text : '';
  });
  readonly scales$ = this.scalesService.scales$.pipe(
    withLatestFrom(this.isIsometricDrawingScale$),
    map(([scales, isIsoScale]) => {
      const scalesFiltered = isIsoScale ? scales : scales.filter((s) => s.scaleType !== ScaleType.NoScale);
      return [...scalesFiltered];
    })
  );
  readonly selectedAnnotationSegment = computed(
    () => this.annotationsFacade.selectedAnnotationSegmentDetails()?.annotation
  );
  readonly customDescription = computed(() => this.selectedAnnotationGroup()?.customDescription || '');
  readonly sourceName = computed(() => this.selectedAnnotationGroup()?.sourceName || '');

  readonly canDisplayAreaAndPerimeter = computed(() => {
    const groupType = this.groupType();
    return (
      groupType === AnnotationGroupType.circle ||
      groupType === AnnotationGroupType.rectangle ||
      groupType === AnnotationGroupType.polygon ||
      groupType === AnnotationGroupType.areaTakeoff
    );
  });
  readonly area = computed(() => {
    const annotation = this.firstAnnotation();
    return annotation && 'area' in annotation ? annotation.area : undefined;
  });
  readonly perimeter = computed(() => {
    const annotation = this.firstAnnotation();
    return annotation && 'length' in annotation ? annotation.length : undefined;
  });

  readonly workspaceForm = this.formBuilder.group({
    label: ['', [Validators.required]],
    detailScale: [null as WorkspaceDetailScale['name'], [Validators.required]],
  });
  private get detailScale() {
    return this.workspaceForm.get('detailScale');
  }
  get label() {
    return this.workspaceForm.get('label');
  }

  readonly noteForm = this.formBuilder.group({
    text: [''],
  });
  private get text() {
    return this.noteForm.get('text');
  }

  readonly canApplyCustomDescription$ = this.selectedAnnotationGroup$.pipe(
    map((annotationGroup) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]);
    })
  );

  readonly itemDescription$ = this.selectedAnnotationGroup$.pipe(
    map((annotationGroup) => {
      return annotationGroup?.description;
    })
  );

  readonly canApplySourceName$ = combineLatest([
    this.selectedAnnotationGroup$,
    this.stateService.featureShowSourceName$,
  ]).pipe(
    map(([annotationGroup, featureShowSourceName]) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]) && featureShowSourceName;
    })
  );

  readonly canShowAnnotationBadge = computed(() =>
    [
      AnnotationGroupType.lengthTakeoff,
      AnnotationGroupType.autoCountTakeoff,
      AnnotationGroupType.manualCountTakeoff,
      AnnotationGroupType.areaTakeoff,
    ].includes(this.groupType())
  );

  readonly canEnableAutoBranching = computed(
    () =>
      [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff].includes(this.groupType()) &&
      this.sharedGraphicalTakeoffFeatures.autoBranching()
  );

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationsFacade: AnnotationsFacade,
    private drawingsApi: DrawingsApi,
    private formBuilder: FormBuilder,
    private scalesService: ScalesService,
    private stateService: StateService,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures
  ) {
    effect(() => {
      const firstAnnotation = this.firstAnnotation();
      if (!firstAnnotation) {
        return;
      }

      this.detailScale.setValue('detailScale' in firstAnnotation ? firstAnnotation.detailScale?.name : undefined);
      this.label.setValue('label' in firstAnnotation ? firstAnnotation.label : undefined);
      this.text.setValue('text' in firstAnnotation ? firstAnnotation.text : undefined);
    });
  }

  onWorkspaceLabelChanged() {
    this.label.setValue((this.label.value || '').trim());
    if (this.label.invalid) {
      return;
    }

    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      group.annotations.forEach((annotation) => {
        if (
          annotation.groupType === AnnotationGroupType.rectangularWorkspace ||
          annotation.groupType === AnnotationGroupType.polygonWorkspace
        ) {
          annotation.label = this.label.value;
        }
      });
    });
  }

  onWorkspaceDetailScaleChanged(scale: WorkspaceDetailScale) {
    this.annotationsFacade.selectedAnnotationWorkspaceDetailScaleChanged(scale);
  }

  onIncludeInCountChange(e: Event) {
    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      this.annotationsFacade.updateHelper.updateGroup_setCircleCounted(
        group,
        this.annotationsFacade.selectedAnnotationIds(),
        (e.target as HTMLInputElement).checked
      );
    });
  }

  onIncludeInLengthChange(e: Event) {
    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      this.annotationsFacade.updateHelper.updateGroup_setLineCounted(
        group,
        this.annotationsFacade.selectedAnnotationIds(),
        (e.target as HTMLInputElement).checked
      );
    });
  }

  onChangeNoteText(text: string) {
    if (!text || this.previousNoteTextValue() === text) {
      return;
    }

    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      group.annotations.forEach((annotation) => {
        if (annotation.groupType === AnnotationGroupType.note) {
          annotation.text = text;
        }
      });
    });
  }

  onChangeCustomDescriptionText(customDescription: string) {
    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      group.customDescription = customDescription;
    });
  }

  onChangeSourceNameText(sourceName: string) {
    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      group.sourceName = sourceName;
    });
  }

  onCalibrate() {
    this.onWorkspaceDetailScaleChanged({ id: SCALE_TO_BE_CALIBRATED_ID } as WorkspaceDetailScale);
  }
}
