import { CommonModule } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoDirective } from '@ngneat/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { StateService } from '../../../../application-services/state.service';
import { isDetectedScaleInUse, isDetectedScaleNotFound } from '../../../../services/scale-detection.utils';
import { ScalesService } from '../../../../services/scales.service';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';

@Component({
  selector: 'mep-drawing-grid-scale-select',
  templateUrl: './scale-select.component.html',
  styleUrls: ['./scale-select.component.scss'],
  imports: [CommonModule, DxTooltipModule, FormsModule, NgSelectModule, TranslocoDirective],
  standalone: true,
})
export class ScaleSelectComponent {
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
    private drawingsFacade: DrawingsFacade,
    private stateService: StateService,
    private annotationsApi: AnnotationsApi,
  ) {}

  readonly isDisabled = computed(() => {
    const drawing = this.drawing();

    return (
      (drawing?.scale?.scaleType === ScaleType.NoScale && drawing?.hasAnnotations) ||
      (!drawing?.imagePath && !drawing?.pngPath)
    );
  });

  onValueChanged(newScale: Scale) {
    const activeDrawings = this.drawingsFacade.allActiveDrawings();
    const drawingId = this.drawingId();
    const selectedScale = this.scalesDataSource().find((item) => item.id === newScale.id);
    const previousValue = activeDrawings.find((x) => x.id === drawingId).scale;

    this.drawingsFacade.editDrawingScale(drawingId, selectedScale, previousValue?.id);

    const previousScale = previousValue || selectedScale;
    if (selectedScale?.scaleType !== ScaleType.NoScale && previousScale?.scaleType !== ScaleType.NoScale) {
      //note: no-scale can be selected only when there is no annotations exist,
      //in this case no need to make un-necessary call to update
      this.updateAnnotations(selectedScale, previousScale, drawingId);
    }
  }

  private updateAnnotations(newScale, oldScale, activeDrawingId) {
    const scaleMultiplier = this.calculateScaleMultiplierRatio(newScale, oldScale);
    this.updateAnnotationsForScaleChange(activeDrawingId, scaleMultiplier);
    this.updateEstimateItemsForScaleChange(activeDrawingId, scaleMultiplier);
  }

  private updateAnnotationsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.annotationsApi.updateAnnotationsScale(drawingId, scaleMultiplier);
    }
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

  private updateEstimateItemsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.stateService.updateEstimateItemsScale(drawingId, scaleMultiplier);
    }
  }
}
