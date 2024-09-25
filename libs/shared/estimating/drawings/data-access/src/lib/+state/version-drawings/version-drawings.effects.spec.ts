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
  orchestrateCopyAnnotationsToNewDrawingError, 
  orchestrateCopyAnnotationsToNewDrawingStarted, 
  orchestrateCopyAnnotationsToNewDrawingSuccess 
} from './version-drawings.actions';
import { VersionDrawingsService } from '../../services/version-drawings.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Guid } from 'guid-typescript';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { ISignalRHub, signalrHubUnstarted } from 'ngrx-signalr-core';

describe('VersionDrawingsEffects', () => {
  let actions$: Observable<any>;
  let versionDrawingsService: VersionDrawingsService;
  let estimatesApiStub: EstimatesApi;

  beforeEach(() => {
    const versionDrawingsHubConfigStub = {
      hubName: 'VersionDrawingsHub',
      url: 'http://drawings.service',
    };
    
    estimatesApiStub = <any>{
      selectedEstimateId$: of('estimate-id')
    }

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
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE, useFactory: () => versionDrawingsHubConfigStub },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('hubUnstarted$', () => {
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

      spyOn(ngrxSignalr, 'startSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);

      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toBeObservable(
        hot('(ab|)', {
          a: orchestrateCopyAnnotationsToNewDrawingSuccess({ correlationId: undefined }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });

    it('should start hub, handle "SaveOverlayError" event and dispatch orchestrateCopyAnnotationsToNewDrawingError action', () => {
      const hub: any = {
        on: jasmine.createSpy().and.callFake((eventName) => {
          if (eventName === 'SaveOverlayError') {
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

      spyOn(ngrxSignalr, 'startSignalRHub').and.callFake(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      actions$ = hot('a|', {
        a: signalrHubUnstarted,
      });

      const versionDrawingsEffect = TestBed.inject(VersionDrawingsEffects);

      expect(versionDrawingsEffect.listenToVersionDrawingEvents$).toBeObservable(
        hot('(ab|)', {
          a: orchestrateCopyAnnotationsToNewDrawingError(),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawing$', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawing and dispatch orchestrateCopyAnnotationsToNewDrawingSuccess() action when service result is valid', () => {
      const guid = Guid.create();
      spyOn(Guid, 'create').and.returnValue(guid);
      
      actions$ = hot('a', {
        a: orchestrateCopyAnnotationsToNewDrawing({
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing').and.returnValue(of('Result'));

      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.orchestrateCopyAnnotationsToNewDrawing$).toBeObservable(
        hot('a', { a: orchestrateCopyAnnotationsToNewDrawingStarted({versionDrawingRequest: <any>{
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          correlationId: guid.toString(),
          estimateId: 'estimate-id',
        }}) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call orchestrateCopyAnnotationsToNewDrawing() method and dispatch orchestrateCopyAnnotationsToNewDrawingError when the service errors', () => {
      actions$ = hot('a', {
        a: orchestrateCopyAnnotationsToNewDrawing({
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });
      const versionDrawingsService: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const serviceSpy = spyOn(versionDrawingsService, 'orchestrateCopyAnnotationsToNewDrawing').and.returnValue(
        throwError('Error')
      );
      const effects: VersionDrawingsEffects = TestBed.inject(VersionDrawingsEffects);

      expect(effects.orchestrateCopyAnnotationsToNewDrawing$).toBeObservable(
        hot('a', { a: orchestrateCopyAnnotationsToNewDrawingError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });
 
});
