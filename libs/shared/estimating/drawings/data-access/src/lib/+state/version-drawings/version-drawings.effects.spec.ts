import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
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
import { ISignalRHub } from 'ngrx-signalr-core';
import { EMPTY, firstValueFrom, Observable, of, throwError } from 'rxjs';
import { VersionDrawingsService } from '../../services/version-drawings.service';
import { createDrawingVersionSuccess } from '../drawings.actions';
import {
  versionDrawingsSignalrConnected,
  versionDrawingsSignalrHubUnstarted,
  versionDrawingsStopSignalRHub,
} from '../version-drawings-signalr/version-drawings-signalr.actions';
import {
  orchestrateCopyAnnotationsCancelRequested,
  orchestrateCopyAnnotationsCancelSuccess,
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully,
  orchestrateCopyAnnotationsToNewDrawingRequestError,
  orchestrateCopyAnnotationsToNewDrawingsCompleted,
  orchestrateCopyAnnotationsToNewDrawingsStarted,
} from './version-drawings.actions';
import { ngrxSignalr, VersionDrawingsEffects } from './version-drawings.effects';
import { VersionDrawingsFacade } from './version-drawings.facade';

describe('VersionDrawingsEffects', () => {
  let actions$: Observable<any>;
  let versionDrawingsService: VersionDrawingsService;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let estimatesFacade: EstimatesFacade;
  let correlationId: string = Guid.create().toString();

  beforeEach(() => {
    const versionDrawingsHubConfigStub = {
      hubName: 'VersionDrawingsHub',
      url: 'http://drawings.service',
    };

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
      versionDrawingHubStatuses$: of(),
    });

    versionDrawingsService = MockService(VersionDrawingsService);
    const toastServiceStub = MockService(ToastService);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: of('estimate-id'),
    });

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
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: VersionDrawingsService, useFactory: () => versionDrawingsService },
        { provide: VersionDrawingsFacade, useValue: versionDrawingsFacade },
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

      jest.spyOn(ngrxSignalr, 'versionDrawingsStartSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://drawings.service' }),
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
      jest.spyOn(ngrxSignalr, 'versionDrawingsStartSignalRHub');

      actions$ = hot('a|', {
        a: versionDrawingsSignalrHubUnstarted({ hubName: 'NotVersionDrawingsHub', url: 'http://drawings.service' }),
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

      jest.spyOn(ngrxSignalr, 'versionDrawingsStartSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://drawings.service' }),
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

      jest.spyOn(ngrxSignalr, 'versionDrawingsStartSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://drawings.service' }),
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);

      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toBeObservable(
        hot('(ab|)', {
          a: orchestrateCopyAnnotationsCancelSuccess({ correlationId: 'correlationId' }),
          b: { type: 'fake-startSignalRHub', hub },
        })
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
    it('should return return versionDrawingsCreateSignalRHub if no hub exists', async () => {
      jest.spyOn(ngrxSignalr, 'findHub').mockImplementation((callback) => undefined);

      actions$ = of(orchestrateCopyAnnotationsToNewDrawing({ versionDrawingRequests: [] }));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);
      const result = await firstValueFrom(effects.orchestrateCopyAnnotationsToNewDrawing$);

      expect(result.type).toEqual('[Version Drawings signalR] createHub');
      expect(result.hubName).toEqual('VersionDrawingsHub');
      expect(result.url).toEqual('http://drawings.service?estimateId=estimate-id');
      expect(ngrxSignalr.findHub).toHaveBeenCalledTimes(1);
    });

    it('should return return versionDrawingsSignalrHubUnstarted if disconnected hub exists', () => {
      jest.spyOn(ngrxSignalr, 'findHub').mockImplementation(((callback) => {
        return {
          hubName: 'VersionDrawingsHub',
          url: 'http://drawings.service?estimateId=estimate-id',
        };
      }) as any);

      const versionDrawingsFacade: VersionDrawingsFacade = TestBed.inject(VersionDrawingsFacade);
      versionDrawingsFacade.versionDrawingHubStatuses$ = of([
        {
          state: 'disconnected',
          hubName: 'VersionDrawingsHub',
          url: 'http://drawings.service?estimateId=estimate-id',
        },
      ]);

      actions$ = hot('a', {
        a: orchestrateCopyAnnotationsToNewDrawing({ versionDrawingRequests: [] }),
      });

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.orchestrateCopyAnnotationsToNewDrawing$).toBeObservable(
        hot('a', {
          a: versionDrawingsSignalrHubUnstarted({
            hubName: 'VersionDrawingsHub',
            url: 'http://drawings.service?estimateId=estimate-id',
          }),
        })
      );
      expect(ngrxSignalr.findHub).toHaveBeenCalledTimes(1);
    });
  });

  describe('onVersionDrawingSuccess$', () => {
    it('should dispatch versionDrawingsStopSignalRHub', () => {
      actions$ = hot('a', {
        a: orchestrateCopyAnnotationsToNewDrawingsCompleted(),
      });
      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.versionDrawingsCompleted$).toBeObservable(
        hot('a', {
          a: versionDrawingsStopSignalRHub({
            hubName: 'VersionDrawingsHub',
            url: 'http://drawings.service?estimateId=estimate-id',
          }),
        })
      );
    });
  });

  describe('versionDrawingsSignalrConnected$', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawing and dispatch orchestrateCopyAnnotationsToNewDrawingsStarted() action when service result is valid', async () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      actions$ = of(
        versionDrawingsSignalrConnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://drawings.service',
          connectionId: 'connectionId',
        })
      );
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = jest
        .spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing')
        .mockReturnValue(of('Result'));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);
      const result = await firstValueFrom(effects.versionDrawingsSignalrConnected$);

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

    it('should call orchestrateCopyAnnotationsToNewDrawing() method and dispatch orchestrateCopyAnnotationsToNewDrawingError when the service errors', async () => {
      actions$ = of(
        versionDrawingsSignalrConnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://drawings.service',
          connectionId: 'connectionId',
        })
      );
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = jest
        .spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing')
        .mockReturnValue(throwError('Error'));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);
      const result = await firstValueFrom(effects.versionDrawingsSignalrConnected$);

      expect(result.type).toEqual('[Version Drawings] Orchestrate Copy Annotations To New Drawings Error');
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should only dispatch one orchestrateCopyAnnotationsToNewDrawingsStarted() action when service result is valid and two identical actions arrive', () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      actions$ = hot('ab', {
        a: versionDrawingsSignalrConnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://drawings.service',
          connectionId: 'connectionId',
        }),
        b: versionDrawingsSignalrConnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://drawings.service',
          connectionId: 'connectionId',
        }),
      });
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      jest
        .spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing')
        .mockImplementation(() => of({ id: 'Result' }));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.versionDrawingsSignalrConnected$).toBeObservable(
        hot('a', {
          a: orchestrateCopyAnnotationsToNewDrawingsStarted({
            versionDrawingRequests: <any>[
              {
                originalDrawingId: 'drawing1',
                revisedDrawingId: 'drawing2',
                transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
                correlationId: correlationId,
                estimateId: 'estimate-id',
              },
            ],
          }),
        })
      );
    });

    it('should call orchestrateCopyAnnotationsCancelRequested only once when two identical actions arrive', () => {
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      actions$ = hot('ab', {
        a: versionDrawingsSignalrConnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://drawings.service',
          connectionId: 'connectionId',
        }),
        b: versionDrawingsSignalrConnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://drawings.service',
          connectionId: 'connectionId',
        }),
      });
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = jest
        .spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing')
        .mockImplementation(() => of({ id: 'Result' }));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.versionDrawingsSignalrConnected$).toSatisfyOnFlush(() => {
        expect(serviceSpy).toHaveBeenCalledTimes(1);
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
