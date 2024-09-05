import { TestBed } from "@angular/core/testing";
import { MockService } from "ng-mocks";
import { EMPTY, Observable, of } from "rxjs";
import { VersionDrawingsEffects, ngrxSignalr } from "./version-drawings.effects";
import { provideMockActions } from "@ngrx/effects/testing";
import { provideMockStore } from "@ngrx/store/testing";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { ISignalRHub, signalrHubUnstarted } from "ngrx-signalr-core";
import { hot } from "jasmine-marbles";
import { orchestrateCopyAnnotationsToNewDrawingSuccess } from "../drawings.actions";

describe('VersionDrawingsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const versionDrawingsHubConfigStub = {
      hubName: 'VersionDrawingsHub',
      url: 'http://drawings.service',
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        VersionDrawingsEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE, useFactory: () => versionDrawingsHubConfigStub },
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
          a: orchestrateCopyAnnotationsToNewDrawingSuccess(),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
    });
  });
});