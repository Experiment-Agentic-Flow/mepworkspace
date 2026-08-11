import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTooltipModule } from 'devextreme-angular';
import { isDetectedScaleInUse, isDetectedScaleNotFound } from '../../../../services/scale-detection.utils';
import { ScalesService } from '../../../../services/scales.service';

@Component({
  selector: 'mep-drawings-page-card-scale',
  templateUrl: './drawings-page-card.scale.component.html',
  styleUrls: ['./drawings-page-card.scale.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DxTooltipModule, FormsModule, NgSelectModule, TranslocoDirective, AngularSvgIconModule],
})
export class DrawingsPageCardScaleComponent {
  readonly drawingId = input<string>(undefined);
  readonly drawing = computed(() => this.drawingsFacade.allActiveDrawings().find((x) => x.id === this.drawingId()));
  readonly scaleId = computed(() => this.drawing()?.scaleId);
  readonly isDetectedScaleInUse = computed(() => isDetectedScaleInUse(this.drawing()));
  readonly isDetectedScaleNotFound = computed(() => isDetectedScaleNotFound(this.drawing()));

  readonly scalesDataSource = computed(() => {
    const scalesData = this.scalesService.scales();
    const drawing = this.drawing();

    if (drawing?.hasAnnotations && drawing?.scale?.scaleType !== ScaleType.NoScale) {
      return scalesData.filter((x) => x.scaleType !== ScaleType.NoScale);
    }
    return scalesData;
  });

  constructor(
    private scalesService: ScalesService,
    private drawingsFacade: DrawingsFacade
  ) {}

  readonly isDisabled = computed(() => {
    const drawing = this.drawing();

    return drawing?.scale?.scaleType === ScaleType.NoScale && drawing?.hasAnnotations;
  });

  onValueChanged(newScale: Scale) {
    const activeDrawings = this.drawingsFacade.allActiveDrawings();
    const drawingId = this.drawingId();
    const selectedScale = this.scalesDataSource().find((item) => item.id === newScale.id);
    const previousValue = activeDrawings.find((x) => x.id === drawingId).scale;

    this.drawingsFacade.scaleChange(
      selectedScale,
      activeDrawings.find((drawing) => drawing.id == drawingId),
      this.calculateScaleMultiplierRatio(selectedScale, previousValue)
    );
  }

  private calculateScaleMultiplierRatio = (newScale: Scale, oldScale: Scale) =>
    this.getScaleMultiplier(newScale) / this.getScaleMultiplier(oldScale);

  private getScaleMultiplier(scale: Scale) {
    if (!scale) {
      return null;
    }
    //TODO: use constant for inch to cm conversion
    const inchToCmFactorValue = 2.54;
    const scaleMultiplier = scale.drawingLength / scale.screenLength;
    return scale.drawingUoM?.isMetric ? scaleMultiplier * inchToCmFactorValue : scaleMultiplier;
  }
}
