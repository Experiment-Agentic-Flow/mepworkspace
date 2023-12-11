/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  AnnotationGroup,
  LengthTakeoffAnnotation,
  LengthTakeoffCircleAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { AutomaticFittingsSolverService } from './automatic-fittings-solver.service';
import { jsonNode45, jsonNode90 } from './nodesolver-template-nodes';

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
          }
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

  describe('getAnnotationDetails', () => {
    it('should return a bend of 45 degrees if the angle between the line annotations is inside <22.5; 67.5> degrees interval - assure beginning of the interval', () => {
      const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
      const annotationGroup = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'line',
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: Math.cos(157.49 * 0.0174533),
            x2: 0,
            y1: Math.sin(157.49 * 0.0174533),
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

      const connectorPoint = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        connectionIds: [
          { lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8' },
          { lineId: '99f85dac-312a-322c-7c82-4f7dae2204B2' },
        ],
      } as LengthTakeoffCircleAnnotation;

      const result = automaticFittingsSolverService.getAnnotationDetails(connectorPoint, annotationGroup);
      expect(result).toEqual({ jsonNode: jsonNode45, connectorId: connectorPoint.id, bendAngle: 45 });
    });

    it('should return a bend of 45 degrees if the angle between the line annotations is inside <22.5; 67.5> degrees inverval - assure end of the interval', () => {
      const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
      const annotationGroup = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'line',
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: Math.cos(112.6 * 0.0174533),
            x2: 0,
            y1: Math.sin(112.6 * 0.0174533),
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

      const connectorPoint = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        connectionIds: [
          { lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8' },
          { lineId: '99f85dac-312a-322c-7c82-4f7dae2204B2' },
        ],
      } as LengthTakeoffCircleAnnotation;

      const result = automaticFittingsSolverService.getAnnotationDetails(connectorPoint, annotationGroup);
      expect(result).toEqual({ jsonNode: jsonNode45, connectorId: connectorPoint.id, bendAngle: 45 });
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

      const connectorPoint = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        connectionIds: [
          { lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8' },
          { lineId: '99f85dac-312a-322c-7c82-4f7dae2204B2' },
        ],
      } as LengthTakeoffCircleAnnotation;

      const result = automaticFittingsSolverService.getAnnotationDetails(connectorPoint, annotationGroup);
      expect(result).toEqual({ jsonNode: jsonNode90, connectorId: connectorPoint.id, bendAngle: 90 });
    });

    it('should not return jsonNode and bendAngle if line annotations are not counted', () => {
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

      const connectorPoint = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        connectionIds: [
          { lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8' },
          { lineId: '99f85dac-312a-322c-7c82-4f7dae2204B2' },
        ],
      } as LengthTakeoffCircleAnnotation;

      const result = automaticFittingsSolverService.getAnnotationDetails(connectorPoint, annotationGroup);
      expect(result).toEqual({ jsonNode: null, connectorId: connectorPoint.id, bendAngle: null });
    });

    it('should not return a bend if the angle between the line annotations is lower than 22.5 degrees', () => {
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

      const connectorPoint = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        connectionIds: [
          { lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8' },
          { lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea' },
        ],
      } as LengthTakeoffCircleAnnotation;

      const result = automaticFittingsSolverService.getAnnotationDetails(connectorPoint, annotationGroup);
      expect(result).toEqual({ jsonNode: null, connectorId: connectorPoint.id, bendAngle: 0 });
    });

    it('should not return a bend if the angle between the line annotations is 180 degrees', () => {
      const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
      const annotationGroup = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        annotations: [
          {
            type: 'line',
            counted: true,
            id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
            x1: 1,
            x2: 0,
            y1: 1,
            y2: 0,
          },
          {
            type: 'line',
            counted: true,
            id: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea',
            x1: 2,
            x2: 1,
            y1: 2,
            y2: 1,
          },
        ],
      } as AnnotationGroup<LengthTakeoffAnnotation>;

      const connectorPoint = {
        id: '33131b45-eba7-a4ff-b407-342ecdbca940',
        connectionIds: [
          { lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8' },
          { lineId: '925f2683-ddc2-49e0-c909-7d37e4b7f3ea' },
        ],
      } as LengthTakeoffCircleAnnotation;

      const result = automaticFittingsSolverService.getAnnotationDetails(connectorPoint, annotationGroup);
      expect(result).toEqual({ jsonNode: null, connectorId: connectorPoint.id, bendAngle: 0 });
    });
  });

  [
    {
      node: {
        solution: [
          {
            elements: [
              {
                propertySet: {
                  isMainElement: true,
                  angle: 45,
                },
              },
            ],
          },
        ],
      },
      expectedAngle: 45,
    },
    { node: null, expectedAngle: null },
    { node: {}, expectedAngle: null },
    { node: { solution: null }, expectedAngle: null },
    { node: { solution: [] }, expectedAngle: null },
    { node: { solution: [{ elements: null }] }, expectedAngle: null },
    { node: { solution: [{ elements: [] }] }, expectedAngle: null },
    { node: { solution: [{ elements: [null] }] }, expectedAngle: null },
    { node: { solution: [{ elements: [{}] }] }, expectedAngle: null },
    { node: { solution: [{ elements: [{ propertySet: null }] }] }, expectedAngle: null },
  ].forEach((testCase) => {
    it('should return the angle from the node solution', () => {
      const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

      const result = automaticFittingsSolverService.getAngleFromNodeSolverResult(testCase.node);
      expect(result).toEqual(testCase.expectedAngle);
    });
  });

  [
    {
      lineItem: <any>{
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        sizeString: 'sizeString',
        wbsMetadata: {},
        workBreakdown1: {},
        workBreakdown2: {},
        workBreakdown3: {},
        workBreakdown4: {},
      },
      expectedItemDescription:
        'takeoffAutomaticFittings.automaticFittings.bend 45 takeoffAutomaticFittings.automaticFittings.degree | undefined | sizeString',
    },
    {
      lineItem: <any>{
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        wbsMetadata: {},
        workBreakdown1: {},
        workBreakdown2: {},
        workBreakdown3: {},
        workBreakdown4: {},
      },
      expectedItemDescription:
        'takeoffAutomaticFittings.automaticFittings.bend 45 takeoffAutomaticFittings.automaticFittings.degree | undefined',
    },
    {
      lineItem: <any>{
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        wbsMetadata: {},
        workBreakdown1: {},
        workBreakdown2: {},
        workBreakdown3: {},
        workBreakdown4: {},
      },
      expectedItemDescription:
        'takeoffAutomaticFittings.automaticFittings.bend 45 takeoffAutomaticFittings.automaticFittings.degree | undefined',
    },
  ].forEach((testCase) => {
    it('should return the line item bend solution', () => {
      const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
      const lineItem = testCase.lineItem;

      const getLineItemPartialSolutionSpy = spyOn(
        automaticFittingsSolverService,
        'getLineItemPartialSolution'
      ).and.callThrough();

      const result = automaticFittingsSolverService.getLineItemBendSolution(
        45,
        'annotationGroupId',
        'annotationId',
        lineItem
      );

      const expectedResult = {
        annotationGroupId: 'annotationGroupId',
        annotationId: 'annotationId',
        catalog: Catalog.Custom,
        discountMultiplier: 1,
        drawingId: lineItem.drawingId,
        estimateId: lineItem.estimateId,
        isAutomaticFitting: true,
        isAssembly: false,
        itemDescription: testCase.expectedItemDescription,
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
        wbsMetadata: lineItem.wbsMetadata,
        workBreakdown1: lineItem.workBreakdown1,
        workBreakdown2: lineItem.workBreakdown2,
        workBreakdown3: lineItem.workBreakdown3,
        workBreakdown4: lineItem.workBreakdown4,
      };
      const { id, ...actualResult } = result;

      expect(actualResult).toEqual(expectedResult);
      expect(getLineItemPartialSolutionSpy).toHaveBeenCalledWith(45,
        'annotationGroupId',
        'annotationId',)
    });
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

  describe('getConnectorPoints', () => {
    [
      {
        annotations: [
          {
            id: '1',
            type: 'circle',
            counted: true,
          },
          {
            id: '2',
            type: 'circle',
            counted: true,
          },
          {
            id: '3',
            type: 'circle',
            counted: true,
          },
        ],
      },
      {
        annotations: [
          {
            id: '1',
            type: 'circle',
            counted: true,
          },
          {
            id: '2',
            type: 'circle',
            counted: true,
          },
          {
            id: '3',
            type: 'circle',
            counted: false,
          },
        ],
      },
      {
        annotations: [
          {
            id: '1',
            type: 'circle',
            counted: false,
          },
          {
            id: '2',
            type: 'circle',
            counted: true,
          },
          {
            id: '3',
            type: 'circle',
            counted: true,
          },
        ],
      },
    ].forEach((testCase) => {
      it('should get the connector points', () => {
        const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

        const annotationGroup = {
          annotations: testCase.annotations,
        } as AnnotationGroup<LengthTakeoffAnnotation>;

        const result = automaticFittingsSolverService.getConnectorPoints(annotationGroup);
        expect(result).toEqual([
          jasmine.objectContaining({
            id: '2',
            type: 'circle',
            counted: true,
          }),
        ]);
      });
    });
  });

  [
    {
      annotations: [],
    },
    {
      annotations: null,
    },
  ].forEach((testCase) => {
    it('should return empty array when annotations list is null or empty', () => {
      const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

      const annotationGroup = {
        annotations: testCase.annotations,
      } as AnnotationGroup<LengthTakeoffAnnotation>;

      const result = automaticFittingsSolverService.getConnectorPoints(annotationGroup);
      expect(result).toEqual([]);
    });
  });
});
