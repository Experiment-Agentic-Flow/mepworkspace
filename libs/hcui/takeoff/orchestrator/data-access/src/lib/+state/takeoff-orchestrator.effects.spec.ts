import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { TakeoffOrchestratorApi, TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { EditTypicalRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { TypicalDefinition, WbsTagForTypical } from '@hcworkspace/hcui/typicals/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffCommands } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Guid } from 'guid-typescript';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';
import { MockService } from 'ng-mocks';
import { ISignalRHub, signalrDisconnected, signalrHubUnstarted } from 'ngrx-signalr-core';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { TakeoffOrchestratorService } from '../services/takeoff-orchestrator.service';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorEffects, ngrxSignalr } from './takeoff-orchestrator.effects';

describe('TakeoffOrchestratorEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const takeoffOrchestratorServiceStub = MockService(TakeoffOrchestratorService, {
      createAssemblyLineItemAnnotations() {
        return EMPTY;
      },
    });

    const takeoffOrchestratorHubConfigStub = {
      hubName: 'TakeoffHub',
      url: 'http://takeoffOrchestrator.service',
    };

    const automaticFittingsFacadeStub = MockService(AutomaticFittingsFacade, {
      clearSolutionsFromState() {},
    });

    const takeoffOrchestratorApi = MockService(TakeoffOrchestratorApi, {
      transactionIdSignal: signal(''),
      disconnectTakeoffHub: jest.fn(),
      createTakeoffHubConnection: jest.fn(),
    });

    const authenticateApiStub = MockService(AuthenticateApi, {
      userId: signal(''),
    });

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
        TakeoffOrchestratorEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: TakeoffOrchestratorService, useFactory: () => takeoffOrchestratorServiceStub },
        { provide: AutomaticFittingsFacade, useFactory: () => automaticFittingsFacadeStub },
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApi },
        { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
        { provide: TAKEOFF_SAGA_HUB_HOST_URI_BASE, useFactory: () => takeoffOrchestratorHubConfigStub },
      ],
    });
  });

  describe('hubUnstarted$', () => {
    it('should start hub, handle "CreateLineItemsAnnotationCompleted" event and dispatch TakeoffOrchestratorActions.takeoffCreated action', () => {
      const lineItems = [
        { id: '1', annotationGroupId: '11345', annotationId: '12', isAutomaticFitting: true } as EstimateLineItem,
        { id: '1', annotationGroupId: null, annotationId: '13', isAutomaticFitting: null } as EstimateLineItem,
      ];
      const takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroups: AnnotationGroup[] } = {
        estimateLineItems: lineItems,
        annotationGroups: [{ id: '3' } as AnnotationGroup],
      };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'CreateLineItemsAnnotationCompleted') {
          return of(takeoffInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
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
    });

    it('should start hub and handle "CreateLineItemsAnnotationError" event', () => {
      const takeoffErrorInformation: {
        descriptionNotUniqueError?: boolean;
        errorMessage?: string;
      } = {
        descriptionNotUniqueError: false,
        errorMessage: 'Null property',
      };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'CreateLineItemsAnnotationError') {
          return of(takeoffErrorInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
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
    });

    it('should start hub, handle "UnlinkLineItemAnnotationCompleted" event and show a success toast message', () => {
      const message = 'Successfully unlinked item from annotation';
      const toastService: MepToastService = TestBed.inject(MepToastService);
      toastService.success = jest.fn(() => 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      const unlinkResultInformation = { success: true, estimateLineItemId: 'estimateLineItemId' };
      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'UnlinkLineItemAnnotationCompleted') {
          return of(unlinkResultInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
            unlinkInformation: unlinkResultInformation,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
      expect(toastService.success).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith(message);
    });

    it('should start hub and handle "UnlinkLineItemAnnotationError" event', () => {
      const unlinkErrorInformation = { errorMessage: 'My error' };
      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'UnlinkLineItemAnnotationError') {
          return of(unlinkErrorInformation);
        } else {
          return EMPTY;
        }
      });
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.unlinkAnnotationFailed({
            unlinkErrorInformation: unlinkErrorInformation,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub, handle "DeleteTakeoffCompleted" event and show a success toast message', () => {
      const message = 'Successfully deleted';
      const toastService: MepToastService = TestBed.inject(MepToastService);
      toastService.success = jest.fn(() => 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      const deleteResult = { success: true, annotationGroupIdList: ['annotation_group_id1'] };
      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'DeleteTakeoffCompleted') {
          return of(deleteResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.deleteTakeoffSuccess({
            deleteInformation: deleteResult,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
      expect(toastService.success).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith(message);
    });

    it('should start hub, handle "LinkLineItemAnnotationCompleted" event and show a success toast message', () => {
      const message = 'Successfully linked line item and annotation';
      const toastService: MepToastService = TestBed.inject(MepToastService);
      toastService.success = jest.fn(() => 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      const linkResult = {
        success: true,
        estimateLineItemId: 'lineItem_id1',
        annotationGroupId: 'annotationGroup_id1',
        itemDescription: 'itemDescription',
      };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'LinkLineItemAnnotationCompleted') {
          return of(linkResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({
            linkInformation: linkResult,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
      expect(toastService.success).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith(message);
    });

    it('should start hub, handle "LinkLineItemAnnotationError" event and show a failed toast message', () => {
      const linkErrorInformation: {
        errorMessage?: string;
      } = {
        errorMessage: 'Error message',
      };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'LinkLineItemAnnotationError') {
          return of(linkErrorInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
            linkErrorInformation: { errorMessage: linkErrorInformation.errorMessage },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub, handle "DeleteTakeoffError" event and show a failed toast message', () => {
      const deleteErrorInformation: {
        errorMessage?: string;
        annotationGroupIdList?: string[];
      } = {
        errorMessage: 'Error message',
        annotationGroupIdList: ['annotationGroupId'],
      };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'DeleteTakeoffError') {
          return of(deleteErrorInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.deleteTakeoffFailed({
            deleteErrorInformation: {
              errorMessage: deleteErrorInformation.errorMessage,
              annotationGroupIdList: deleteErrorInformation.annotationGroupIdList,
            },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub, handle "UpdateTakeoffCompleted" event and dispatch updateTakeoffSuccess action and updateTakeoffSuccess event', () => {
      const message = 'Successfully updated takeoff';
      const toastService: MepToastService = TestBed.inject(MepToastService);
      toastService.success = jest.fn(() => 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      const updateResultInformation = {
        success: true,
        estimateLineItemIds: ['lineItemId'],
        annotationGroups: [
          {
            id: 'annotationGroupId',
            estimateId: 'estimateId',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = updateResultInformation.annotationGroups.map(
        (group) =>
          ({
            annotationGroup: group,
            crudOperation: CrudOperation.save,
          }) as AnnotationGroupSaveObject
      );

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'UpdateTakeoffCompleted') {
          return of(updateResultInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(abc|)', {
          a: TakeoffOrchestratorEvents.updateTakeoffSuccess({
            annotationGroupSaveObjects,
            estimateLineItemIds: updateResultInformation.estimateLineItemIds,
          }),
          b: AnnotationCommands.updateAnnotationGroupsUpdateTakeoffSagaSuccess(annotationGroupSaveObjects),
          c: { type: 'fake-startSignalRHub', hub },
        })
      );

      expect(toastService.success).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith(message);
    });

    fit('should start hub, handle "UpdateTakeoffError" event and dispatch updateTakeoffFailed event', () => {
      const error = { updateTakeoffErrorInformation: { errorMessage: 'Error message' } };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'UpdateTakeoffError') {
          return of(error.updateTakeoffErrorInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });
  });

  describe('broadcastTakeoffThroughSagaSuccess$', () => {
    [
      {
        id: '1',
        annotationGroupId: '11345',
        annotationId: null,
        isAutomaticFitting: false,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: null,
        isAutomaticFitting: false,
        itemDescription: 'description',
      } as EstimateLineItem,

      {
        id: '1',
        annotationGroupId: '12345',
        annotationId: '12',
        isAutomaticFitting: null,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: '1234',
        annotationId: null,
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: '12',
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: '123',
        annotationId: '12',
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: null,
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: '12',
        isAutomaticFitting: null,
        itemDescription: 'description',
      } as EstimateLineItem,
      { id: '1', annotationGroupId: '11345', itemDescription: 'description' } as EstimateLineItem,
    ].forEach((lineItem) => {
      it('should show success toast message for line item on TakeoffOrchestratorActions.takeoffCreated action list with 1 item', () => {
        const toastService: MepToastService = TestBed.inject(MepToastService);
        toastService.success = jest.fn(() => 'success');
        const message = 'Successfully added to Audit Trail';
        const args = 'estimateTakeoffFeature.insertItem.successInsert';
        const description = lineItem.itemDescription;
        const translocoService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue(message);
        const takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroups: AnnotationGroup[] } = {
          estimateLineItems: [lineItem],
          annotationGroups: [{ id: '3' } as AnnotationGroup],
        };

        const effects = TestBed.inject(TakeoffOrchestratorEffects);
        actions$ = hot('-a', {
          a: TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation }),
        });

        effects.takeoffCreated$.subscribe();
        getTestScheduler().flush();

        expect(toastService.success).toHaveBeenCalledTimes(1);
        expect(toastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledTimes(1);
        expect(translateSpy).toHaveBeenCalledWith(args, Object({ itemDescription: description }));
      });
    });

    [
      {
        id: '1',
        annotationGroupId: null,
        annotationId: null,
        isAutomaticFitting: false,
        itemDescription: 'description',
      } as EstimateLineItem,

      {
        id: '1',
        annotationGroupId: '12345',
        annotationId: '12',
        isAutomaticFitting: null,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: '1234',
        annotationId: null,
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: '12',
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: '123',
        annotationId: '12',
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: null,
        isAutomaticFitting: true,
        itemDescription: 'description',
      } as EstimateLineItem,
      {
        id: '1',
        annotationGroupId: null,
        annotationId: '12',
        isAutomaticFitting: null,
        itemDescription: 'description',
      } as EstimateLineItem,
    ].forEach((lineItem) => {
      it('should show success toast message for line item on TakeoffOrchestratorActions.takeoffCreated action list with 2 items', () => {
        const toastService: MepToastService = TestBed.inject(MepToastService);
        toastService.success = jest.fn(() => 'success');
        const message = 'Successfully added to Audit Trail';
        const args = 'estimateTakeoffFeature.insertItem.successInsert';
        const description = lineItem.itemDescription;
        const translocoService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue(message);
        const takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroups: AnnotationGroup[] } = {
          estimateLineItems: [
            lineItem,
            { id: '1', annotationGroupId: '11345', itemDescription: 'description' } as EstimateLineItem,
          ],
          annotationGroups: [{ id: '3' } as AnnotationGroup],
        };

        const effects = TestBed.inject(TakeoffOrchestratorEffects);
        actions$ = hot('-a', {
          a: TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation }),
        });

        effects.takeoffCreated$.subscribe();
        getTestScheduler().flush();

        expect(toastService.success).toHaveBeenCalledTimes(1);
        expect(toastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledTimes(1);
        expect(translateSpy).toHaveBeenCalledWith(args, Object({ itemDescription: description }));
      });
    });

    [
      {
        id: '1',
        annotationGroupId: '11345',
        annotationId: null,
        isAutomaticFitting: false,
        itemDescription: 'description',
      } as EstimateLineItem,
      { id: '1', annotationGroupId: '11345', annotationId: null, itemDescription: 'description' } as EstimateLineItem,
    ].forEach((lineItem) => {
      it('should show success toast message for items with fittings on TakeoffOrchestratorActions.takeoffCreated action', () => {
        const toastService: MepToastService = TestBed.inject(MepToastService);
        toastService.success = jest.fn(() => 'success');
        const message = 'Successfully added to Audit Trail';
        const args = 'estimateTakeoffFeature.insertItem.automaticFittingsSuccess';
        const description = lineItem.itemDescription;
        const translocoService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue(message);
        const takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroups: AnnotationGroup[] } = {
          estimateLineItems: [
            lineItem,
            { id: '1', annotationGroupId: '11345', itemDescription: 'description' } as EstimateLineItem,
          ],
          annotationGroups: [{ id: '3' } as AnnotationGroup],
        };

        const effects = TestBed.inject(TakeoffOrchestratorEffects);
        actions$ = hot('-a', {
          a: TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation }),
        });

        effects.takeoffCreated$.subscribe();
        getTestScheduler().flush();

        expect(toastService.success).toHaveBeenCalledTimes(1);
        expect(toastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledTimes(1);
        expect(translateSpy).toHaveBeenCalledWith(args, Object({ itemDescription: description, numberOfFittings: 1 }));
      });
    });
  });

  it('should return takeoffOrchestratorDisconnected on SIGNALR_DISCONNECTED', () => {
    actions$ = hot('a|', {
      a: signalrDisconnected({ hubName: 'TakeoffHub', url: 'http://takeoffOrchestrator.service' }),
    });

    const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

    expect(takeoffOrchestratorEffect.hubDisconnected$).toBeObservable(
      hot('b|', {
        b: TakeoffOrchestratorActions.takeoffOrchestratorDisconnected(),
      })
    );
  });

  describe('createComponentLineItemsAnnotations$', () => {
    it('should trigger the saga orchestration workflow by performing a request using createComponentLineItemsAnnotations() method', () => {
      const lineItems: EstimateLineItem[] = [<any>{ id: '1' }];
      const annotations: AnnotationGroup[] = [
        <any>{ id: 'annotationGroupId', drawingId: 'drawingId', estimateId: 'estimateId' },
      ];

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.createComponentLineItemsAnnotations({
          lineItems: lineItems,
          annotationGroups: annotations,
        }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'createComponentLineItemsAnnotations')
        .mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.createComponentLineItemsAnnotations$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch takeoffError when there is an error thrown by takeoffOrchestratorService.createComponentLineItemsAnnotations()', () => {
      const lineItems: EstimateLineItem[] = [<any>{ id: '1' }];
      const annotations: AnnotationGroup[] = [
        <any>{ id: 'annotationGroupId', drawingId: 'drawingId', estimateId: 'estimateId' },
      ];

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.createComponentLineItemsAnnotations({
          lineItems: lineItems,
          annotationGroups: annotations,
        }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      const errorMessage = <any>{ message: 'Server error' };
      jest
        .spyOn(takeoffOrchestratorService, 'createComponentLineItemsAnnotations')
        .mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.createComponentLineItemsAnnotations$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.takeoffError({
            takeoffErrorInformation: { descriptionNotUniqueError: false, errorMessage: errorMessage },
          }),
        })
      );
    });
  });

  describe('createAssemblyLineItemAnnotations$', () => {
    it('should trigger the saga orchestration workflow by performing a request using createAssemblyLineItemAnnotations() method', () => {
      const lineItem = { id: '1' } as EstimateLineItem;
      const annotations: AnnotationGroup[] = [
        {
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          annotations: [],
        } as AnnotationGroup,
      ];

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.createAssemblyLineItemAnnotations({
          lineItem: lineItem,
          annotationGroups: annotations,
        }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'createAssemblyLineItemAnnotations')
        .mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.createAssemblyLineItemAnnotations$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch takeoffError when there is an error thrown by takeoffOrchestratorService.createAssemblyLineItemAnnotations()', () => {
      const lineItem = { id: '1' } as EstimateLineItem;
      const annotations: AnnotationGroup[] = [
        {
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          annotations: [],
        } as AnnotationGroup,
      ];

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.createAssemblyLineItemAnnotations({
          lineItem: lineItem,
          annotationGroups: annotations,
        }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      const errorMessage = <any>{ message: 'Server error' };
      jest
        .spyOn(takeoffOrchestratorService, 'createAssemblyLineItemAnnotations')
        .mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.createAssemblyLineItemAnnotations$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.takeoffError({
            takeoffErrorInformation: { descriptionNotUniqueError: false, errorMessage: errorMessage },
          }),
        })
      );
    });
  });

  describe('unlinkLineItemsAnnotation$', () => {
    it('should trigger the saga orchestration workflow by performing a request using unlinkLineItemAnnotation() method', () => {
      const item = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estId1',
      };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkLineItemAnnotation({ unlinkItem: item }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);

      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'unlinkLineItemAnnotation')
        .mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.unlinkAnnotation$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch unlinkAnnotationFailed when there is an error thrown by takeoffOrchestratorService.unlinkLineItemAnnotation()', () => {
      const item = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        estimateId: 'estId1',
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkLineItemAnnotation({ unlinkItem: item }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const unlinkErrorInformation = { errorMessage: 'Server error' };
      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'unlinkLineItemAnnotation')
        .mockReturnValue(throwError(unlinkErrorInformation.errorMessage));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.unlinkAnnotation$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.unlinkAnnotationFailed({ unlinkErrorInformation: unlinkErrorInformation }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(item, transactionId);
    });

    it('should show a failed toast message when unlinkAnnotationFailed action is dispatched', () => {
      const message = 'Failed to unlink item from annotation';
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn(() => 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.unlinkAnnotationFailed({
          unlinkErrorInformation: { errorMessage: 'Server error' },
        }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      effect.unlinkAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(toastService.error).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(message);
    });
  });

  describe('delete takeoff', () => {
    it('should trigger the saga orchestration workflow by performing a request using deleteTakeoff() method on deleteTakeoff action', () => {
      const item = {
        estimateLineItemIdList: ['estimateLineItemId1'],
        annotationGroupIdList: ['annotationGroupId1'],
        estimateId: 'estId1',
      };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoff({ deleteItems: item }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'deleteTakeoff').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.deleteTakeoff$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch deleteTakeoffFailed when there is an error thrown by takeoffOrchestratorService.deleteTakeoff() on deleteTakeoff action', () => {
      const item = {
        estimateLineItemIdList: ['estimateLineItemId1'],
        annotationGroupIdList: ['annotationGroupId1'],
        estimateId: 'estId1',
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoff({ deleteItems: item }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const errorMessage = <any>{ message: 'Server error' };
      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'deleteTakeoff')
        .mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.deleteTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.deleteTakeoffFailed({
            deleteErrorInformation: { errorMessage: errorMessage, annotationGroupIdList: item.annotationGroupIdList },
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('startDeleteTakeoff$', () => {
    it('should forward deleteItems from startDeleteTakeoff to deleteTakeoff ', () => {
      const itemToDelete = {
        estimateLineItemIdList: ['lineItem_id1'],
        annotationGroupIdList: ['annotationGroup_id1'],
        estimateId: 'est_id1',
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItems: itemToDelete }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.startDeleteTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.deleteTakeoff({ deleteItems: itemToDelete }),
        })
      );
    });
  });

  describe('deleteTakeoffFailed$', () => {
    it('should show a failed toast message', () => {
      const message = 'Failed to delete from Estimate';
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn(() => 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      const annotationGroupIdList = ['groupId'];
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteTakeoffFailed({
          deleteErrorInformation: { errorMessage: 'Server error', annotationGroupIdList: annotationGroupIdList },
        }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.deleteTakeoffFailed$).toBeObservable(
        hot('a', {
          a: SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas({
            groupId: annotationGroupIdList[0],
          }),
        })
      );
      expect(toastService.error).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(message);
    });
  });

  describe('linkLineItemAnnotation$', () => {
    it('should trigger the saga orchestration workflow by performing a request using linkLineItemAnnotation() method', () => {
      const item = {
        measurementId: 'measurementId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
        drawingId: 'drawingId',
      };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem: item }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'linkLineItemAnnotation').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.linkAnnotation$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch linkLineItemAnnotationFailed when there is an error thrown by takeoffOrchestratorService.linkLineItemAnnotation()', () => {
      const item = {
        annotationGroupId: 'annotationGroupId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
        drawingId: 'drawingId',
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem: item }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const errorMessage = <any>{ message: 'Server error' };
      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'linkLineItemAnnotation')
        .mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.linkAnnotation$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
            linkErrorInformation: { errorMessage: errorMessage },
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('linkLineItemAnnotationFailed$', () => {
    it('should show a failed toast message', () => {
      const message = 'Failed to link item to annotation';
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn(() => 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
          linkErrorInformation: { errorMessage: 'Server error' },
        }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      effect.linkLineItemAnnotationFailed$.subscribe();
      getTestScheduler().flush();

      expect(toastService.error).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(message);
    });
  });

  describe('takeoffError$', () => {
    it('should show a failed toast message', () => {
      const message = 'Failed to add to Audit Trail';
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn(() => 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.takeoffError({
          takeoffErrorInformation: { descriptionNotUniqueError: false, errorMessage: 'Server error' },
        }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      effect.takeoffError$.subscribe();
      getTestScheduler().flush();

      expect(toastService.error).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(message);
    });
  });

  describe('updateTakeoff$', () => {
    it('should dispatch addToRun when there the ActionType is addToRun', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const actionType = ActionType.addToRun;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation, actionType }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.addToRun({ updateTakeoffInformation }),
        })
      );
    });

    it('should dispatch modifyAnnotations when there the ActionType is commitPendingAnnotations', () => {
      // This scenario currently (Sep 2025) covers AddToRun + MultiPageRun operations and updates from the annotations
      // side panel.

      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const actionType = ActionType.commitPendingAnnotations;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation, actionType }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.modifyAnnotations({ updateTakeoffInformation }),
        })
      );
    });

    it('should dispatch addPoint when there the ActionType is addPoint', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const actionType = ActionType.addPoint;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation, actionType }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.addPoint({ updateTakeoffInformation }),
        })
      );
    });

    it('should dispatch deleteAnnotations when there the ActionType is deleteAnnotations', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const actionType = ActionType.deleteAnnotations;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation, actionType }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.deleteAnnotations({ updateTakeoffInformation }),
        })
      );
    });

    it(`should dispatch excludeAnnotation when the ActionType is ${ActionType.excludeCount}`, () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation, actionType: ActionType.excludeCount }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.excludeAnnotation({ updateTakeoffInformation }),
        })
      );
    });

    it(`should dispatch includeAnnotation when the ActionType is ${ActionType.includeCount}`, () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation, actionType: ActionType.includeCount }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.includeAnnotation({ updateTakeoffInformation }),
        })
      );
    });

    it('should dispatch modifyAnnotations when there the ActionType is modifyAnnotations', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      const actionType = ActionType.modifyAnnotations;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation, actionType }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.modifyAnnotations({ updateTakeoffInformation }),
        })
      );
    });
  });

  describe('addToRun$', () => {
    it('should trigger the saga orchestration workflow by performing a request using addToRun() method', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.addToRun({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'addToRun').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.addToRun$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(updateTakeoffInformation, transactionId);
    });

    it('should dispatch addToRunFailed when there is an error thrown by takeoffOrchestratorService.addToRun()', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.addToRun({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const error = 'Server error';
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'addToRun').mockReturnValue(throwError(error));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.addToRun$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.addToRunFailed({ errorMessage: error }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch updateTakeoffFailed on addToRunFailed action', () => {
      const error = { updateTakeoffErrorInformation: { errorMessage: 'Server error' } };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.addToRunFailed(error.updateTakeoffErrorInformation),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.addToRunFailed$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
        })
      );
    });
  });

  describe('addPoint$', () => {
    it('should trigger the saga orchestration workflow by performing a request using addPoint() method', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.addPoint({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'addPoint').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.addPoint$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(updateTakeoffInformation, transactionId);
    });

    it('should dispatch addPointFailed when there is an error thrown by takeoffOrchestratorService.addPoint()', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.addPoint({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const error = 'Server error';
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'addPoint').mockReturnValue(throwError(error));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.addPoint$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.addPointFailed({ errorMessage: error }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch updateTakeoffFailed on addPointFailed action', () => {
      const error = { updateTakeoffErrorInformation: { errorMessage: 'Server error' } };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.addPointFailed(error.updateTakeoffErrorInformation),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.addPointFailed$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
        })
      );
    });
  });

  describe('deleteAnnotations$', () => {
    it('should trigger the saga orchestration workflow by performing a request using deleteAnnotations() method', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteAnnotations({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'deleteAnnotations').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.deleteAnnotations$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(updateTakeoffInformation, transactionId);
    });

    it('should dispatch deleteAnnotationsFailed when there is an error thrown by takeoffOrchestratorService.deleteAnnotations()', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteAnnotations({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const error = 'Server error';
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'deleteAnnotations').mockReturnValue(throwError(error));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.deleteAnnotations$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.deleteAnnotationsFailed({ errorMessage: error }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch updateTakeoffFailed on deleteAnnotationsFailed action', () => {
      const error = { updateTakeoffErrorInformation: { errorMessage: 'Server error' } };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.deleteAnnotationsFailed(error.updateTakeoffErrorInformation),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.deleteAnnotationsFailed$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
        })
      );
    });
  });

  describe('excludeAnnotation$', () => {
    it('should trigger the saga orchestration workflow by performing a request using excludeAnnotation() method', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.excludeAnnotation({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'excludeAnnotation').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.excludeAnnotation$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(updateTakeoffInformation, transactionId);
    });

    it('should dispatch excludeAnnotationFailed when there is an error thrown by takeoffOrchestratorService.excludeAnnotation()', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.excludeAnnotation({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const error = 'Server error';
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'excludeAnnotation').mockReturnValue(throwError(error));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.excludeAnnotation$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.excludeAnnotationFailed({ errorMessage: error }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch updateTakeoffFailed on excludeAnnotationFailed action', () => {
      const error = { updateTakeoffErrorInformation: { errorMessage: 'Server error' } };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.excludeAnnotationFailed(error.updateTakeoffErrorInformation),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.excludeAnnotationFailed$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
        })
      );
    });
  });

  describe('includeAnnotation$', () => {
    it('should trigger the saga orchestration workflow by performing a request using includeAnnotation() method', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.includeAnnotation({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'includeAnnotation').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.includeAnnotation$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(updateTakeoffInformation, transactionId);
    });

    it('should dispatch includeAnnotationFailed when there is an error thrown by takeoffOrchestratorService.includeAnnotation()', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.includeAnnotation({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const error = 'Server error';
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'includeAnnotation').mockReturnValue(throwError(error));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.includeAnnotation$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.includeAnnotationFailed({ errorMessage: error }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch updateTakeoffFailed on includeAnnotationFailed action', () => {
      const error = { updateTakeoffErrorInformation: { errorMessage: 'Server error' } };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.includeAnnotationFailed(error.updateTakeoffErrorInformation),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.includeAnnotationFailed$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
        })
      );
    });
  });

  describe('updateWorkspaceScale$', () => {
    it('should trigger the saga orchestration workflow by performing a request using updateWorkspaceScale() method', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateWorkspaceScale({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'updateWorkspaceScale').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateWorkspaceScale$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(updateTakeoffInformation, transactionId);
    });

    it('should dispatch updateWorkspaceScaleFailed when there is an error thrown by takeoffOrchestratorService.updateWorkspaceScale()', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateWorkspaceScale({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const error = 'Server error';
      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'updateWorkspaceScale')
        .mockReturnValue(throwError(error));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateWorkspaceScale$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateWorkspaceScaleFailed({ errorMessage: error }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch updateTakeoffFailed on excludeAnnotationFailed action', () => {
      const error = { updateTakeoffErrorInformation: { errorMessage: 'Server error' } };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.excludeAnnotationFailed(error.updateTakeoffErrorInformation),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.excludeAnnotationFailed$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
        })
      );
    });
  });

  it('should start hub, handle "UpdateByScaleChangeCompleted" event and dispatch updateTakeoffByScaleChangeSuccess action', () => {
    const updateInformation = {
      success: true,
      drawingId: 'drawingId',
      newScale: <Scale>{
        id: 'scaleId',
      },
    };

    const hub: any = {
      on: jest.fn(),
    };

    hub.on.mockImplementation((eventName) => {
      if (eventName === 'UpdateByScaleChangeCompleted') {
        return of(updateInformation);
      } else {
        return EMPTY;
      }
    });

    jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
      const result = callback({ hub });
      return () => result;
    }) as any);
    jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
      return {
        type: 'fake-startSignalRHub',
        hub: _hub,
      };
    }) as any);

    actions$ = hot('a|', {
      a: signalrHubUnstarted,
    });

    const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

    expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
      hot('(ab|)', {
        a: TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
          updateInformation: updateInformation,
        }),
        b: { type: 'fake-startSignalRHub', hub },
      })
    );
  });

  it('should start hub, handle "UpdateByScaleChangeError" event and dispatch updateTakeoffByScaleChangeFailed action', () => {
    const updateErrorInformation: {
      errorMessage: string;
      newScaleName: string;
      drawingId: string;
    } = {
      errorMessage: 'Error message',
      newScaleName: 'Scale Name',
      drawingId: 'drawingId',
    };

    const hub: any = {
      on: jest.fn(),
    };

    hub.on.mockImplementation((eventName) => {
      if (eventName === 'UpdateByScaleChangeError') {
        return of(updateErrorInformation);
      } else {
        return EMPTY;
      }
    });

    jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
      const result = callback({ hub });
      return () => result;
    }) as any);
    jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
      return {
        type: 'fake-startSignalRHub',
        hub: _hub,
      };
    }) as any);

    actions$ = hot('a|', {
      a: signalrHubUnstarted,
    });

    const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

    expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
      hot('(bc|)', {
        b: TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
          errorMessage: updateErrorInformation.errorMessage,
          drawingId: updateErrorInformation.drawingId,
        }),
        c: { type: 'fake-startSignalRHub', hub },
      })
    );
  });

  describe('updateTakeoffByScaleChange$', () => {
    it('should call updateTakeoffByScaleChange() method', () => {
      const updateByScaleChange = {
        estimateId: 'estimateId',
        newScale: <Scale>{
          id: 'scaleId',
        },
        drawingId: 'drawingId',
        scaleMultiplierRatio: 1,
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoffByScaleChange({ updateByScaleChange }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest

        .spyOn(takeoffOrchestratorService, 'updateTakeoffByScaleChange')

        .mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoffByScaleChange$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(updateByScaleChange, transactionId);
    });

    it('should dispatch updateTakeoffByScaleChangeFailed when there is an error thrown by takeoffOrchestratorService.updateTakeoffByScaleChange()', () => {
      const updateByScaleChange = {
        estimateId: 'estimateId',
        newScale: <Scale>{
          id: 'scaleId',
        },
        drawingId: 'drawingId',
        scaleMultiplierRatio: 1,
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.updateTakeoffByScaleChange({ updateByScaleChange }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const error = { errorMessage: 'Server error' };
      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'updateTakeoffByScaleChange')
        .mockReturnValue(throwError(error));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.updateTakeoffByScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
            errorMessage: error,
            drawingId: updateByScaleChange.drawingId,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createTakeoffHubConnection$ and disconnectTakeoffHub$', () => {
    it('should call createTakeoffHubConnection when DrawingsEvents.drawingsPageInitialized is dispatched', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const authenticateApi = TestBed.inject(AuthenticateApi);

      jest.spyOn(Guid, 'create').mockReturnValue({ toString: () => 'guid-123' } as any);
      jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-1');

      const createTakeoffHubConnectionSpy = jest.spyOn(takeoffOrchestratorApi, 'createTakeoffHubConnection');

      actions$ = hot('a', {
        a: DrawingsEvents.drawingsPageInitialized({ estimateId: 'estimate-1' }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);
      effect.createTakeoffHubConnection$.subscribe();
      getTestScheduler().flush();

      expect(createTakeoffHubConnectionSpy).toHaveBeenCalledWith('estimate-1', 'user-1', 'guid-123');
    });

    it('should call disconnectTakeoffHub when DrawingsEvents.drawingsPageDestroyed is dispatched', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApi);
      const authenticateApi = TestBed.inject(AuthenticateApi);

      jest.spyOn(takeoffOrchestratorApi, 'transactionIdSignal').mockReturnValue('guid-123');
      jest.spyOn(authenticateApi, 'userId').mockReturnValue('user-1');

      const disconnectTakeoffHubSpy = jest.spyOn(takeoffOrchestratorApi, 'disconnectTakeoffHub');

      actions$ = hot('a', {
        a: DrawingsEvents.drawingsPageDestroyed({ estimateId: 'estimate-2' }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);
      effect.disconnectTakeoffHub$.subscribe();
      getTestScheduler().flush();

      expect(disconnectTakeoffHubSpy).toHaveBeenCalledWith('estimate-2', 'user-1', 'guid-123');
    });
  });

  describe('updateTakeoffByScaleChangeSuccess$', () => {
    it('should dispatch reloadAnnotationGroups and updateTakeoffByScaleChangeSuccess events when the updateTakeoffByScaleChangeSuccess action is dispatched', () => {
      const drawingId = 'drawing-123';
      const newScale = { id: 'scale-id' } as Scale;
      const action = TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
        updateInformation: { drawingId, newScale },
      });
      const reloadAction = AnnotationCommands.reloadAnnotationGroups();
      const successAction = TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess({ drawingId, newScale });

      actions$ = hot('-a', { a: action });
      const expected = cold('-(bc)', { b: reloadAction, c: successAction });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);
      expect(takeoffOrchestratorEffect.updateTakeoffByScaleChangeSuccess$).toBeObservable(expected);
    });
  });

  describe('updateTakeoffByScaleChangeFailed$', () => {
    it('should dispatch updateTakeoffByScaleChangeFailed event when the updateTakeoffByScaleChangeFailed action is dispatched', () => {
      const drawingId = 'drawing-123';
      const errorMessage = 'Scale change failed';
      const action = TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({ drawingId, errorMessage });
      const completion = TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed({ drawingId });

      actions$ = hot('-a', { a: action });
      const expected = cold('-b', { b: completion });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);
      expect(takeoffOrchestratorEffect.updateTakeoffByScaleChangeFailed$).toBeObservable(expected);
    });
  });

  describe('editTypical$', () => {
    it('should call editTypical service method and return EMPTY on success', () => {
      const typicalHeaderId = 'typical123';
      const typicalData = {
        typicalHeaderId,
        typicalHeaderName: 'Test Typical',
        categoryId: 'cat456',
        categoryName: 'Electrical',
        items: [
          {
            id: 'item-001',
            estimateId: 'est-123',
            itemDescription: 'Electrical Junction Box',
          },
          {
            id: 'item-002',
            estimateId: 'est-123',
            itemDescription: 'EMT Conduit',
          },
        ] as EstimateLineItem[],
        tags: [
          {
            id: 'tag-001',
            name: 'Floor 1',
            quantity: 1,
            deleted: false,
          },
        ] as WbsTagForTypical[],
      } as TypicalDefinition;

      const annotationGroupIdsToDelete = ['annotation1', 'annotation2', 'annotation3'];

      const editTypicalRequest: EditTypicalRequest = {
        editTypicalData: typicalData,
        annotationGroupIdsToDelete,
      };

      const transactionId = 'transactionId';
      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'editTypical').mockReturnValue(of(typicalHeaderId));

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.editTypical({ editTypicalRequest }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.editTypical$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledWith(editTypicalRequest, transactionId);
    });

    it('should dispatch TakeoffOrchestratorActions.editTypicalFailed when there is an error thrown by takeoffOrchestratorService.editTypical()', () => {
      const typicalHeaderId = 'typical123';
      const typicalData = {
        typicalHeaderId,
        typicalHeaderName: 'Test Typical',
        categoryId: 'cat456',
        categoryName: 'Electrical',
        items: [
          {
            id: 'item-001',
            estimateId: 'est-123',
            itemDescription: 'Electrical Junction Box',
          },
          {
            id: 'item-002',
            estimateId: 'est-123',
            itemDescription: 'EMT Conduit',
          },
        ] as EstimateLineItem[],
        tags: [
          {
            id: 'tag-001',
            name: 'Floor 1',
            quantity: 1,
            deleted: false,
          },
        ] as WbsTagForTypical[],
      } as TypicalDefinition;

      const annotationGroupIdsToDelete = ['item1', 'item2', 'item3'];

      const editTypicalRequest: EditTypicalRequest = {
        editTypicalData: typicalData,
        annotationGroupIdsToDelete,
      };

      const errorMessage = 'Failed to edit typical';
      const transactionId = 'transactionId';
      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest
        .spyOn(takeoffOrchestratorService, 'editTypical')
        .mockReturnValue(throwError(errorMessage));

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.editTypical({ editTypicalRequest }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.editTypical$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.editTypicalFailed({ errorMessage }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledWith(editTypicalRequest, transactionId);
    });
  });

  describe('editTypicalSuccess$', () => {
    it('should dispatch both TakeoffOrchestratorEvents.editTypicalSuccess and AnnotationCommands.syncDeletedAnnotationGroups actions', () => {
      const typicalHeaderId = 'typical123';
      const deletedAnnotationGroupIds = ['a1', 'a2'];
      const success = true;

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.editTypicalSuccess({ success, typicalHeaderId, deletedAnnotationGroupIds }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.editTypicalSuccess$).toBeObservable(
        hot('(ab)', {
          a: TakeoffOrchestratorEvents.editTypicalSuccess({ typicalHeaderId, deletedAnnotationGroupIds }),
          b: AnnotationCommands.syncDeletedAnnotationGroups(deletedAnnotationGroupIds),
        })
      );
    });
  });

  describe('Edit Typical Hub Events', () => {
    it('should start hub, handle "EditTypicalCompleted" event and dispatch editTypicalSuccess action with all properties', () => {
      const editTypicalInformation = {
        success: true,
        typicalHeaderId: 'typical-123',
        deletedAnnotationGroupIds: ['g1', 'g2'],
      };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'EditTypicalCompleted') {
          return of(editTypicalInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.editTypicalSuccess({
            success: editTypicalInformation.success,
            typicalHeaderId: editTypicalInformation.typicalHeaderId,
            deletedAnnotationGroupIds: editTypicalInformation.deletedAnnotationGroupIds,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub, handle "EditTypicalError" event and dispatch editTypicalFailed action', () => {
      const errorInformation = {
        errorMessage: 'Failed to edit typical',
      };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'EditTypicalError') {
          return of(errorInformation);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const takeoffOrchestratorEffect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(takeoffOrchestratorEffect.listenToTakeoffEvents$).toBeObservable(
        hot('(ab|)', {
          a: TakeoffOrchestratorActions.editTypicalFailed({
            errorMessage: errorInformation.errorMessage,
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });
  });

  describe('modifyAnnotations$', () => {
    it('should trigger the saga orchestration workflow by performing a request using modifyAnnotations() method', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };
      const transactionId = 'transactionId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.modifyAnnotations({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const takeoffOrchastratorApi = TestBed.inject(TakeoffOrchestratorApi);
      jest.spyOn(takeoffOrchastratorApi, 'transactionIdSignal').mockReturnValue(transactionId);
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'modifyAnnotations').mockReturnValue(of(<any>{}));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.modifyAnnotations$).toBeObservable(cold(''));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(updateTakeoffInformation, transactionId);
    });

    it('should dispatch modifyAnnotationsFailed when there is an error thrown by takeoffOrchestratorService.modifyAnnotations()', () => {
      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.modifyAnnotations({ updateTakeoffInformation }),
      });

      const takeoffOrchestratorService = TestBed.inject(TakeoffOrchestratorService);
      const error = 'Server error';
      const serviceSpy = jest.spyOn(takeoffOrchestratorService, 'modifyAnnotations').mockReturnValue(throwError(error));

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.modifyAnnotations$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.modifyAnnotationsFailed({ errorMessage: error }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('modifyAnnotationsFailed$', () => {
    it('should dispatch updateTakeoffFailed on modifyAnnotationsFailed action', () => {
      const errorMessage = 'Server error';
      const error = { updateTakeoffErrorInformation: { errorMessage } };
      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.modifyAnnotationsFailed({ errorMessage }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);

      expect(effect.modifyAnnotationsFailed$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorEvents.updateTakeoffFailed(error),
        })
      );
    });
  });

  describe('updateTakeoffFailed$', () => {
    it('should show an error toast message with failure message', () => {
      const message = 'Update failed';
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn(() => 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      actions$ = hot('a', {
        a: TakeoffOrchestratorEvents.updateTakeoffFailed({
          updateTakeoffErrorInformation: {
            errorMessage: 'Server error',
          },
        }),
      });

      const effect = TestBed.inject(TakeoffOrchestratorEffects);
      effect.updateTakeoffFailed$.subscribe();
      getTestScheduler().flush();

      expect(translocoService.translate).toHaveBeenCalledWith('estimateTakeoffFeature.update.failedUpdate');
      expect(toastService.error).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(message);
    });
  });

  describe('editTypicalFailed$', () => {
    it('should show error toast and dispatch editTypicalFailed event', () => {
      const message = 'Edit Typical Failed';
      const errorMessage = 'test error';

      const toastService = TestBed.inject(MepToastService);
      toastService.error = jest.fn(() => 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      actions$ = hot('a', {
        a: TakeoffOrchestratorActions.editTypicalFailed({ errorMessage }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorEvents.editTypicalFailed({ errorMessage }),
      });

      const effects = TestBed.inject(TakeoffOrchestratorEffects);
      expect(effects.editTypicalFailed$).toBeObservable(expected);
      getTestScheduler().flush();

      expect(translocoService.translate).toHaveBeenCalledWith('estimateTakeoffFeature.editTypical.failedEditTypical');
      expect(toastService.error).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(message);
    });
  });
});
