/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AutomaticFittingsSolverService } from './automatic-fittings-solver.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { jsonNode45 } from './nodesolver-template-nodes';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Origin } from '@hcworkspace/hcui/estimate-takeoff/model';

describe('AutomaticFittingsSolverService', () => {
  const translocoServiceStub: TranslocoService = <any>{
    translate(item) {
      return item;
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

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

  it('should return annotationDetails based on connector point and annotationGroup', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
    const annotationGroup = <any>{
      id: '33131b45-eba7-a4ff-b407-342ecdbca940',
      annotations: [
        {
          type: 'line',
          id: 'ac99f85d-3a12-c322-782c-4f746e2204c8',
          x1: -74.54971704749374,
          x2: 74.54971704749374,
          y1: 0,
          y2: 0,
          counted: true,
        },
        {
          type: 'line',
          id: '99f85dac-312a-322c-7c82-4f7dae2204B2',
          x1: -49.79586346126092,
          x2: 49.79586346126092,
          y1: 49.79586346126092,
          y2: -49.79586346126092,
          counted: true,
        },
      ],
    };

    const connectorPoint = <any>{
      id: '33131b45-eba7-a4ff-b407-342ecdbca940',
      connectionIds: [
        { lineId: 'ac99f85d-3a12-c322-782c-4f746e2204c8' },
        { lineId: '99f85dac-312a-322c-7c82-4f7dae2204B2' },
      ],
    };
    const expectedBendAngle = 45;

    const result = automaticFittingsSolverService.getAnnotationDetails(connectorPoint, annotationGroup);
    expect(result).toEqual({ jsonNode: jsonNode45, connectorId: connectorPoint.id, bendAngle: expectedBendAngle });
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

      const result = automaticFittingsSolverService.getAngleFromNS(testCase.node);
      expect(result).toEqual(testCase.expectedAngle);
    });
  });

  it('should return the line item bend solution', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
    const lineItem = <any>{
      drawingId: 'drawingId',
      drawingName: 'drawingName',
      estimateId: 'estimateId',
      sizeString: 'sizeString',
      wbsMetadata: {},
      workBreakdown1: {},
      workBreakdown2: {},
      workBreakdown3: {},
      workBreakdown4: {},
    };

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
      drawingName: lineItem.drawingName,
      estimateId: lineItem.estimateId,
      isAutomaticFitting: true,
      isAssembly: false,
      itemDescription:
        'graphicalTakeoff.automaticFittings.bend 45 graphicalTakeoff.automaticFittings.degree | undefined | sizeString',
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
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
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
  });

  it('should get the connector points', () => {
    const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);

    const annotationGroup = <any>{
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
    };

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
