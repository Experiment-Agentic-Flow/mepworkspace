import { Component, computed, effect, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { defaultKnownLength } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasManager,
  PendingWorkspaceCalibration,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { filter, Subject, take, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-calibrate-scale',
  templateUrl: './calibrate-scale.component.html',
  styleUrls: ['./calibrate-scale.component.scss'],
})
export class CalibrateScalePaneComponent implements OnInit, OnDestroy {
  readonly paneForm = this.formBuilder.group({
    paneInput: [undefined as number, [Validators.min(0.001), Validators.max(9999999999.999)]],
  });
  activeDrawing: Drawing = null;

  private calculatedScale: any;
  private disableSubmit = computed(() => !this.sharedGraphicalTakeoffFacade.presentCalculatedScale());

  @Output() scaleChangeCancelled: EventEmitter<any> = new EventEmitter<any>();

  isSubmitDisabled = false;
  isCalibratePaneVisible = false;
  currentScale = null;
  knownLength = defaultKnownLength;
  isMetric = defaultKnownLength.uom.isMetric;
  titleText: string;

  readonly activeDrawing$ = this.drawingsApi.selectedDrawing$;
  readonly pendingWorkspaceCalibration$ = this.sharedGraphicalTakeoffFacade.getPendingCalibration$;
  readonly unsubscribe = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private canvasManager: CanvasManager,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private translocoService: TranslocoService,
    private annotationsFacade: AnnotationsFacade,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    const valueChanges = toSignal(this.paneForm.valueChanges);

    effect(() => {
      this.calculatedScale = this.sharedGraphicalTakeoffFacade.presentCalculatedScale();
      this.focusCalibratePaneInput();
    });

    effect(() => {
      if (this.disableSubmit()) {
        this.isSubmitDisabled = true;
      } else if (!this.disableSubmit() && valueChanges()) {
        this.isSubmitDisabled = Boolean(this.paneInput.errors);
      }
    });
  }

  ngOnInit() {
    this.activeDrawing$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        this.activeDrawing = drawing;
      });

    this.estimatesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.isMetric = selectedEstimate.measurementSystem === MeasurementSystem.MetricScale;
      this.knownLength = {
        ...this.knownLength,
        uom: this.getUnitOfMeasureForKnownLength(this.isMetric),
      };
    });

    this.pendingWorkspaceCalibration$.pipe(takeUntil(this.unsubscribe)).subscribe((pendingCalibration) => {
      if (pendingCalibration) {
        this.titleText = this.translocoService.translate(
          'saveCallback' in pendingCalibration
            ? 'sharedGraphicalTakeoffFeature.drawings.calibrate.titleWorkspace'
            : 'sharedGraphicalTakeoffFeature.drawings.calibrate.title'
        );
        this.startCalibration();
      }
    });

    //scale may be null for the first time.
    this.drawingsApi.activeDrawingScale$
      ?.pipe(takeUntil(this.unsubscribe))
      .subscribe((scale) => (this.currentScale = scale));
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  public get paneInput() {
    return this.paneForm.get('paneInput') || undefined;
  }

  clearPaneInput() {
    this.paneForm.reset();
  }

  onInputChanged($event) {
    this.knownLength.value = Number(($event.target as HTMLInputElement).value);
    this.canvasManager.setCalibrateKnownLength(this.knownLength);
  }

  startCalibration() {
    this.enableCalibrateCanvasCss();
    this.isCalibratePaneVisible = true;
    this.enableCalibrateScaleMode();
  }

  onCalibrateCancel() {
    this.paneForm.reset();
    const calibration = this.sharedGraphicalTakeoffFacade.pendingCalibration();
    if ('cancelCallback' in calibration) {
      calibration.cancelCallback();
    } else {
      setTimeout(() => {
        this.scaleChangeCancelled.emit();
      }, 5);
    }

    this.disableCalibrateScaleMode();
  }

  onCalibrateComplete() {
    if (!this.calculatedScale) {
      return;
    }

    this.paneForm.reset();
    this.setCalculatedScaleProperties();

    const calibration = this.sharedGraphicalTakeoffFacade.pendingCalibration();
    if ('saveCallback' in calibration) {
      this.applyCalculatedScaleToPendingWorkspace(calibration);
    } else {
      this.applyCalculatedScaleToActiveDrawing();
    }

    this.disableCalibrateScaleMode();
  }

  private enableCalibrateCanvasCss() {
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.classList.add('canvas-calibrate');
  }

  private enableCalibrateScaleMode() {
    this.canvasManager.calibrateScaleMode();
  }

  private disableCalibrateCanvasCss() {
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.classList.remove('canvas-calibrate');
  }

  private disableCalibrateScaleMode() {
    this.isCalibratePaneVisible = false;
    this.disableCalibrateCanvasCss();
    this.calculatedScale = null;
    this.sharedGraphicalTakeoffFacade.setPendingCalibration(undefined);

    this.canvasManager.cleanupCalibration();
  }

  private setCalculatedScaleProperties() {
    this.calculatedScale.name = this.generateScaleName(this.calculatedScale);
    this.calculatedScale.id = Guid.create().toString();
    this.calculatedScale.drawingId = this.activeDrawing.id;
  }

  private generateScaleName(calibratedScale: Scale) {
    if (calibratedScale.drawingUoM.isMetric) {
      return `${(calibratedScale.screenLength / 1.0).toFixed(2)}cm = ${(calibratedScale.drawingLength / 1.0).toFixed(
        2
      )}m`;
    }

    return `1" = ` + calibratedScale.drawingLength + `'`;
  }

  private applyCalculatedScaleToPendingWorkspace(calibration: PendingWorkspaceCalibration) {
    calibration.saveCallback(this.calculatedScale);
    this.sharedGraphicalTakeoffFacade.setPendingCalibration(undefined);
  }

  private getUnitOfMeasureForKnownLength(isMetric: boolean): UnitOfMeasure {
    if (isMetric)
      return {
        id: '5786afa0abcf3357ba547074',
        name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.meters'),
        abbreviation: 'm',
        isMetric: true,
      };

    return {
      id: '57868145abcf3357ba547073',
      name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.feet'),
      abbreviation: 'ft',
      isMetric: false,
    };
  }

  private applyCalculatedScaleToActiveDrawing() {
    this.drawingsApi.saveCalibratedDrawingScale(this.calculatedScale);
    var scaleMultiplier = this.calculateScaleMultiplierRatio(this.calculatedScale, this.currentScale);
    this.drawingsApi.setScaleOnDrawing(this.calculatedScale, this.activeDrawing);
    this.updateAnnotationsForScaleChange(this.activeDrawing.id, scaleMultiplier);
    this.sharedGraphicalTakeoffFacade.setPendingCalibration(undefined);
  }

  private focusCalibratePaneInput() {
    setTimeout(() => {
      const inputElement = document.getElementById('paneInput');
      inputElement?.focus();
    }, 5);
  }

  updateAnnotationsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplier);
    }
  }

  calculateScaleMultiplierRatio = (newScale: Scale, oldScale: Scale) =>
    this.getScaleMultiplier(newScale) / this.getScaleMultiplier(oldScale);

  getScaleMultiplier(scale: Scale) {
    if (!scale) {
      return null;
    }
    const imageDpiValue = 96;
    const inchToCmFactorValue = 2.54;

    const scaleMultiplier = scale.drawingLength / scale.screenLength / imageDpiValue;
    return scale.drawingUoM?.isMetric ? scaleMultiplier * inchToCmFactorValue : scaleMultiplier;
  }
}
