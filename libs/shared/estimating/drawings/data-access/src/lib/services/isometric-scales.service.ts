import { Injectable } from '@angular/core';
import { ISO_IMPERIAL_SCALE_ID, ISO_METRIC_SCALE_ID } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';

@Injectable({
  providedIn: 'root',
})
export class IsometricScalesService {
  constructor(private translocoService: TranslocoService) {}

  getIsoScale(): Scale {
    const isoScale = <Scale>{
      // do not change the id value: it is match with drawing.scale for old LiveCount drawings
      id: ISO_IMPERIAL_SCALE_ID,
      name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.isometricScaleName'),
      screenLength: 0,
      screenUoM: {
        id: '5786b056abcf3357ba547089',
        name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.feet'),
        abbreviation: 'ft',
        isMetric: false,
      },
      drawingLength: 0,
      drawingUoM: {
        id: '57868145abcf3357ba547073',
        name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.feet'),
        abbreviation: 'ft',
        isMetric: false,
      },
      order: 1,
      scaleType: ScaleType.NoScale,
    };

    return isoScale;
  }

  getIsoMetricScale(): Scale {
    const isoMetricScale = <Scale>{
      // do not change the id value: it is match with drawing.scale for old LiveCount drawings
      id: ISO_METRIC_SCALE_ID,
      name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.isometricScaleName'),
      screenLength: 0,
      screenUoM: {
        id: '5786b03dabcf3357ba547075',
        name: 'Centimeters',
        abbreviation: 'cm',
        isMetric: true,
      },
      drawingLength: 0,
      drawingUoM: {
        id: '5786afa0abcf3357ba547074',
        name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.meters'),
        abbreviation: 'm',
        isMetric: true,
      },
      order: 1,
      scaleType: ScaleType.NoScale,
    };

    return isoMetricScale;
  }
}
