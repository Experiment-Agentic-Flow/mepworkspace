import { TestBed } from '@angular/core/testing';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import {
  orchestrateCopyAnnotationsCancelRequested,
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsToNewDrawingsCompleted,
} from './version-drawings.actions';
import { VersionDrawingsFacade } from './version-drawings.facade';

describe('VersionDrawingsFacade', () => {
  const versionDrawingsSagaHub = {
    hubName: 'VersionDrawingsHub',
    url: 'http://drawings.service',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        provideMockStore(),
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
