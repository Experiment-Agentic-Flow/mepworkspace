import { TestBed } from '@angular/core/testing';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { cold, hot } from '@nrwl/angular/testing';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { AutomaticFittingsSolverService } from '../services/automatic-fittings-solver.service';
import { jsonNode90 } from '../services/nodesolver-template-nodes';
import { NodeSolverService } from '../services/nodesolver.service';

import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { AutomaticFittingsEffects } from './automatic-fittings.effects';
import { AutomaticFittingsFacade } from './automatic-fittings.facade';

describe('AutomaticFittingsEffects', () => {
  let actions$: Observable<any>;
  let effects: AutomaticFittingsEffects;

  beforeEach(() => {
    const annotationsFacadeStub = {
      currentAnnotations$: of(),
      updateAnnotationGroup(annotation) {},
    };

    const automaticFittingsFacadeStub = {
      setNodeResponse(response: any[]) {},
    };

    const nodeSolverServiceStub = <any>{
      getSolution: () => of([]),
    };

    const automaticFittingsSolverServiceStub = MockService(AutomaticFittingsSolverService);

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), TranslocoTestingModule],
      providers: [
        AutomaticFittingsEffects,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AutomaticFittingsFacade, useFactory: () => automaticFittingsFacadeStub },
        { provide: AutomaticFittingsSolverService, useFactory: () => automaticFittingsSolverServiceStub },
        { provide: NodeSolverService, useFactory: () => nodeSolverServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(AutomaticFittingsEffects);
    expect(effects).toBeTruthy();
  });

  it('should return getAnnotationDetails action with connectorPoints', () => {
    const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
    spyOn(afSolverServiceStub, 'getConnectorPoints').and.returnValue(<any>{});

    const currentAnnotation = <AnnotationGroup>{
      id: '1',
      annotations: [<Annotation>{ id: '123', type: 'circle' }],
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      estimateLineItemId: 'lineItemId',
    };
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

    actions$ = hot('a', {
      a: AutomaticFittingsActions.getConnectorPoints({ estimateLineItem: <any>{ id: 'lineItemId' } }),
    });

    const effects = TestBed.inject(AutomaticFittingsEffects);
    expect(effects.getConnectorPoints$).toBeObservable(
      hot('(a)', {
        a: AutomaticFittingsActions.getAnnotationDetails({
          connectorPoints: <any>{},
          estimateLineItem: <any>{ id: 'lineItemId' },
        }),
      })
    );
    expect(afSolverServiceStub.getConnectorPoints).toHaveBeenCalled();
  });

  it('should return getNodeSolverSolution action when annotationDetailsList is not empty', () => {
    const annotationDetailsList = [
      <any>{ jsonNode: jsonNode90, connectorId: '123', bendAngle: 90 },
      <any>{ jsonNode: jsonNode90, connectorId: '456', bendAngle: 90 },
    ];
    const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
    spyOn(afSolverServiceStub, 'getAnnotationDetails').and.returnValues(
      annotationDetailsList[0],
      annotationDetailsList[1]
    );

    const currentAnnotation = <AnnotationGroup>{
      id: '1',
      annotations: [<Annotation>{ id: '123', type: 'circle' }],
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      estimateLineItemId: 'lineItemId',
    };
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

    const connectorPoints = <Annotation[]>[
      <Annotation>{ id: '123', type: 'circle' },
      <Annotation>{ id: '456', type: 'circle' },
    ];
    actions$ = hot('a', {
      a: AutomaticFittingsActions.getAnnotationDetails({
        connectorPoints: connectorPoints,
        estimateLineItem: <any>{ id: 'lineItemId' },
      }),
    });

    const effects = TestBed.inject(AutomaticFittingsEffects);
    expect(effects.getAnnotationDetails$).toBeObservable(
      hot('(a)', {
        a: AutomaticFittingsActions.getNodeSolverSolution({
          annotationDetails: annotationDetailsList,
          estimateLineItem: <any>{ id: 'lineItemId' },
        }),
      })
    );
    expect(afSolverServiceStub.getAnnotationDetails).toHaveBeenCalled();
  });

  [{ angle: null }, { angle: 90 }].forEach((testcase) => {
    it('should return generateAutomaticFittings action when there is a nodeResponse from node solver ', () => {
      const annotationDetailsList = [
        <any>{ jsonNode: jsonNode90, connectorId: '204d5866-910b-40f7-b71c-912d2797a77c', bendAngle: 90 },
      ];
      const nsResponse = <any>{
        solutions: [
          {
            elements: [
              {
                connectors: [
                  {
                    $id: '3',
                    connectionIds: ['204d5866-910b-40f7-b71c-912d2797a77c'],
                    id: 'd00d99b6-ab84-4375-b40f-d3331876e5d3',
                    propertySet: {
                      diameter: 42.0,
                      connectionType: 14,
                      connectionTypeName: 'OutsideBind',
                      direction: {
                        X: -1.0,
                        Y: 1.2246467991473532e-16,
                        Z: 0.0,
                      },
                      origin: {
                        X: -0.0,
                        Y: 0.0,
                        Z: 0.0,
                      },
                    },
                  },
                  {
                    $id: '4',
                    connectionIds: ['b752d8de-cfa8-4947-89f3-246c669587ea'],
                    id: '4fdc377d-a207-4a0e-ba25-24386604fa5b',
                    propertySet: {
                      diameter: 42.0,
                      connectionType: 14,
                      connectionTypeName: 'OutsideBind',
                      direction: {
                        X: 6.123233995736766e-17,
                        Y: 1.0,
                        Z: 0.0,
                      },
                      origin: {
                        X: 0.0,
                        Y: 0.0,
                        Z: 0.0,
                      },
                    },
                  },
                ],
                id: '0cd889f0-dac6-4ea5-aa27-65e7037fcb20',
                propertySet: {
                  category: 1,
                  categoryName: 'BEND',
                  isMainElement: true,
                  angle: 45.0,
                },
              },
            ],
          },
        ],
      };

      const afFacadeStub = TestBed.inject(AutomaticFittingsFacade);
      spyOn(afFacadeStub, 'setNodeResponse');

      const nodeSolverServiceStub = TestBed.inject(NodeSolverService);
      spyOn(nodeSolverServiceStub, 'getSolution').and.returnValue(of(nsResponse));

      const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
      spyOn(afSolverServiceStub, 'getAngleFromNS').and.returnValue(testcase.angle);

      const lineItemBendSolution: any = {
        id: '2',
        annotationGroupId: '1',
        annotationId: '123',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
      };
      spyOn(afSolverServiceStub, 'getLineItemBendSolution').and.returnValue(lineItemBendSolution);

      const currentAnnotation = <AnnotationGroup>{
        id: '1',
        annotations: [<Annotation>{ id: '123', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'lineItemId',
      };
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

      actions$ = hot('a', {
        a: AutomaticFittingsActions.getNodeSolverSolution({
          annotationDetails: annotationDetailsList,
          estimateLineItem: <any>{ id: 'lineItemId' },
        }),
      });

      const effects = TestBed.inject(AutomaticFittingsEffects);
      expect(effects.getNodeSolverSolution$).toBeObservable(
        hot('(a)', {
          a: AutomaticFittingsActions.generateAutomaticFittings({
            automaticFittings: [lineItemBendSolution],
            estimateLineItem: <any>{ id: 'lineItemId' },
          }),
        })
      );
      expect(afSolverServiceStub.getAngleFromNS).toHaveBeenCalled();
      expect(afSolverServiceStub.getLineItemBendSolution).toHaveBeenCalled();
      expect(nodeSolverServiceStub.getSolution).toHaveBeenCalled();
    });

    it('should show a toast error if AutomaticFittingsSolverService throwError', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const currentAnnotation = <AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] };
      annotationsFacade.currentAnnotation$ = of(currentAnnotation);

      const annotationDetailsList = [
        <any>{ jsonNode: jsonNode90, connectorId: '204d5866-910b-40f7-b71c-912d2797a77c', bendAngle: 90 },
      ];
      const estimateLineItem = <EstimateLineItem>{};

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoff.insertItem.failedInsert')
        .and.returnValue('Failed insert takeoff.');

      actions$ = hot('a', {
        a: AutomaticFittingsActions.getNodeSolverSolution({
          annotationDetails: annotationDetailsList,
          estimateLineItem: estimateLineItem,
        }),
      });

      const error = { message: 'Server error', status: 500 };
      const nodeSolverServiceStub = TestBed.inject(NodeSolverService);
      spyOn(nodeSolverServiceStub, 'getSolution').and.returnValue(cold('#', {}, error));

      const effects = TestBed.inject(AutomaticFittingsEffects);

      expect(effects.getNodeSolverSolution$).toBeObservable(
        hot('a', {
          a: AutomaticFittingsActions.generateAutomaticFittingsFailure({
            error: error,
          }),
        })
      );

      expect(toastService.success).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalled();
    });
  });

  it('should update the current annotation with mapped takeoffId', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const annotation1 = <Annotation>{ id: '123', type: 'circle' };
      const annotation2 = <Annotation>{ id: '124', type: 'circle' };
      const currentAnnotation = <AnnotationGroup>{
        id: '1',
        annotations: [annotation1, annotation2],
      };

      annotationsFacade.currentAnnotation$ = of(currentAnnotation);
      const updateAnnotationSpy = spyOn(annotationsFacade, 'updateAnnotationGroup');

      const automaticFittings = [
        <EstimateLineItem>{ id: 'afIdentifier1', itemDescription: 'Bend 90', annotationId: '123' },
        <EstimateLineItem>{ id: 'afIdentifier2', itemDescription: 'Bend 90', annotationId: '124' },
      ];

      const effects = TestBed.inject(AutomaticFittingsEffects);

      const estimateLineItem = <EstimateLineItem>{ id: '112' };
      actions$ = hot('a', {
        a: AutomaticFittingsActions.generateAutomaticFittings({
          automaticFittings: automaticFittings,
          estimateLineItem: estimateLineItem,
        }),
      });

      expect(effects.updateAnnotationGroup$).toBeObservable(
        hot('(a)', {
          a: AutomaticFittingsActions.generateAutomaticFittingsSuccess({
            estimateLineItem: estimateLineItem,
            automaticFittings: automaticFittings,
          }),
        })
      );

      annotation1.takeoffId = automaticFittings[0].id;
      annotation2.takeoffId = automaticFittings[1].id;
      expect(updateAnnotationSpy).toHaveBeenCalledWith(currentAnnotation);
  });
});
