import { CommonModule } from '@angular/common';
import { Component, ViewChild, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AiErrorIcon } from '@hcworkspace/shared/user-interface/icons';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoDirective } from '@ngneat/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { isDetectedScaleInUse, isDetectedScaleNotFound } from '../../services/scale-detection.utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-drawing-scale-select',
  standalone: true,
  imports: [CommonModule, DxTooltipModule, FormsModule, NgSelectModule, TranslocoDirective, AiErrorIcon],
  templateUrl: './drawing-scale-select.component.html',
  styleUrl: './drawing-scale-select.component.scss',
})
export class DrawingScaleSelectComponent {
  readonly activeDrawing = input<Drawing>(undefined);
  readonly availableScales = input<Scale[]>(undefined);
  readonly disabled = input(false);
  readonly showCalibrationOption = input(false);

  readonly change = output<{
    newScale: Scale;
    previousScale: Scale;
  }>();
  readonly calibrate = output();

  @ViewChild(NgSelectComponent) ngSelect: NgSelectComponent;

  readonly activeDrawingScaleId = computed(() => this.activeDrawing()?.scale?.id);
  readonly isDetectedScaleInUse = computed(() => isDetectedScaleInUse(this.activeDrawing()));
  readonly isDetectedScaleNotFound = computed(() => isDetectedScaleNotFound(this.activeDrawing()));

  constructor(private drawingFacade: DrawingsFacade) {
    this.drawingFacade.scaleChangeFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.ngSelect.writeValue(this.activeDrawingScaleId());
    });
  }

  open() {
    this.ngSelect.open();
  }

  onChange(newScale: Scale) {
    this.change.emit({
      newScale,
      previousScale: this.activeDrawing().scale,
    });
  }

  onClose() {
    this.ngSelect.blur();
  }

  onCalibrate() {
    this.ngSelect.close();
    this.calibrate.emit();
  }
}
