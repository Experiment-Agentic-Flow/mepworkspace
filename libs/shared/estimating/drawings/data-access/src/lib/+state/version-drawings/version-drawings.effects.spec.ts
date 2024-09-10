import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingsSelectionOptions,
  FILE_TYPE,
  FOLDER_TYPE,
  Legend,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, NEVER, Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DrawingsService } from '../../services/drawings.service';
import { IsometricScalesService } from '../../services/isometric-scales.service';
import { TrimbleConversionService } from '../../services/trimble-conversion.service';
import { TrimbleNotificationsService } from '../../services/trimble-notifications.service';
import { ngrxSignalr, VersionDrawingsEffects } from './version-drawings.effects';
import { DrawingsFacade } from '../drawings.facade';
import { orchestrateCopyAnnotationsToNewDrawing, orchestrateCopyAnnotationsToNewDrawingError, orchestrateCopyAnnotationsToNewDrawingStarted, orchestrateCopyAnnotationsToNewDrawingSuccess } from './version-drawings.actions';
import { VersionDrawingsService } from '../../services/version-drawings.service';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Guid } from 'guid-typescript';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { ISignalRHub, signalrHubUnstarted } from 'ngrx-signalr-core';

describe('VersionDrawingsEffects', () => {
  let actions$: Observable<any>;

  let versionDrawingsService: VersionDrawingsService;
  let trimbleConversionService: TrimbleConversionService;
  let trimbleNotificationsService: TrimbleNotificationsService;
  let stateService: StateService;
  let isometricScaleServiceStub: IsometricScalesService;
  let spyResult: any;
  let drawingsFacadeStub: DrawingsFacade;
  let estimatesApiStub: EstimatesApi;

  beforeEach(() => {
    const versionDrawingsHubConfigStub = {
      hubName: 'VersionDrawingsHub',
      url: 'http://drawings.service',
    };
    
    estimatesApiStub = <any>{
      selectedEstimateId$: of('estimate-id')
    }

    stateService = MockService(StateService);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.isNoDrawingRequired$ = of(true);

    versionDrawingsService = MockService(VersionDrawingsService);
    const toastServiceStub = MockService(ToastService);

    trimbleConversionService = MockService(TrimbleConversionService);

    trimbleNotificationsService = MockService(TrimbleNotificationsService, {
      drawingCreated$: NEVER,
      conversionError$: NEVER,
      drawingDetectedScaleSet$: NEVER,
    });
    spyOnAllFunctions(trimbleNotificationsService);

    isometricScaleServiceStub = <any>{
      getIsoScale() {},
      getIsoMetricScale() {},
    };

    spyResult = {
      IsometricScaleService: {
        getIsoScale: <Scale>{ name: 'isoScaleName', drawingLength: 0, screenLength: 0, scaleType: ScaleType.NoScale },
        getIsoMetricScale: <Scale>{
          name: 'isometricScaleName',
          drawingLength: 0,
          screenLength: 0,
          scaleType: ScaleType.NoScale,
        },
      },
    };

    spyOn(isometricScaleServiceStub, 'getIsoScale').and.callFake(() => spyResult.IsometricScaleService.getIsoScale);
    spyOn(isometricScaleServiceStub, 'getIsoMetricScale').and.callFake(
      () => spyResult.IsometricScaleService.getIsoMetricScale
    );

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
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TrimbleConversionService, useFactory: () => trimbleConversionService },
        { provide: TrimbleNotificationsService, useFactory: () => trimbleNotificationsService },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE, useFactory: () => versionDrawingsHubConfigStub },
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: IsometricScalesService, useFactory: () => isometricScaleServiceStub },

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
