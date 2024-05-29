import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingCompareMode } from '@hcworkspace/shared/estimating/annotations/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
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
    private stateService: StateService,
    private translocoService: TranslocoService

  ) {}

  drawingNamesText: string;
  versusName: string = this.translocoService.translate(`sharedAnnotations.drawingCompare.vs`);
  DrawingCompareMode: any = DrawingCompareMode;
  isAutoAlignComplete$ = this.annotationsFacade.isAutoAlignComplete$;
  featureDrawingVersioningEnabled$ = this.stateService.featureDrawingVersioningEnabled$;

  ngOnInit() {
    if (this.originalDrawingName && this.revisedDrawingName) {
      this.drawingNamesText = `${this.originalDrawingName} ${this.versusName} ${this.revisedDrawingName}`;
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
