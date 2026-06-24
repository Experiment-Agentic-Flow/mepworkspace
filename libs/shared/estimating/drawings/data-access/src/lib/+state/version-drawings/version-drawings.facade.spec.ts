import { TestBed } from '@angular/core/testing';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { firstValueFrom, Observable, of } from 'rxjs';
import {
  orchestrateCopyAnnotationsCancelRequested,
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsToNewDrawingsCompleted,
  restoreDrawingVersion,
  restoreDrawingVersionErrored,
  restoreDrawingVersionSuccess,
} from './version-drawings.actions';
import { VersionDrawingsFacade } from './version-drawings.facade';

describe('VersionDrawingsFacade', () => {
  const versionDrawingsSagaHub = {
    hubName: 'VersionDrawingsHub',
    url: 'http://drawings.service',
  };
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE, useFactory: () => versionDrawingsSagaHub },
      ],
    });
  });

  describe('orchestrateCopyAnnotations', () => {
    it('should dispatch a orchestrateCopyAnnotationsToNewDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      subject.orchestrateCopyAnnotations(<any>[
        {
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        },
      ]);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        orchestrateCopyAnnotationsToNewDrawing({
          versionDrawingRequests: <any>[
            {
              originalDrawingId: 'drawing1',
              revisedDrawingId: 'drawing2',
              matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            },
          ],
        })
      );
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCancelled', () => {
    it('should dispatch a orchestrateCopyAnnotationsCancelRequested action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      const correlationIds = ['correlationId1', 'correlationId2'];
      const estimateId = 'estimateId';

      subject.orchestrateCopyAnnotationsToNewDrawingsCancelled(correlationIds, estimateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        orchestrateCopyAnnotationsCancelRequested({ correlationIds, estimateId })
      );
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCompleted', () => {
    it('should dispatch a orchestrateCopyAnnotationsToNewDrawingsCompleted action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      subject.orchestrateCopyAnnotationsToNewDrawingsCompleted();

      expect(mockStore.dispatch).toHaveBeenCalledWith(orchestrateCopyAnnotationsToNewDrawingsCompleted());
    });
  });

  describe('restoreDrawingVersionSuccess$', () => {
    it('should emit when restoreDrawingVersionSuccess action is dispatched', async () => {
      actions$ = of(restoreDrawingVersionSuccess());
      const subject = TestBed.inject(VersionDrawingsFacade);

      const result = await firstValueFrom(subject.restoreDrawingVersionSuccess$);

      expect(result.type).toEqual('[Version Drawings] Restore Drawing Version Success');
    });
  });

  describe('restoreDrawingVersionErrored$', () => {
    it('should emit when restoreDrawingVersionErrored action is dispatched', async () => {
      actions$ = of(restoreDrawingVersionErrored());
      const subject = TestBed.inject(VersionDrawingsFacade);

      const result = await firstValueFrom(subject.restoreDrawingVersionErrored$);

      expect(result.type).toEqual('[Version Drawings] Restore Drawing Version Errored');
    });
  });

  describe('restoreDrawingVersion', () => {
    it('should dispatch a restoreDrawingVersion action with the provided drawing ids', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      subject.restoreDrawingVersion('drawing-to-restore', 'current-drawing');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        restoreDrawingVersion({ drawingTobeRestoredId: 'drawing-to-restore', currentDrawingId: 'current-drawing' })
      );
    });
  });

  describe('createVersionDrawingHub', () => {
    it('should dispatch createSignalRHub with estimateId appended to url when called', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      subject.createVersionDrawingHub('estimate-123');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        createSignalRHub({
          url: 'http://drawings.service?estimateId=estimate-123',
          hubName: 'VersionDrawingsHub',
          automaticReconnect: true,
        })
      );
    });
  });

  describe('disconnectVersionDrawingHub', () => {
    it('should dispatch stopSignalRHub with estimateId appended to url when called', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      subject.disconnectVersionDrawingHub('estimate-123');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        stopSignalRHub({
          url: 'http://drawings.service?estimateId=estimate-123',
          hubName: 'VersionDrawingsHub',
        })
      );
    });
  });
});
