import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { ngrxSignalr, VersionDrawingsEffects } from './version-drawings.effects';
import { 
  orchestrateCopyAnnotationsToNewDrawing, 
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully, 
  orchestrateCopyAnnotationsToNewDrawingRequestError, 
  orchestrateCopyAnnotationsToNewDrawingsError, 
  orchestrateCopyAnnotationsToNewDrawingsStarted,    
} from './version-drawings.actions';
import { VersionDrawingsService } from '../../services/version-drawings.service';
import { Guid } from 'guid-typescript';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { ISignalRHub } from 'ngrx-signalr-core';
import { versionDrawingsSignalrConnected, versionDrawingsSignalrHubUnstarted } from '../version-drawings-signalr/version-drawings-signalr.actions';
import { VersionDrawingsFacade } from './version-drawings.facade';

describe('VersionDrawingsEffects', () => {
  let actions$: Observable<any>;
  let versionDrawingsService: VersionDrawingsService;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let correlationId: string = Guid.create().toString();

  beforeEach(() => {
    const versionDrawingsHubConfigStub = {
      hubName: 'VersionDrawingsHub',
      url: 'http://drawings.service',
    };

    versionDrawingsFacade = MockService(VersionDrawingsFacade, {
      newRequests$: of(<any>[{
        originalDrawingId: 'drawing1',
        revisedDrawingId: 'drawing2',
        transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        correlationId: correlationId,
        estimateId: 'estimate-id',
      }]),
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
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE, useFactory: () => versionDrawingsHubConfigStub },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('listenToVersionDrawingEvents$', () => {
    it('should start hub, handle "VersionDrawingCompleted" event and dispatch orchestrateCopyAnnotationsToNewDrawingSuccess action', () => {
      const hub: any = {
        on: jasmine.createSpy().and.callFake((eventName) => {
          if (eventName === 'VersionDrawingCompleted') {
            return of({});
          } else {
            return EMPTY;
          }
        }),
      };

      spyOn(ngrxSignalr, 'switchMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      spyOn(ngrxSignalr, 'versionDrawingsStartSignalRHub').and.callFake(((_hub: ISignalRHub) => {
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
      spyOn(ngrxSignalr, 'switchMapHubToAction').and.callThrough();
      spyOn(ngrxSignalr, 'versionDrawingsStartSignalRHub').and.callThrough();

      actions$ = hot('a|', {
        a: versionDrawingsSignalrHubUnstarted({ hubName: 'NotVersionDrawingsHub', url: 'http://drawings.service' }),
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);
      const emits = [];
      versionDrawingsEffect.listenToVersionDrawingEvents$.subscribe((emitted) => emits.push(emitted));
      expect(emits[0]).toBeUndefined();
    });

    it('should start hub, handle "SaveOverlayError" event and dispatch orchestrateCopyAnnotationsToNewDrawingRequestError action', () => {
      const hub: any = {
        on: jasmine.createSpy().and.callFake((eventName) => {
          if (eventName === 'SaveOverlayError') {
            return of({correlationId: 'correlationId'});
          } else {
            return EMPTY;
          }
        }),
      };

      spyOn(ngrxSignalr, 'switchMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      spyOn(ngrxSignalr, 'versionDrawingsStartSignalRHub').and.callFake(((_hub: ISignalRHub) => {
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

    it('should start hub, handle "SwapDrawingsError" event and dispatch orchestrateCopyAnnotationsToNewDrawingRequestError action', () => {
      const hub: any = {
        on: jasmine.createSpy().and.callFake((eventName) => {
          if (eventName === 'SwapDrawingsError') {
            return of({correlationId: 'correlationId'});
          } else {
            return EMPTY;
          }
        }),
      };

      spyOn(ngrxSignalr, 'switchMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      spyOn(ngrxSignalr, 'versionDrawingsStartSignalRHub').and.callFake(((_hub: ISignalRHub) => {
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
  });

  describe('versionDrawingsSignalrConnected$', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawing and dispatch orchestrateCopyAnnotationsToNewDrawingsStarted() action when service result is valid', () => {
      
      actions$ = hot('a', {
        a: versionDrawingsSignalrConnected({hubName: 'VersionDrawingsHub', url: 'http://drawings.service', connectionId: 'connectionId'}),
      });
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing').and.returnValue(of('Result'));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.orchestrateCopyAnnotationsToNewDrawing$).toBeObservable(
        hot('a', { a: orchestrateCopyAnnotationsToNewDrawingsStarted({versionDrawingRequests: <any>[{
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          correlationId: correlationId,
          estimateId: 'estimate-id',
        }]}) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call orchestrateCopyAnnotationsToNewDrawing() method and dispatch orchestrateCopyAnnotationsToNewDrawingError when the service errors', () => {
      actions$ = hot('a', {
        a: versionDrawingsSignalrConnected({hubName: 'VersionDrawingsHub', url: 'http://drawings.service', connectionId: 'connectionId'}),
      });
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing').and.returnValue(
        throwError('Error')
      );
      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.orchestrateCopyAnnotationsToNewDrawing$).toBeObservable(
        hot('a', { a: orchestrateCopyAnnotationsToNewDrawingsError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });
 
});
