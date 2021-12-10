import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class IsometricScalesService {
  constructor(private translocoService: TranslocoService) {}

  getIsoScale(): Scale {
    const isoScale = <Scale>{
      // do not change the id value: it is match with drawing.scale for old LiveCount drawings
      id: 'e069df0a16734ac69cdf3f6551949',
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
      id: 'e069df0a16734ac69cdf3f6551940',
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
