import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Scale } from '../models/scale-model';

@Injectable({
  providedIn: 'root',
})
export class IsometricScalesService {
  constructor(private translocoService: TranslocoService) {}

  getIsoScale(): Scale {
    const isoScale = {
      id: 'e069df0a16734ac69cdf3f6551949',
      name: this.translocoService.translate(''), //'Not To Scale / Isometric',
      screenLength: 0,
      screenUoM: {
        id: '5786b056abcf3357ba547089',
        name: 'Feet',
        abbreviation: 'ft',
        isMetric: false,
        order: 0,
      },
      drawingLength: 0,
      drawingUoM: {
        id: '57868145abcf3357ba547079',
        name: 'Feet',
        abbreviation: 'ft',
        isMetric: false,
        order: 0,
      },
      order: 1,
      scaleType: 'NoScale',
    };

    return isoScale;
  }

  getIsoMetricScale(): Scale {
    const isoMetricScale = {
      id: 'e069df0a16734ac69cdf3f6551940',
      name: this.translocoService.translate(''),//'Not To Scale / Isometric',
      screenLength: 0,
      screenUoM: {
        id: '5786b03dabcf3357ba547075',
        name: 'Centimeters',
        abbreviation: 'cm',
        isMetric: true,
        order: 0,
      },
      drawingLength: 0,
      drawingUoM: {
        id: '5786afa0abcf3357ba547074',
        name: 'Meters',
        abbreviation: 'm',
        isMetric: true,
        order: 0,
      },
      order: 1,
      scaleType: 'NoScale',
    };

    return isoMetricScale;
  }
}
