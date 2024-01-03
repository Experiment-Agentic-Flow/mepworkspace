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
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { AutomaticFittingsSolverService } from '../services/automatic-fittings-solver.service';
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
      connectorToSolve$: of({}),
      lineSegments$: of({})
    } as AutomaticFittingsFacade;

    const stateServiceStub = <any>{
      userId$: of(''),
      userName$: of(''),
    };

    const automaticFittingsSolverServiceStub = MockService(AutomaticFittingsSolverService);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AutomaticFittingsEffects,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AutomaticFittingsFacade, useFactory: () => automaticFittingsFacadeStub },
        { provide: AutomaticFittingsSolverService, useFactory: () => automaticFittingsSolverServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(AutomaticFittingsEffects);
    expect(effects).toBeTruthy();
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
