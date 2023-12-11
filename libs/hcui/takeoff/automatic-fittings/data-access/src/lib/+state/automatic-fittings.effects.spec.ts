import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade, AnnotationsState } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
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
      setCurrentAnnotationGroup(annotation) {},
    };

    const automaticFittingsFacadeStub = {
      setNodeSolverResults(nodeSolverResults: any[]) {},
      connectorToSolve$: of({}),
      lineSegments$: of({})
    } as AutomaticFittingsFacade;

    const nodeSolverServiceStub = <any>{
      getSolution: () => of([]),
    };

    const stateServiceStub = <any>{
      featureDevNodeSolver$: of(),
      userId$: of(''),
      userName$: of(''),
    };

    const automaticFittingsSolverServiceStub = MockService(AutomaticFittingsSolverService);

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
        AutomaticFittingsEffects,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AutomaticFittingsFacade, useFactory: () => automaticFittingsFacadeStub },
        { provide: AutomaticFittingsSolverService, useFactory: () => automaticFittingsSolverServiceStub },
        { provide: NodeSolverService, useFactory: () => nodeSolverServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(AutomaticFittingsEffects);
    expect(effects).toBeTruthy();
  });

  it('should return getAnnotationDetails action if connectorPoints are not empty', () => {
    const connectorPoints = [
      { id: '123', type: 'circle' },
      { id: '456', type: 'circle' },
    ] as LengthTakeoffCircleAnnotation[];
    const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
    spyOn(afSolverServiceStub, 'getConnectorPoints').and.returnValue(connectorPoints);

    const currentAnnotation = {
      id: '1',
      annotations: [
        { id: '123', type: 'circle' },
        { id: '456', type: 'circle' },
      ],
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      estimateLineItemId: 'lineItemId',
    } as AnnotationsState['currentAnnotation'];
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

    actions$ = hot('a', {
      a: AutomaticFittingsActions.getConnectorPoints({ estimateLineItem: <any>{ id: 'lineItemId' } }),
    });

    const effects = TestBed.inject(AutomaticFittingsEffects);
    expect(effects.getConnectorPoints$).toBeObservable(
      hot('(a)', {
        a: AutomaticFittingsActions.getAnnotationDetails({
          connectorPoints: connectorPoints,
          estimateLineItem: <any>{ id: 'lineItemId' },
        }),
      })
    );
    expect(afSolverServiceStub.getConnectorPoints).toHaveBeenCalled();
  });

  it('should return generateLineItemFittings action if connectorPoints are empty', () => {
    const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
    spyOn(afSolverServiceStub, 'getConnectorPoints').and.returnValue([]);

    const currentAnnotation = {
      id: '1',
      annotations: [{ id: '123', type: 'line' }],
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      estimateLineItemId: 'lineItemId',
    } as AnnotationsState['currentAnnotation'];
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

    actions$ = hot('a', {
      a: AutomaticFittingsActions.getConnectorPoints({ estimateLineItem: <any>{ id: 'lineItemId' } }),
    });

    const effects = TestBed.inject(AutomaticFittingsEffects);
    expect(effects.getConnectorPoints$).toBeObservable(
      hot('(a)', {
        a: AutomaticFittingsActions.generateLineItemFittings({
          estimateLineItem: <any>{ id: 'lineItemId' },
          automaticFittings: [],
        }),
      })
    );
    expect(afSolverServiceStub.getConnectorPoints).toHaveBeenCalled();
  });

  it('should return getNodeSolverSolution action when annotationDetailsList is not empty and featureDevNodeSolver$ is true', () => {
    const annotationDetailsList = [
      <any>{ jsonNode: jsonNode90, connectorId: '123', bendAngle: 90 },
      <any>{ jsonNode: jsonNode90, connectorId: '456', bendAngle: 90 },
    ];
    const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
    spyOn(afSolverServiceStub, 'getAnnotationDetails').and.returnValues(
      annotationDetailsList[0],
      annotationDetailsList[1]
    );

    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.featureDevNodeSolver$ = of(true);

    const currentAnnotation = {
      id: '1',
      annotations: [{ id: '123', type: 'circle' }],
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      estimateLineItemId: 'lineItemId',
    } as AnnotationsState['currentAnnotation'];
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

    const connectorPoints = [
      { id: '123', type: 'circle' },
      { id: '456', type: 'circle' },
    ] as LengthTakeoffCircleAnnotation[];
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

  it('should return getCurrentAnnotationSolution action when annotationDetailsList is not empty and featureDevNodeSolver$ is false', () => {
    const annotationDetailsList = [
      <any>{ jsonNode: jsonNode90, connectorId: '123', bendAngle: 90 },
      <any>{ jsonNode: jsonNode90, connectorId: '456', bendAngle: 90 },
    ];
    const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
    spyOn(afSolverServiceStub, 'getAnnotationDetails').and.returnValues(
      annotationDetailsList[0],
      annotationDetailsList[1]
    );

    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.featureDevNodeSolver$ = of(false);

    const currentAnnotation = {
      id: '1',
      annotations: [{ id: '123', type: 'circle' }],
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      estimateLineItemId: 'lineItemId',
    } as AnnotationsState['currentAnnotation'];
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
    annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

    const connectorPoints = [
      { id: '123', type: 'circle' },
      { id: '456', type: 'circle' },
    ] as LengthTakeoffCircleAnnotation[];
    actions$ = hot('a', {
      a: AutomaticFittingsActions.getAnnotationDetails({
        connectorPoints: connectorPoints,
        estimateLineItem: <any>{ id: 'lineItemId' },
      }),
    });

    const effects = TestBed.inject(AutomaticFittingsEffects);
    expect(effects.getAnnotationDetails$).toBeObservable(
      hot('(a)', {
        a: AutomaticFittingsActions.getCurrentAnnotationSolution({
          annotationDetails: annotationDetailsList,
          estimateLineItem: <any>{ id: 'lineItemId' },
        }),
      })
    );
    expect(afSolverServiceStub.getAnnotationDetails).toHaveBeenCalled();
  });

  [{ featureDevNodeSolver: of(true) }, { featureDevNodeSolver: of(false) }].forEach((testcase) => {
    it('should return getCurrentAnnotationSolution action when annotationDetailsList is empty', () => {
      const annotationDetailsList = [];
      const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
      spyOn(afSolverServiceStub, 'getAnnotationDetails').and.returnValues(
        <any>{ jsonNode: null, connectorId: '123', bendAngle: 0 },
        <any>{ jsonNode: null, connectorId: '456', bendAngle: 0 }
      );

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.featureDevNodeSolver$ = testcase.featureDevNodeSolver;

      const currentAnnotation = {
        id: '1',
        annotations: [{ id: '123', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'lineItemId',
      } as AnnotationsState['currentAnnotation'];
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

      const connectorPoints = [
        { id: '123', type: 'circle' },
        { id: '456', type: 'circle' },
      ] as LengthTakeoffCircleAnnotation[];
      actions$ = hot('a', {
        a: AutomaticFittingsActions.getAnnotationDetails({
          connectorPoints: connectorPoints,
          estimateLineItem: <any>{ id: 'lineItemId' },
        }),
      });

      const effects = TestBed.inject(AutomaticFittingsEffects);
      expect(effects.getAnnotationDetails$).toBeObservable(
        hot('(a)', {
          a: AutomaticFittingsActions.getCurrentAnnotationSolution({
            annotationDetails: annotationDetailsList,
            estimateLineItem: <any>{ id: 'lineItemId' },
          }),
        })
      );
      expect(afSolverServiceStub.getAnnotationDetails).toHaveBeenCalled();
    });
  });

  [{ angle: null }, { angle: 90 }].forEach((testcase) => {
    it('should return generateAutomaticFittings action when there is a nodeResponse from node solver ', () => {
      const annotationDetailsList = [
        <any>{ jsonNode: jsonNode90, connectorId: '204d5866-910b-40f7-b71c-912d2797a77c', bendAngle: 90 },
      ];

      const afFacadeStub = TestBed.inject(AutomaticFittingsFacade);
      spyOn(afFacadeStub, 'setNodeSolverResults');

      const nodeSolverServiceStub = TestBed.inject(NodeSolverService);
      spyOn(nodeSolverServiceStub, 'getSolution').and.returnValue(of(<any>{}));

      const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
      spyOn(afSolverServiceStub, 'getAngleFromNodeSolverResult').and.returnValue(testcase.angle);

      const lineItemBendSolution: any = {
        id: '2',
        annotationGroupId: '1',
        annotationId: '123',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
      };
      spyOn(afSolverServiceStub, 'getLineItemBendSolution').and.returnValue(lineItemBendSolution);

      const currentAnnotation = {
        id: '1',
        annotations: [{ id: '123', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'lineItemId',
      } as AnnotationsState['currentAnnotation'];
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
          a: AutomaticFittingsActions.generateLineItemFittings({
            automaticFittings: [lineItemBendSolution],
            estimateLineItem: <any>{ id: 'lineItemId' },
          }),
        })
      );
      expect(afSolverServiceStub.getAngleFromNodeSolverResult).toHaveBeenCalled();
      expect(afSolverServiceStub.getLineItemBendSolution).toHaveBeenCalled();
      expect(nodeSolverServiceStub.getSolution).toHaveBeenCalled();
    });

    it('should return generateAutomaticFittings action and get the current annotation solution when NS is not called', () => {
      const annotationDetailsList = [
        <any>{ jsonNode: jsonNode90, connectorId: '204d5866-910b-40f7-b71c-912d2797a77c', bendAngle: 90 },
      ];

      const lineItemBendSolution: any = {
        id: '2',
        annotationGroupId: '1',
        annotationId: '123',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        bendAngle: 90,
      };
      const afSolverServiceStub = TestBed.inject(AutomaticFittingsSolverService);
      spyOn(afSolverServiceStub, 'getLineItemBendSolution').and.returnValue(lineItemBendSolution);

      const currentAnnotation = {
        id: '1',
        annotations: [{ id: '123', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'lineItemId',
      } as AnnotationsState['currentAnnotation'];
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
      annotationsFacadeStub.currentAnnotation$ = of(currentAnnotation);

      actions$ = hot('a', {
        a: AutomaticFittingsActions.getCurrentAnnotationSolution({
          annotationDetails: annotationDetailsList,
          estimateLineItem: <any>{ id: 'lineItemId' },
        }),
      });

      const effects = TestBed.inject(AutomaticFittingsEffects);
      expect(effects.getCurrentAnnotationSolution$).toBeObservable(
        hot('(a)', {
          a: AutomaticFittingsActions.generateLineItemFittings({
            automaticFittings: [lineItemBendSolution],
            estimateLineItem: <any>{ id: 'lineItemId' },
          }),
        })
      );
      expect(afSolverServiceStub.getLineItemBendSolution).toHaveBeenCalled();
    });

    it('should show a toast error if NodeSolverService throwError', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const currentAnnotation = {
        id: '1',
        annotations: [{ id: '123', type: 'circle' }],
      } as AnnotationsState['currentAnnotation'];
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
        .withArgs('takeoffAutomaticFittings.failedInsert')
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
          a: AutomaticFittingsActions.generateLineItemFittingsFailure({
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
    const annotation1 = { id: '123', type: 'circle' } as TakeoffAnnotation;
    const annotation2 = { id: '124', type: 'circle' } as TakeoffAnnotation;
    const userName = 'John Doe';
    const userId = '133';
    const currentAnnotation = {
      id: '1',
      annotations: [annotation1, annotation2],
    } as AnnotationsState['currentAnnotation'];
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.userId$ = of(userId);
    stateServiceStub.userName$ = of(userName);

    annotationsFacade.currentAnnotation$ = of(currentAnnotation);
    const updateCurrentAnnotationSpy = spyOn(annotationsFacade, 'setCurrentAnnotationGroup');

    const automaticFittings = [
      <EstimateLineItem>{ id: 'afIdentifier1', itemDescription: 'Bend 90', annotationId: '123' },
      <EstimateLineItem>{ id: 'afIdentifier2', itemDescription: 'Bend 90', annotationId: '124' },
    ];

    const effects = TestBed.inject(AutomaticFittingsEffects);

    const estimateLineItem = <EstimateLineItem>{ id: '112', itemDescription: 'Description' };
    actions$ = hot('a', {
      a: AutomaticFittingsActions.generateLineItemFittings({
        automaticFittings: automaticFittings,
        estimateLineItem: estimateLineItem,
      }),
    });

    expect(effects.updateAnnotationGroupAndCreateFittings$).toBeObservable(
      hot('(a)', {
        a: AutomaticFittingsActions.generateLineItemFittingsSuccess({
          estimateLineItem: estimateLineItem,
          automaticFittings: automaticFittings,
        }),
      })
    );

    annotation1.takeoffId = automaticFittings[0].id;
    annotation2.takeoffId = automaticFittings[1].id;

    const expectedAnnotation = <AnnotationGroup>{
      ...currentAnnotation,
      description: estimateLineItem.itemDescription,
      user: {
        id: userId,
        name: userName,
      },
    };
    expect(updateCurrentAnnotationSpy).toHaveBeenCalledWith(expectedAnnotation);
    expect(annotation1).toEqual({ id: '123', type: 'circle', takeoffId: automaticFittings[0].id } as TakeoffAnnotation);
    expect(annotation2).toEqual({ id: '124', type: 'circle', takeoffId: automaticFittings[1].id } as TakeoffAnnotation);
  });

  it('should update the current annotation with not mapped takeoffId', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const annotation1 = <Annotation>{ id: '123', type: 'circle' };
    const annotation2 = <Annotation>{ id: '124', type: 'circle' };
    const userName = 'John Doe';
    const userId = '133';
    const currentAnnotation = {
      id: '1',
      annotations: [annotation1, annotation2],
    } as AnnotationsState['currentAnnotation'];
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.userId$ = of(userId);
    stateServiceStub.userName$ = of(userName);

    annotationsFacade.currentAnnotation$ = of(currentAnnotation);
    const updateCurrentAnnotationSpy = spyOn(annotationsFacade, 'setCurrentAnnotationGroup');

    const automaticFittings = [
      <EstimateLineItem>{ id: 'afIdentifier1', itemDescription: 'Bend 90', annotationId: '125' },
      <EstimateLineItem>{ id: 'afIdentifier2', itemDescription: 'Bend 90', annotationId: '126' },
    ];

    const effects = TestBed.inject(AutomaticFittingsEffects);

    const estimateLineItem = <EstimateLineItem>{ id: '112', itemDescription: 'Description' };
    actions$ = hot('a', {
      a: AutomaticFittingsActions.generateLineItemFittings({
        automaticFittings: automaticFittings,
        estimateLineItem: estimateLineItem,
      }),
    });
    const expectedAnnotation = <AnnotationGroup>{
      ...currentAnnotation,
      description: estimateLineItem.itemDescription,
      user: {
        id: userId,
        name: userName,
      },
    };

    expect(effects.updateAnnotationGroupAndCreateFittings$).toBeObservable(
      hot('(a)', {
        a: AutomaticFittingsActions.generateLineItemFittingsSuccess({
          estimateLineItem: estimateLineItem,
          automaticFittings: automaticFittings,
        }),
      })
    );

    expect(updateCurrentAnnotationSpy).toHaveBeenCalledWith(expectedAnnotation);
  });

  describe('setConnector$', () => {
    [null, undefined].forEach((nextConnector) => {
      it('should dispatch setNextConnector when connectorToSolve in state is undefined or null', () => {
        const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
        automaticFittingsFacade.connectorToSolve$ = of(nextConnector);

        const effects = TestBed.inject(AutomaticFittingsEffects);

        const connector = <LengthTakeoffCircleAnnotation>{ id: '1' };
        actions$ = hot('a', {
          a: AutomaticFittingsActions.addConnector({
            connector: connector,
            lineSegment: <LengthTakeoffLineAnnotation>{ id: '9' },
            groupInformation: undefined,
          }),
        });

        expect(effects.setConnector$).toBeObservable(
          hot('(a)', {
            a: AutomaticFittingsActions.setNextConnector({
              nextConnector: connector,
            }),
          })
        );
      });
    });

    it('should dispatch setNextConnector and getFittingSolution when a connectorToSolve is defined', () => {
      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      const connectorToSolve = <LengthTakeoffCircleAnnotation>{ id: '123' };
      automaticFittingsFacade.connectorToSolve$ = of(connectorToSolve);

      const effects = TestBed.inject(AutomaticFittingsEffects);

      const nextConnector = <LengthTakeoffCircleAnnotation>{ id: '1' };
      const groupInfo = { id: '111', description: 'desc' };
      actions$ = hot('a', {
        a: AutomaticFittingsActions.addConnector({
          connector: nextConnector,
          lineSegment: <LengthTakeoffLineAnnotation>{ id: '9' },
          groupInformation: groupInfo,
        }),
      });

      expect(effects.setConnector$).toBeObservable(
        hot('(ab)', {
          a: AutomaticFittingsActions.getFittingSolution({ connector: connectorToSolve, groupInformation: groupInfo }),
          b: AutomaticFittingsActions.setNextConnector({ nextConnector: nextConnector }),
        })
      );
    });
  });

  describe('getFittingSolution$', () => {
    [
      <LengthTakeoffCircleAnnotation>{ id: '112', connectionIds: [<any>{ lineId: '2' }, <any>{ lineId: '1002' }] },
      <LengthTakeoffCircleAnnotation>{ id: '112', connectionIds: [<any>{ lineId: '123213' }, <any>{ lineId: '3' }] },
      <LengthTakeoffCircleAnnotation>{ id: '112', connectionIds: [<any>{ lineId: '213' }, <any>{ lineId: '2313' }] },
    ].forEach((connector) => {
      it('should dispatch noSolutionForUncountedElements when one of the line segments is not found', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevNodeSolver$ = of(false);
        const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
        automaticFittingsFacade.lineSegments$ = of([
          <LengthTakeoffLineAnnotation>{ id: '1' },
          <LengthTakeoffLineAnnotation>{ id: '2' },
          <LengthTakeoffLineAnnotation>{ id: '3' },
        ]);

        const effects = TestBed.inject(AutomaticFittingsEffects);
        actions$ = hot('a', {
          a: AutomaticFittingsActions.getFittingSolution({
            connector: connector,
            groupInformation: undefined,
          }),
        });

        expect(effects.getFittingSolution$).toBeObservable(
          hot('(a)', {
            a: AutomaticFittingsActions.noSolutionForUncountedElements(),
          })
        );
      });
    });

    it('should dispatch generateCustomSolution when the line segments are available and node solver flag is off', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevNodeSolver$ = of(false);
      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      const expectedLineSegments = [<LengthTakeoffLineAnnotation>{ id: '2' }, <LengthTakeoffLineAnnotation>{ id: '3' }];
      automaticFittingsFacade.lineSegments$ = of([<LengthTakeoffLineAnnotation>{ id: '1' }, ...expectedLineSegments]);

      const effects = TestBed.inject(AutomaticFittingsEffects);
      const connector = <LengthTakeoffCircleAnnotation>{
        id: '112',
        connectionIds: [<any>{ lineId: '2' }, <any>{ lineId: '3' }],
      };
      actions$ = hot('a', {
        a: AutomaticFittingsActions.getFittingSolution({
          connector: connector,
          groupInformation: undefined,
        }),
      });

      expect(effects.getFittingSolution$).toBeObservable(
        hot('(a)', {
          a: AutomaticFittingsActions.generateCustomSolution({
            lineSegments: { firstLine: expectedLineSegments[0], secondLine: expectedLineSegments[1] },
            groupInformation: undefined,
            connectorId: connector.id,
          }),
        })
      );
    });

    it('should dispatch generateNodeSolverSolution when node solver flag is on', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevNodeSolver$ = of(true);
      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      automaticFittingsFacade.lineSegments$ = of([
        <LengthTakeoffLineAnnotation>{ id: '2' },
        <LengthTakeoffLineAnnotation>{ id: '3' },
      ]);

      const effects = TestBed.inject(AutomaticFittingsEffects);
      actions$ = hot('a', {
        a: AutomaticFittingsActions.getFittingSolution({
          connector: <LengthTakeoffCircleAnnotation>{
            id: '112',
            connectionIds: [<any>{ lineId: '2' }, <any>{ lineId: '3' }],
          },
          groupInformation: undefined,
        }),
      });

      expect(effects.getFittingSolution$).toBeObservable(
        hot('(a)', {
          a: AutomaticFittingsActions.generateNodeSolverSolution(),
        })
      );
    });
  });

  describe('generateCustomSolution$', () => {
    it('should dispatch generateCustomSolutionSuccess when the line item bend solution was generated', () => {
      const connectorId = '112';
      const groupInformation = { id: '33', description: 'desc_test' };
      const lineItemBendSolution: any = {
        id: '2',
        annotationGroupId: groupInformation.id,
        annotationId: connectorId,
        itemDescription: groupInformation.description,
      };

      const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
      const getLineItemPartialSolutionSpy = spyOn(
        automaticFittingsSolverService,
        'getLineItemPartialSolution'
      ).and.returnValue(lineItemBendSolution);
      const getBendAngleSpy = spyOn(automaticFittingsSolverService, 'getBendAngle').and.returnValue(45);

      const lineSegments = {
        firstLine: <LengthTakeoffLineAnnotation>{ id: '2' },
        secondLine: <LengthTakeoffLineAnnotation>{ id: '3' },
      };

      actions$ = hot('a', {
        a: AutomaticFittingsActions.generateCustomSolution({
          lineSegments: lineSegments,
          groupInformation: groupInformation,
          connectorId: connectorId,
        }),
      });

      const effects = TestBed.inject(AutomaticFittingsEffects);
      expect(effects.generateCustomSolution$).toBeObservable(
        hot('(a)', {
          a: AutomaticFittingsActions.generateCustomSolutionSuccess({
            partialLineItemFittingSolution: lineItemBendSolution,
          }),
        })
      );
      expect(getBendAngleSpy).toHaveBeenCalledOnceWith(lineSegments.firstLine, lineSegments.secondLine);
      expect(getLineItemPartialSolutionSpy).toHaveBeenCalledOnceWith(45, groupInformation.id, connectorId);
    });

    it('should dispatch skipZeroDegreesBendSolution when the line item bend with 0 degree was generated', () => {
      const connectorId = '112';
      const groupInformation = { id: '33', description: 'desc_test' };

      const automaticFittingsSolverService = TestBed.inject(AutomaticFittingsSolverService);
      const getBendAngleSpy = spyOn(automaticFittingsSolverService, 'getBendAngle').and.returnValue(0);

      const lineSegments = {
        firstLine: <LengthTakeoffLineAnnotation>{ id: '2' },
        secondLine: <LengthTakeoffLineAnnotation>{ id: '3' },
      };

      actions$ = hot('a', {
        a: AutomaticFittingsActions.generateCustomSolution({
          lineSegments: lineSegments,
          groupInformation: groupInformation,
          connectorId: connectorId,
        }),
      });

      const effects = TestBed.inject(AutomaticFittingsEffects);
      expect(effects.generateCustomSolution$).toBeObservable(
        hot('(a)', {
          a: AutomaticFittingsActions.skipZeroDegreesBendSolution(),
        })
      );
      expect(getBendAngleSpy).toHaveBeenCalledOnceWith(lineSegments.firstLine, lineSegments.secondLine);
    });
  });
});
