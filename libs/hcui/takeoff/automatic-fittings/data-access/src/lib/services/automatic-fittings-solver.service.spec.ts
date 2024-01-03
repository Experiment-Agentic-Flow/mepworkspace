/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  AnnotationGroup,
  LengthTakeoffAnnotation,
  LengthTakeoffCircleAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { AutomaticFittingsSolverService } from './automatic-fittings-solver.service';

describe('AutomaticFittingsSolverService', () => {
  const translocoServiceStub = {
    translate(item) {
      return item;
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of({}),
  } as TranslocoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        AutomaticFittingsSolverService,
      ],
    });
  });

  it('should be created', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
    expect(automaticFittingsSolverService).toBeTruthy();
  });

  it('should return a partial the line item bend solution on getLineItemPartialSolution()', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

    const result = automaticFittingsSolverService.getLineItemPartialSolution(
      45,
      'annotationGroupId',
      'annotationId'
    );

    const expectedResult = {
      annotationGroupId: 'annotationGroupId',
      annotationId: 'annotationId',
      catalog: Catalog.Custom,
      discountMultiplier: 1,
      isAutomaticFitting: true,
      isAssembly: false,
      itemDescription: 'takeoffAutomaticFittings.automaticFittings.bend 45 takeoffAutomaticFittings.automaticFittings.degree',
      itemId: null,
      itemType: '',
      labor: 0,
      laborTotal: 0,
      manufacturer: '',
      material: '',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      origin: Origin.Automatic,
      priceQuantity: 1,
      laborQuantity: 1,
      priceTotal: 0,
      quantity: 1,
      sizeString: null,
      sizes: [],
      unitPrice: 0
    };
    const { id, ...actualResult } = result;

    expect(actualResult).toEqual(expectedResult);
  });
});
