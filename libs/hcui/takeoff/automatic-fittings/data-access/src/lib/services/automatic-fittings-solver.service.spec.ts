/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  AnnotationGroup,
  LengthTakeoffAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        AutomaticFittingsSolverService,
      ],
    });
  });

  it('should be created', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
    expect(automaticFittingsSolverService).toBeTruthy();
  });

  it('should return a 0 degrees bend if the angle between the line annotations is lower than 22.5 degrees', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

    const annotationGroup = {
      id: '33131b45-eba7-a4ff-b407-342ecdbca940',
      annotations: [
        {
          type: 'line',
          counted: true,
          id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
          x1: Math.cos(157.6 * 0.0174533),
          x2: 0,
          y1: Math.sin(157.6 * 0.0174533),
          y2: 0,
        },
        {
          type: 'line',
          counted: true,
          id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
          x1: 0,
          x2: 1,
          y1: 0,
          y2: 0,
        },
      ],
    } as AnnotationGroup<LengthTakeoffAnnotation>;

    const line1 = annotationGroup.annotations[0] as LengthTakeoffLineAnnotation;
    const line2 = annotationGroup.annotations[1] as LengthTakeoffLineAnnotation;

    const result = automaticFittingsSolverService.getBendAngle(line1, line2);

    expect(result).toBe(0);
  });

  it('should return a 45 degrees bend if the angle between the line annotations is inside <22.5; 67.5> degrees interval - assure beginning of the interva.', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

    const annotationGroup = {
      id: '33131b45-eba7-a4ff-b407-342ecdbca940',
      annotations: [
        {
          type: 'line',
          id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
          x1: -74.54971704749374,
          x2: 74.54971704749374,
          y1: 0,
          y2: 0,
          counted: false,
        },
        {
          type: 'line',
          id: '99f85dac-312a-322c-7c82-4f7dae2204B2',
          x1: -49.79586346126092,
          x2: 49.79586346126092,
          y1: 49.79586346126092,
          y2: -49.79586346126092,
          counted: false,
        },
      ],
    } as AnnotationGroup<LengthTakeoffAnnotation>;

    const line1 = annotationGroup.annotations[0] as LengthTakeoffLineAnnotation;
    const line2 = annotationGroup.annotations[1] as LengthTakeoffLineAnnotation;

    const result = automaticFittingsSolverService.getBendAngle(line1, line2);

    expect(result).toBe(45);
  });

  it('should return a 90 degrees bend if the angle between the line annotations is higher than 67.5 degrees', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

    const annotationGroup = {
      id: '33131b45-eba7-a4ff-b407-342ecdbca940',
      annotations: [
        {
          type: 'line',
          id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
          x1: Math.cos(112.49 * 0.0174533),
          x2: 0,
          y1: Math.sin(112.49 * 0.0174533),
          y2: 0,
          counted: true,
        },
        {
          type: 'line',
          id: '99f85dac-312a-322c-7c82-4f7dae2204B2',
          x1: 0,
          x2: 1,
          y1: 0,
          y2: 0,
          counted: true,
        },
      ],
    } as AnnotationGroup<LengthTakeoffAnnotation>;

    const line1 = annotationGroup.annotations[0] as LengthTakeoffLineAnnotation;
    const line2 = annotationGroup.annotations[1] as LengthTakeoffLineAnnotation;

    const result = automaticFittingsSolverService.getBendAngle(line1, line2);

    expect(result).toBe(90);
  });

  it('should return a partial the line item bend solution on getLineItemPartialSolution()', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
    const testDrawingId = 'test-drawing-id';

    const result = automaticFittingsSolverService.getLineItemPartialSolution(
      45,
      'annotationGroupId',
      'annotationId',
      testDrawingId
    );

    const expectedResult = {
      annotationGroupId: 'annotationGroupId',
      annotationId: 'annotationId',
      annotationProperties: {
        annotationSourceName: null,
      },
      catalog: Catalog.Custom,
      discountMultiplier: 1,
      drawingId: testDrawingId,
      isAutomaticFitting: true,
      isAssembly: false,
      itemDescription:
        'takeoffAutomaticFittings.automaticFittings.bend 45 takeoffAutomaticFittings.automaticFittings.degree',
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
      unitPrice: 0,
    };
    const { id, ...actualResult } = result;

    expect(actualResult).toEqual(expectedResult);
  });
});
