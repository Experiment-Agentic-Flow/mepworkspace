import { Component, computed, input, output, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AiErrorIcon } from '@hcworkspace/shared/user-interface/icons';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DxTooltipModule } from 'devextreme-angular';
import { isDetectedScaleInUse, isDetectedScaleNotFound } from '../../services/scale-detection.utils';

@Component({
  selector: 'mep-drawing-scale-select',
  imports: [DxTooltipModule, FormsModule, NgSelectModule, TranslocoDirective, AiErrorIcon],
  templateUrl: './drawing-scale-select.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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

  readonly ngSelect = viewChild(NgSelectComponent);

  readonly activeDrawingScaleId = computed(() => this.activeDrawing()?.scale?.id);
  readonly isDetectedScaleInUse = computed(() => isDetectedScaleInUse(this.activeDrawing()));
  readonly isDetectedScaleNotFound = computed(() => isDetectedScaleNotFound(this.activeDrawing()));

  open() {
    this.ngSelect().open();
  }

  onChange(newScale: Scale) {
    this.change.emit({
      newScale,
      previousScale: this.activeDrawing().scale,
    });
  }

  onClose() {
    this.ngSelect().blur();
  }

  onCalibrate() {
    this.ngSelect().close();
    this.calibrate.emit();
  }
}
