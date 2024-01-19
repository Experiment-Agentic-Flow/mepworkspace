import { TestBed } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
//import { Scale, SCALE_TYPE } from '../models/scale-model';
import { IsometricScalesService } from './isometric-scales.service';

describe('IsometricScalesService', () => {
  let isometricScalesService: IsometricScalesService;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      translate(key: string) {
        return key;
      },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [{ provide: TranslocoService, useFactory: () => translocoServiceStub }],
    });
    isometricScalesService = TestBed.inject(IsometricScalesService);
  });

  it('should be created', () => {
    expect(isometricScalesService).toBeTruthy();
  });

  describe('getIsoScale', () => {
    it('should return an iso scale', () => {
      const isoScale = isometricScalesService.getIsoScale();

      expect(isoScale).toEqual(<Scale>{
        id: 'e069df0a16734ac69cdf3f6551949',
        name: 'drawingsFeature.takeoff.drawingScale.isometricScaleName',
        screenLength: 0,
        screenUoM: {
          id: '5786b056abcf3357ba547089',
          name: 'drawingsFeature.takeoff.drawingScale.feet',
          abbreviation: 'ft',
          isMetric: false,
        },
        drawingLength: 0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'drawingsFeature.takeoff.drawingScale.feet',
          abbreviation: 'ft',
          isMetric: false,
        },
        order: 1,
        scaleType: ScaleType.NoScale,
      });
    });
  });

  describe('getIsoMetricScale', () => {
    it('should return an isoMetric scale', () => {
      const isoScale = isometricScalesService.getIsoMetricScale();

      expect(isoScale).toEqual(<Scale>{
        id: 'e069df0a16734ac69cdf3f6551940',
        name: 'drawingsFeature.takeoff.drawingScale.isometricScaleName',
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
          name: 'drawingsFeature.takeoff.drawingScale.meters',
          abbreviation: 'm',
          isMetric: true,
        },
        order: 1,
        scaleType: ScaleType.NoScale,
      });
    });
  });
});
