import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Guid } from 'guid-typescript';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { ISignalRHub, signalrHubUnstarted } from 'ngrx-signalr-core';
import { EMPTY, firstValueFrom, Observable, of, throwError } from 'rxjs';
import { VersionDrawingsService } from '../../services/version-drawings.service';
import { createDrawingVersionSuccess } from '../drawings.actions';
import {
  orchestrateCopyAnnotationsCancelRequested,
  orchestrateCopyAnnotationsCancelSuccess,
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully,
  orchestrateCopyAnnotationsToNewDrawingRequestError,
  restoreDrawingVersion,
  restoreDrawingVersionErrored,
  restoreDrawingVersionSuccess,
} from './version-drawings.actions';
import { ngrxSignalr, VersionDrawingsEffects } from './version-drawings.effects';
import { VersionDrawingsFacade } from './version-drawings.facade';

describe('VersionDrawingsEffects', () => {
  let actions$: Observable<any>;
  let versionDrawingsService: VersionDrawingsService;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let estimatesApi: EstimatesApi;
  let correlationId: string = Guid.create().toString();

  beforeEach(() => {
    const versionDrawingsHubConfigStub = {
      hubName: 'VersionDrawingsHub',
      url: 'http://drawings.service',
    };

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of('test-estimate-id'),
    });

    versionDrawingsFacade = MockService(VersionDrawingsFacade, {
      newRequests$: of(<any>[
        {
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          correlationId: correlationId,
          estimateId: 'estimate-id',
        },
      ]),
    });

    versionDrawingsService = MockService(VersionDrawingsService);
    const toastServiceStub = MockService(ToastService);

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        VersionDrawingsEffects,
        { provide: VersionDrawingsService, useFactory: () => versionDrawingsService },
        { provide: VersionDrawingsFacade, useValue: versionDrawingsFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE, useFactory: () => versionDrawingsHubConfigStub },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  type OrchestrateCopyAnnotationsCancelStarted = {
    correlationIds?: string[];
  } & Action<'[Version Drawings] Orchestrate Copy Annotations Cancel Started'>;
  type OrchestrateCopyAnnotationsToNewDrawingsStarted = {
    versionDrawingRequests: VersionDrawingRequest[];
  } & Action<'[Version Drawings] Orchestrate Copy Annotations To New Drawings Started'>;

  describe('listenToVersionDrawingEvents$', () => {
    it('should start hub, handle "VersionDrawingSuccess" event and dispatch orchestrateCopyAnnotationsToNewDrawingSuccess action', () => {
      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'VersionDrawingSuccess') {
            return of({});
          } else {
            return EMPTY;
          }
        }),
      };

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
        a: signalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://drawings.service' }),
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);

      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toBeObservable(
        hot('(ab|)', {
          a: orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully({ correlationId: undefined }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should not check the activity if the hubname is not for versionDrawing ', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions$ = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'NotVersionDrawingsHub', url: 'http://drawings.service' }),
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockClear();

      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toSatisfyOnFlush(() => {
        expect(ngrxSignalr.switchMapHubToAction).not.toHaveBeenCalled();
      });
    });

    it('should start hub, handle "VersionDrawingError" event and dispatch orchestrateCopyAnnotationsToNewDrawingRequestError action', () => {
      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'VersionDrawingError') {
            return of({ correlationId: 'correlationId' });
          } else {
            return EMPTY;
          }
        }),
      };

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
        a: signalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://drawings.service' }),
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);

      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toBeObservable(
        hot('(ab|)', {
          a: orchestrateCopyAnnotationsToNewDrawingRequestError({ correlationId: 'correlationId' }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub, handle "VersionDrawingCancelled" event and dispatch orchestrateCopyAnnotationsCancelSuccess action', () => {
      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'VersionDrawingCancelled') {
            return of({ correlationId: 'correlationId' });
          } else {
            return EMPTY;
          }
        }),
      };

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
        a: signalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://drawings.service' }),
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);

      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toBeObservable(
        hot('(ab|)', {
          a: orchestrateCopyAnnotationsCancelSuccess({ correlationId: 'correlationId' }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub, handle "RestoreDrawingVersionWithAnnotationsSuccess" event and dispatch RestoreDrawingVersionWithAnnotationsSuccess action', () => {
      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'RestoreDrawingVersionWithAnnotationsSuccess') {
            return of({ correlationId: 'correlationId' });
          } else {
            return EMPTY;
          }
        }),
      };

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
        a: signalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://drawings.service' }),
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);

      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toBeObservable(
        hot('(ab|)', {
          a: restoreDrawingVersionSuccess(),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub, handle "RestoreDrawingVersionError" event, show error toast, and dispatch restoreDrawingVersionErrored action', () => {
      // Arrange
      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'RestoreDrawingVersionError') {
            return of({ correlationId: 'correlationId' });
          } else {
            return EMPTY;
          }
        }),
      };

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
        a: signalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://drawings.service' }),
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');

      // Act & Assert
      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toBeObservable(
        hot('(ab|)', {
          a: restoreDrawingVersionErrored(),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );

      expect(toastService.error).toHaveBeenCalledWith(
        'drawingsDataAccess.restoreDrawingVersion.restoreDrawingVersionFailedMessage'
      );
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully$', () => {
    it('should dispatch createDrawingVersionSuccess() action when a drawing has been versioned successfully', () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      actions$ = hot('a', {
        a: orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully({ correlationId: '12345' }),
      });
      const versionDrawingsFacade: VersionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      versionDrawingsFacade.requestsInProgress$ = of(<any>[
        {
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          correlationId: '12345',
          estimateId: 'estimate-id',
        },
      ]);

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully$).toBeObservable(
        hot('a', {
          a: createDrawingVersionSuccess({
            activeVersionId: 'drawing1',
            inactiveVersionId: 'drawing2',
          }),
        })
      );
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawing$', () => {
    it('should call service with newRequests and dispatch orchestrateCopyAnnotationsToNewDrawingsStarted when service succeeds', async () => {
      actions$ = of(orchestrateCopyAnnotationsToNewDrawing({ versionDrawingRequests: [] }));
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = jest
        .spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing')
        .mockReturnValue(of('Result'));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);
      const result = await firstValueFrom(effects.orchestrateCopyAnnotationsToNewDrawing$);

      expect(result.type).toEqual('[Version Drawings] Orchestrate Copy Annotations To New Drawings Started');
      expect((result as OrchestrateCopyAnnotationsToNewDrawingsStarted).versionDrawingRequests[0]).toEqual({
        originalDrawingId: 'drawing1',
        revisedDrawingId: 'drawing2',
        transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        correlationId: correlationId,
        estimateId: 'estimate-id',
      });
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch orchestrateCopyAnnotationsToNewDrawingsError when service errors', async () => {
      actions$ = of(orchestrateCopyAnnotationsToNewDrawing({ versionDrawingRequests: [] }));
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = jest
        .spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing')
        .mockReturnValue(throwError('Error'));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);
      const result = await firstValueFrom(effects.orchestrateCopyAnnotationsToNewDrawing$);

      expect(result.type).toEqual('[Version Drawings] Orchestrate Copy Annotations To New Drawings Error');
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('restoreDrawingVersion$', () => {
    it('should call restoreDrawingVersion service and dispatch restoreDrawingVersionStarted when service succeeds', async () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      actions$ = of(
        restoreDrawingVersion({ drawingTobeRestoredId: 'drawing-to-restore', currentDrawingId: 'current-drawing' })
      );
      const serviceSpy = jest
        .spyOn(versionDrawingsService, 'restoreDrawingVersion')
        .mockReturnValue(of(undefined));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);
      const result = await firstValueFrom(effects.restoreDrawingVersion$);

      expect(result.type).toEqual('[Version Drawings] Restore Drawing Version Started');
      expect(serviceSpy).toHaveBeenCalledWith({
        correlationId: guid.toString(),
        drawingToRestoreId: 'drawing-to-restore',
        currentDrawingId: 'current-drawing',
        estimateId: 'test-estimate-id',
      });
    });
  });

  describe('cancelVersionDrawing$', () => {
    it('should call orchestrateCopyAnnotationsCancelRequested and dispatch orchestrateCopyAnnotationsCancelStarted() action when service result is valid', async () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      actions$ = of(
        orchestrateCopyAnnotationsCancelRequested({
          correlationIds: [guid.toString(), guid.toString()],
          estimateId: 'estimate-id',
        })
      );
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = jest
        .spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsCancelRequested')
        .mockReturnValue(of('Result'));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);
      const cancelVersionDrawing = await firstValueFrom(effects.cancelVersionDrawing$);

      expect(cancelVersionDrawing.type).toEqual('[Version Drawings] Orchestrate Copy Annotations Cancel Started');
      expect((cancelVersionDrawing as OrchestrateCopyAnnotationsCancelStarted).correlationIds[0]).toEqual(
        guid.toString()
      );
      expect((cancelVersionDrawing as OrchestrateCopyAnnotationsCancelStarted).correlationIds[1]).toEqual(
        guid.toString()
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call orchestrateCopyAnnotationsCancelRequested() method and dispatch orchestrateCopyAnnotationsCancelError when the service errors', async () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      actions$ = of(
        orchestrateCopyAnnotationsCancelRequested({
          correlationIds: [guid.toString(), guid.toString()],
          estimateId: 'estimate-id',
        })
      );
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = jest
        .spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsCancelRequested')
        .mockReturnValue(throwError('Error'));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);
      const cancelVersionDrawing = await firstValueFrom(effects.cancelVersionDrawing$);

      expect(cancelVersionDrawing.type).toEqual('[Version Drawings] Orchestrate Copy Annotations Cancel Error');
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });
});
