import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, EMPTY } from 'rxjs';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ngrxSignalr, TakeoffOrchestratorEffects } from './takeoff-orchestrator.effects';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { ISignalRHub, SIGNALR_DISCONNECTED, SIGNALR_HUB_UNSTARTED } from 'ngrx-signalr-core';
import { createAction } from '@ngrx/store';
import { hot, cold } from 'jasmine-marbles';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { provideMockStore } from '@ngrx/store/testing';

describe('TakeoffOrchestratorEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffOrchestratorEffects,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: ToastService, useFactory: () => MockService(ToastService) },
      ],
    });
  });

  describe('hubUnstarted$', () => {
    it('should start hub, handle "CreateLineItemAnnotationCompleted" event and show a success toast message for line items', () => {
      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.success = jasmine.createSpy('success');

      const takeoffInformation: { estimateLineItem: EstimateLineItem; annotationGroup: AnnotationGroup } = {
        estimateLineItem: { id: '1' } as EstimateLineItem,
        annotationGroup: { id: '3' } as AnnotationGroup,
      };

      const hub = {
        on: jasmine.createSpy('hub.on').and.callFake((eventName) => {
          if (eventName === 'CreateLineItemAnnotationCompleted') {
            return of(takeoffInformation);
          }
          if (eventName === 'CreateLineItemAnnotationError') {
            return EMPTY;
          }
        }),
      };
      spyOn(ngrxSignalr, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      spyOn(ngrxSignalr, 'startSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: createAction(SIGNALR_HUB_UNSTARTED),
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.takeoffCreated({
            takeoffInformation: takeoffInformation,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
      expect(toastService.success).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith('en.estimateTakeoff.insertItem.successInsert');
    });

    it('should start hub, handle "CreateLineItemAnnotationCompleted" event and show a success toast message for automatic fittings', () => {
      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.success = jasmine.createSpy('success');

      const takeoffInformation: { estimateLineItem: EstimateLineItem; annotationGroup: AnnotationGroup } = {
        estimateLineItem: { id: '1', isAutomaticFitting: true } as EstimateLineItem,
        annotationGroup: { id: '3' } as AnnotationGroup,
      };

      const hub = {
        on: jasmine.createSpy('hub.on').and.callFake((eventName) => {
          if (eventName === 'CreateLineItemAnnotationCompleted') {
            return of(takeoffInformation);
          }
          if (eventName === 'CreateLineItemAnnotationError') {
            return EMPTY;
          }
        }),
      };
      spyOn(ngrxSignalr, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      spyOn(ngrxSignalr, 'startSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: createAction(SIGNALR_HUB_UNSTARTED),
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.takeoffCreated({
            takeoffInformation: takeoffInformation,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
      expect(toastService.success).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith('en.estimateTakeoff.insertItem.automaticFittingsSuccess');
    });

    it('should start hub and handle "CreateLineItemAnnotationError" event', () => {
      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jasmine.createSpy('error');

      const takeoffErrorInformation: {
        descriptionNotUniqueError?: boolean;
        isAssembly: boolean;
        isAutomaticFitting: boolean;
      } = {
        isAssembly: false,
        isAutomaticFitting: false,
      };

      const hub = {
        on: jasmine.createSpy('hub.on').and.callFake((eventName) => {
          if (eventName === 'CreateLineItemAnnotationCompleted') {
            return EMPTY;
          }
          if (eventName === 'CreateLineItemAnnotationError') {
            return of(takeoffErrorInformation);
          }
        }),
      };
      spyOn(ngrxSignalr, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      spyOn(ngrxSignalr, 'startSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: createAction(SIGNALR_HUB_UNSTARTED),
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.takeoffError({
            takeoffErrorInformation: takeoffErrorInformation,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
      expect(toastService.error).toHaveBeenCalledTimes(1);
    });
  });

  it('should return takeoffOrchestratorDisconnected on SIGNALR_DISCONNECTED', () => {
    actions$ = hot('a|', {
      a: createAction(SIGNALR_DISCONNECTED),
    });

    const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

    expect(takeoffOrchestratorEffect.hubDisconnected$).toBeObservable(
      hot('b|', {
        b: TakeoffOrchestratorActions.takeoffOrchestratorDisconnected(),
      })
    );
  });
});
