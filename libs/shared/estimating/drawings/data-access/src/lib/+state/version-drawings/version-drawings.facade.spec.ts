import { TestBed } from "@angular/core/testing";
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { Store, StoreModule } from "@ngrx/store";
import { provideMockStore } from "@ngrx/store/testing";
import { VersionDrawingsFacade, ngrxSignalrFacade } from "./version-drawings.facade";
import { ISignalRHub } from "ngrx-signalr-core";
import {
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsCancelRequested,
  orchestrateCopyAnnotationsToNewDrawingsCompleted
} from "./version-drawings.actions";

describe('VersionDrawingsFacade', () => {
  const versionDrawingsSagaHub = {
    versionDrawingsSagaHubConfig: { hubName: undefined, url: 'undefined' },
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

  it('createTakeoffHubConnection() should dispatch a createSignalRHub() action', () => {
    spyOn(ngrxSignalrFacade, 'versionDrawingsCreateSignalRHub');
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(VersionDrawingsFacade);

    const estimateId = '112';
    subject.createVersionDrawingHubConnection(estimateId);

    const expectedHubConnection = {
      hubName: versionDrawingsSagaHub.versionDrawingsSagaHubConfig.hubName,
      url: `${versionDrawingsSagaHub.versionDrawingsSagaHubConfig.url}?estimateId=${estimateId}`,
      automaticReconnect: true,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalrFacade.versionDrawingsCreateSignalRHub(expectedHubConnection));
  });

  it('disconnectTakeoffHub() should dispatch a stopSignalRHub() action and call off for events', () => {
    const takeoffOrchestratorConfig = TestBed.inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE);
    spyOn(ngrxSignalrFacade, 'versionDrawingsStopSignalRHub');

    const hub: ISignalRHub = <any>{
      off: jasmine.createSpy().and.returnValue('hub'),
    };
    spyOn(ngrxSignalrFacade, 'findHub').and.returnValue(hub);

    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(VersionDrawingsFacade);

    const estimateId = '112';
    subject.disconnectVersionDrawingHub(estimateId);

    const expectedHubConnection = {
      hubName: takeoffOrchestratorConfig.hubName,
      url: `${takeoffOrchestratorConfig.url}?estimateId=${estimateId}`,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalrFacade.versionDrawingsStopSignalRHub(expectedHubConnection));
  });

  describe('orchestrateCopyAnnotations', () => {
    it('should dispatch a orchestrateCopyAnnotationsToNewDrawing action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      subject.orchestrateCopyAnnotations(<any>[
        {
          originalDrawingId: 'drawing1', revisedDrawingId: 'drawing2', matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 }
        }
      ]);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        orchestrateCopyAnnotationsToNewDrawing({versionDrawingRequests: <any>[{
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }]})
      );
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCancelled', () => {
    it('should dispatch a orchestrateCopyAnnotationsCancelRequested action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      const correlationIds = ['correlationId1', 'correlationId2'];
      const estimateId = 'estimateId';

      subject.orchestrateCopyAnnotationsToNewDrawingsCancelled(correlationIds, estimateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        orchestrateCopyAnnotationsCancelRequested({correlationIds, estimateId})
      );
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCompleted', () => {
    it('should dispatch a orchestrateCopyAnnotationsToNewDrawingsCompleted action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(VersionDrawingsFacade);

      subject.orchestrateCopyAnnotationsToNewDrawingsCompleted();

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        orchestrateCopyAnnotationsToNewDrawingsCompleted()
      );
    });
  });
});
