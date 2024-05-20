import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingCompareMode } from '@hcworkspace/shared/estimating/annotations/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs';

@Component({
  selector: 'mep-compare-drawings-toolbar',
  templateUrl: './compare-drawings-toolbar.component.html',
  styleUrls: ['./compare-drawings-toolbar.component.scss'],
})
export class CompareDrawingsToolbarComponent implements OnInit {
  @Input() originalDrawingName: string;
  @Input() revisedDrawingName: string;
  @Input() drawingCompareMode: DrawingCompareMode;
  @Input() isInManualAlignMode: boolean;
  @Input() manualAlignStep: ManualAlignStep;
  @Input() isNextBtnDisabled: boolean;
  @Input() canCopyAllAnnotations: boolean;

  @Output() cancelDrawingCompareMode = new EventEmitter<void>();

  @Output() activateManualAlignMode = new EventEmitter<void>();
  @Output() manualAlignCancel = new EventEmitter<void>();
  @Output() manualAlignNext = new EventEmitter<void>();
  @Output() copyAllAnnotations = new EventEmitter<void>();
  @Output() saveOverlay = new EventEmitter<void>();

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private licenseFacade: LicenseFacade // this will go away very soon, since TruEst_LC_DrawingVersioning Feature Flag will go away very soon
  ) {}

  drawingNamesText: string;
  DrawingCompareMode: any = DrawingCompareMode;
  isAutoAlignComplete$ = this.annotationsFacade.isAutoAlignComplete$;
  featureDrawingVersioningEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingVersioning));

  ngOnInit() {
    if (this.originalDrawingName && this.revisedDrawingName) {
      this.drawingNamesText = `${this.originalDrawingName} vs. ${this.revisedDrawingName}`;
    }
  }

  get showCopyAllAnnotationsButton() {
    return ! this.isInManualAlignMode && this.canCopyAllAnnotations
  }

  get showSaveOverlayButton() {
    return ! this.isInManualAlignMode
  }

  get saveOverlayButtonIsPrimary() {
    return this.showSaveOverlayButton && !this.showCopyAllAnnotationsButton;
  }

  onCancel(): void {
    if (this.isInManualAlignMode) {
      this.manualAlignCancel.emit();
    } else {
      this.cancelDrawingCompareMode.emit();
    }
  }

  onExit(): void {
    this.cancelDrawingCompareMode.emit();
  }

  onManualAlignNext(): void {
    this.manualAlignNext.emit();
  }

  beginManualAlignment(): void {
    this.activateManualAlignMode.emit();
  }

  onCopyAllAnnotations() {
    this.copyAllAnnotations.emit();
  }

  onSaveOverlay() {
    this.saveOverlay.emit();
  }
}
