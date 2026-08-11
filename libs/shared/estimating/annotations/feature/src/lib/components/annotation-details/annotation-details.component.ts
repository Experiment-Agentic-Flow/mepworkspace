import { Component, computed, effect, ChangeDetectionStrategy } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroupType,
  AnnotationGroupWith,
  AnnotationType,
  EndPoint,
  SCALE_TO_BE_CALIBRATED_ID,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  PathwayIntersectionHelper,
} from '@hcworkspace/shared/estimating/annotations/util';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  SharedGraphicalTakeoffApi,
  SharedGraphicalTakeoffFeatures,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { verticalLength } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { combineLatest } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationDetailsComponent {
  readonly annotationGroups = computed(() => this.annotationsFacade.annotationGroups());
  readonly selectedAnnotationGroup = computed(() => {
    const selectedAnnotationGroups = this.annotationsFacade.selectedAnnotationGroups();
    // This component is only displayed when a single annotation group is selected (it does not support showing and
    // editing properties of multiple groups at a time).
    return selectedAnnotationGroups.length === 1 ? selectedAnnotationGroups[0] : undefined;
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

  readonly selectedCountAnnotations = this.annotationsFacade.selectedCountAnnotations;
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
  readonly customDescription = computed(() => {
    const group = this.selectedAnnotationGroup();
    return (group && 'customDescription' in group && group.customDescription) || '';
  });
  readonly sourceName = computed(() => {
    const group = this.selectedAnnotationGroup();
    return (group && 'sourceName' in group && group.sourceName) || '';
  });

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
      return (annotationGroup && 'description' in annotationGroup && annotationGroup.description) || '';
    })
  );

  readonly isPathwayAnnotation = computed(() => this.groupType() === AnnotationGroupType.pathway);
  readonly canApplyRequiredDescription = computed(() =>
    [AnnotationGroupType.pathway, AnnotationGroupType.avoidanceArea].includes(this.groupType())
  );

  readonly requiredDescriptionForm = new FormGroup({
    customDescription: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, this.noWhitespaceValidator],
    }),
  });

  readonly measurementsFollowingPathway = computed(() => {
    const selectedPathway = this.selectedAnnotationGroup();

    // Only calculate if a pathway is selected
    if (!selectedPathway || selectedPathway.annotations?.[0]?.groupType !== AnnotationGroupType.pathway) {
      return [];
    }

    const followingGroups = this.pathwayIntersectionHelper.getMeasurementsFollowingPathway(
      this.annotationGroups(),
      selectedPathway
    );

    return followingGroups.map((group) => {
      const quantities = this.annotationQuantityProcessor.getMeasurementQuantities(group);

      return {
        id: group.id,
        description:
          ('description' in group && group.description) ||
          ('customDescription' in group && group.customDescription) ||
          '',
        isLinked: Boolean('estimateLineItemId' in group && group.estimateLineItemId),
        totalLength: quantities.countedLength,
      };
    });
  });

  readonly annotationIconSrc = this.assetPath('annotation.svg');

  readonly canApplySourceName$ = combineLatest([
    this.selectedAnnotationGroup$,
    this.stateService.featureShowSourceName$,
  ]).pipe(
    map(([annotationGroup, featureShowSourceName]) => {
      return this.annotationObjectInfo.isTakeoffType(annotationGroup?.annotations[0]) && featureShowSourceName;
    })
  );

  readonly isTakeoff = computed(() =>
    [
      AnnotationGroupType.lengthTakeoff,
      AnnotationGroupType.autoCountTakeoff,
      AnnotationGroupType.manualCountTakeoff,
      AnnotationGroupType.areaTakeoff,
    ].includes(this.groupType())
  );

  readonly isLinked = computed(() => {
    const group = this.selectedAnnotationGroup();
    return Boolean(group && 'estimateLineItemId' in group && group.estimateLineItemId);
  });

  readonly canEnableAutoBranching = computed(
    () =>
      this.annotationObjectInfo.supportSetEndpoint(this.firstAnnotation()) &&
      this.sharedGraphicalTakeoffFeatures.autoBranching() &&
      this.annotationsFacade.selectedAnnotationIds()?.length === 1
  );

  readonly endPointForm: FormGroup<{ name: FormControl<string>; adder: FormControl<number> }> = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, this.noWhitespaceValidator],
    }),
    adder: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.min(0)],
    }),
  });

  private noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    const raw = (control.value ?? '') as string;
    if (raw.length > 0 && raw.trim().length === 0) {
      return { whitespace: true };
    }
    return null;
  }

  readonly endpoint = computed(() => {
    const firstAnnotation = this.firstAnnotation();

    if (!firstAnnotation || !('endPoint' in firstAnnotation)) {
      return null;
    }

    return firstAnnotation.endPoint;
  });

  readonly endPointName = computed(() => {
    return this.endpoint()?.name;
  });

  readonly isAdderMode = computed(() => this.stateService.canvasSettings().verticalLength === verticalLength.adder);

  readonly endPointAdder = computed(() => {
    return this.endpoint()?.adder ?? 0;
  });

  readonly isSetEndpointDisabled = computed(() => {
    return this.drawingsApi.selectedDrawing()?.scale.scaleType === ScaleType.NoScale;
  });

  hoverMeasurementId = null;

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationsFacade: AnnotationsFacade,
    private drawingsApi: DrawingsApi,
    private formBuilder: FormBuilder,
    private scalesService: ScalesService,
    private stateService: StateService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private pathwayIntersectionHelper: PathwayIntersectionHelper,
    private annotationQuantityProcessor: AnnotationQuantityProcessor
  ) {
    effect(() => {
      const firstAnnotation = this.firstAnnotation();
      if (!firstAnnotation) {
        return;
      }

      this.workspaceForm.controls.detailScale.setValue(
        'detailScale' in firstAnnotation ? firstAnnotation.detailScale?.name : undefined
      );
      this.workspaceForm.controls.label.setValue('label' in firstAnnotation ? firstAnnotation.label : undefined);
      this.text.setValue('text' in firstAnnotation ? firstAnnotation.text : undefined);

      this.endPointForm.controls.name.setValue('endPoint' in firstAnnotation ? firstAnnotation.endPoint?.name : '', {
        emitEvent: false,
      });
      this.requiredDescriptionForm.controls.customDescription.setValue(this.customDescription(), { emitEvent: false });
    });
  }

  onWorkspaceLabelChanged() {
    if (this.workspaceForm.controls.label.invalid) {
      return;
    }

    const label = this.workspaceForm.controls.label.value?.trim() || '';

    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      group.annotations.forEach((annotation) => {
        if (
          annotation.groupType === AnnotationGroupType.rectangularWorkspace ||
          annotation.groupType === AnnotationGroupType.polygonWorkspace
        ) {
          annotation.label = label;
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
      (group as AnnotationGroupWith<'customDescription'>).customDescription = customDescription;
    });
  }

  onChangeSourceNameText(sourceName: string) {
    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      (group as AnnotationGroupWith<'sourceName'>).sourceName = sourceName;
    });
  }

  onCalibrate() {
    this.onWorkspaceDetailScaleChanged({ id: SCALE_TO_BE_CALIBRATED_ID } as WorkspaceDetailScale);
  }

  setShowAddEndpointPopup(show: boolean) {
    if (this.isSetEndpointDisabled()) {
      return;
    }

    this.sharedGraphicalTakeoffApi.setShowAddEndpointPopup(show);
  }

  onDeleteEndpointName() {
    this.updateAnnotationEndpoint(() => null);
  }

  onChangeEndpointName(name: string) {
    if (this.endPointForm.invalid) {
      return;
    }

    const trimmedName = name?.trim();
    if (!trimmedName) {
      return;
    }

    this.updateAnnotationEndpoint((prevEndpoint) => ({ ...prevEndpoint, name: trimmedName }));
  }

  onChangeRequiredCustomDescriptionText(customDescription: string) {
    if (this.requiredDescriptionForm.invalid) {
      return;
    }
    const trimmedDescription = customDescription.trim();

    if (trimmedDescription === this.customDescription()) {
      return;
    }

    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      (group as AnnotationGroupWith<'customDescription'>).customDescription = trimmedDescription;
    });
  }

  onMeasurementHover(measurementId: string): void {
    this.hoverMeasurementId = measurementId;
    this.sharedGraphicalTakeoffApi.highlightAnnotationGroupOnHover(measurementId);
  }

  onMeasurementLeave(): void {
    this.hoverMeasurementId = null;
    this.sharedGraphicalTakeoffApi.clearAnnotationGroupHighlight();
  }

  onSelectAnnotationGroup(measurementId: string) {
    this.sharedGraphicalTakeoffApi.selectAnnotationsByMeasurementIdsOnDrawing(
      [measurementId],
      this.drawingsApi.selectedDrawing().id,
      false
    );
  }

  onChangeEndpointAdder(value: string) {
    const numValue = value !== '' ? Number(value) : 0;
    this.endPointForm.controls.adder.setValue(numValue);
    if (this.endPointForm.controls.adder.invalid) {
      return;
    }
    this.updateAnnotationEndpoint((prevEndpoint) => ({ ...prevEndpoint, adder: numValue }));
  }

  private updateAnnotationEndpoint(update: (prevEndpoint: EndPoint) => EndPoint) {
    const idToUpdate = this.firstAnnotation().id;
    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId(), (group) => {
      group.annotations.forEach((annotation: Annotation) => {
        if (
          annotation.id === idToUpdate &&
          (annotation.groupType === AnnotationGroupType.manualCountTakeoff ||
            annotation.groupType === AnnotationGroupType.autoCountTakeoff)
        ) {
          annotation.endPoint = update(annotation.endPoint);
        }
      });
    });
  }

  private assetPath(fileName: string) {
    return `/assets/estimation/images/${fileName}`;
  }
}
