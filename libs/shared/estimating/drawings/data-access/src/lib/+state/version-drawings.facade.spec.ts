import { TestBed } from "@angular/core/testing";
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { Store, StoreModule } from "@ngrx/store";
import { provideMockStore } from "@ngrx/store/testing";
import { VersionDrawingsFacade, ngrxSignalr } from "./version-drawings.facade";
import { ISignalRHub } from "ngrx-signalr-core";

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
    spyOn(ngrxSignalr, 'createSignalRHub');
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
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
  });

  it('disconnectTakeoffHub() should dispatch a stopSignalRHub() action and call off for events', () => {
    const takeoffOrchestratorConfig = TestBed.inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE);
    spyOn(ngrxSignalr, 'stopSignalRHub');

    const hub: ISignalRHub = <any>{
      off: jasmine.createSpy().and.returnValue('hub'),
    };
    spyOn(ngrxSignalr, 'findHub').and.returnValue(hub);

    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(VersionDrawingsFacade);

    const estimateId = '112';
    subject.disconnectVersionDrawingHub(estimateId);

    const expectedHubConnection = {
      hubName: takeoffOrchestratorConfig.hubName,
      url: `${takeoffOrchestratorConfig.url}?estimateId=${estimateId}`,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
  });
});