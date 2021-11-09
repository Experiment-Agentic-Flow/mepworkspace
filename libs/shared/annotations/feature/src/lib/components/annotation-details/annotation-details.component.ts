import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup, SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/annotations/model';
import { Observable } from 'rxjs';
import { filter, map, takeWhile, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { ScalesService } from '../../services/scales.service';
import { Scale } from '@hcworkspace/shared/drawings/data-access';

@Component({
  selector: 'mep-annotation-details',
  templateUrl: './annotation-details.component.html',
  styleUrls: ['./annotation-details.component.scss']
})
export class AnnotationDetailsComponent implements OnInit, OnDestroy {

  alive = true;
  annotationGroupDetails: AnnotationGroup;
  enableAnnotationPropertiesFeature$: Observable<boolean>;
  annotationType: string;
  annotationLength$: Observable<number>;
  annotationLengthUom: string;
  annotationCount: {counted:number, totalCount:number};
  scales$: Observable<Scale[]>;
  form: FormGroup;

  get label() {
    return this.form.get('label');
  }

  get detailScale() {
    return this.form.get('detailScale');
  }

  constructor(private stateService: StateService, private annotationsFacade: AnnotationsFacade, formBuilder: FormBuilder, translocoService: TranslocoService, scalesService: ScalesService) {
    this.form = formBuilder.group({
      label: ['', [Validators.required]],
      detailScale: [null, [Validators.required]],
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
    this.annotationsFacade.selectedAnnotationGroup$.pipe(takeWhile(() => this.alive)).subscribe(annotationGroup => {
      this.annotationGroupDetails = annotationGroup;
      if (this.annotationGroupDetails?.annotations[0]) {
        this.setDetailScaleValue(this.annotationGroupDetails.annotations[0].detailScale as any);
        this.label.setValue(this.annotationGroupDetails.annotations[0].label);
      }
    });

    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe(activeDrawing => {
      this.annotationLengthUom = activeDrawing?.scale?.drawingUoM?.abbreviation;
    });

    this.annotationsFacade.annotationCount$.pipe(takeWhile(() => this.alive)).subscribe(annotationCount => {
      this.annotationCount = annotationCount;
    });

    this.annotationsFacade.annotationType$.pipe(takeWhile(() => this.alive)).subscribe(annotationType => {
      this.annotationType = annotationType;
    });
  }

  private setDetailScaleValue(detailScale: Scale) {
    const detailScaleId = detailScale?.id;
    if (!detailScaleId) {
      return;
    }

    this.scales$
      .pipe(
        take(1),
        map((scales: Scale[]) => scales.find((scale) => scale?.id === detailScaleId)),
        filter((scale) => Boolean(scale))
      )
      .subscribe((scale) => {
        this.detailScale.setValue(scale);
      });
  }

  onWorkspaceDataChange(event: string | Scale) {
    const workspace: { label: string, detailScale: Scale } = { label: '', detailScale: undefined};

    if (typeof event !== 'string') {
      workspace.detailScale = event;
      workspace.label = this.label.value;
    } else {
      workspace.label = event;
      workspace.detailScale = this.detailScale.value;
    }
    this.annotationsFacade.selectedAnnotationWorkspaceDataChange(workspace);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
