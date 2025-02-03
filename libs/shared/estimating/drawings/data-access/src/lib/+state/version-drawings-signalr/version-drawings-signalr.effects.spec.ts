import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ISignalRHub } from 'ngrx-signalr-core';
import { EMPTY, of, ReplaySubject, Subject, throwError } from 'rxjs';
import * as signalRActions from './version-drawings-signalr.actions';
import { ngrxSignalrEffects, VersionDrawingsSignalREffects } from './version-drawings-signalr.effects';

describe('VersionDrawingsSignalREffects ', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    const versionDrawingsHubConfigStub = {
      hubName: 'VersionDrawingsHub',
      url: 'http://versiondrawings.signalr',
    };

    const estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: of('selectedEstimate'),
    });

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [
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
        VersionDrawingsSignalREffects,
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE, useFactory: () => versionDrawingsHubConfigStub },
      ],
    });
  });

  describe('createHub$', () => {
    it('should automatically create a new SignalR hub (then set hub state to `unstarted` by default.', () => {
      jest.spyOn(ngrxSignalrEffects, 'createHub').mockImplementation(() => {
        return { hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' } as ISignalRHub;
      });

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.createHub$.subscribe((action) => emits.push(action));

      actions$.next(
        signalRActions.versionDrawingsCreateSignalRHub({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          options: null,
          automaticReconnect: true,
          withHubProtocol: null,
        })
      );

      expect(emits[0]).toEqual(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
      expect(ngrxSignalrEffects.createHub).toHaveBeenCalledWith(
        'VersionDrawingsHub',
        'http://versiondrawings.signalr',
        null,
        true,
        null
      );
    });

    it('should fire a versionDrawingsSignalrError action if the hub wasnt created.', () => {
      jest.spyOn(ngrxSignalrEffects, 'createHub').mockImplementation(() => {
        return null;
      });

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.createHub$.subscribe((action) => emits.push(action));

      actions$.next(
        signalRActions.versionDrawingsCreateSignalRHub({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          options: null,
          automaticReconnect: true,
          withHubProtocol: null,
        })
      );

      expect(emits[0]).toEqual(
        signalRActions.versionDrawingsSignalrError({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          error: 'Unable to create SignalR hub...',
        })
      );
      expect(ngrxSignalrEffects.createHub).toHaveBeenCalledWith(
        'VersionDrawingsHub',
        'http://versiondrawings.signalr',
        null,
        true,
        null
      );
    });
  });

  describe('beforeStartHub$', () => {
    it('should return the action versionDrawingsSignalrConnected if the hub is connected.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: of('connected'),
        connectionId: '123',
        error$: EMPTY,
        start: () => {
          return of();
        },
        stop: () => {
          return of();
        },
      };

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((a) => emits.push(a));
      expect(emits[0]).toEqual(
        signalRActions.versionDrawingsSignalrConnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          connectionId: '123',
        })
      );

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
    });

    it('should return the action versionDrawingsSignalrHubFailedToStart if the hub is an error.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: throwError('error'),
        state$: of('connected'),
        connectionId: '123',
        error$: of('error'),
        start: () => {
          return of();
        },
        stop: () => {
          return of();
        },
      };

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((a) => emits.push(a));

      expect(emits[0]).toEqual({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        error: 'error',
        type: '[Version Drawings signalR] hubFailedToStart',
      });

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
    });

    it('should return the action versionDrawingsSignalrDisconnected if the hub is disconnected.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: of('disconnected'),
        connectionId: '123',
        error$: EMPTY,
        start: () => {
          return of();
        },
        stop: () => {
          return of();
        },
      };

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((a) => emits.push(a));

      expect(emits[0]).toEqual(
        signalRActions.versionDrawingsSignalrDisconnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
    });

    it('should return the action versionDrawingsSignalrReconnecting if the hub is reconnecting.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: of('reconnecting'),
        connectionId: '123',
        error$: EMPTY,
        start: () => {
          return of();
        },
        stop: () => {
          return of();
        },
      };

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((a) => emits.push(a));
      expect(emits[0]).toEqual(
        signalRActions.versionDrawingsSignalrReconnecting({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
    });

    it('should return the action versionDrawingsSignalrReconnecting if the hub is reconnected.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: of('reconnected'),
        connectionId: '123',
        error$: EMPTY,
        start: () => {
          return of();
        },
        stop: () => {
          return of();
        },
      };

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((a) => emits.push(a));
      expect(emits[0]).toEqual(
        signalRActions.versionDrawingsSignalrReconnected({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
    });

    it('should return empty if the hub has no status.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: of(),
        connectionId: '123',
        error$: EMPTY,
        start: () => {
          return of();
        },
        stop: () => {
          return of();
        },
      };

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((a) => emits.push(a));
      expect(emits[0]).toEqual(undefined);

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
    });

    it('should return versionDrawingsSignalrError if the hub has an error.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        connectionId: '123',
        error$: of('error'),
        start: () => {
          return of();
        },
        stop: () => {
          return of();
        },
      };

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((a) => emits.push(a));
      expect(emits[0]).toEqual(
        signalRActions.versionDrawingsSignalrError({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          error: 'error',
        })
      );

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
    });
  });

  describe('startHub$', () => {
    it('should start the hub.', fakeAsync(() => {
      const startSubject = new Subject<void>();
      const hub: ISignalRHub = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        stop$: EMPTY,
        connectionId: '123',
        error$: EMPTY,
        start: () => {
          return startSubject.asObservable();
        },
        stop: () => {
          return of();
        },
        on: jest.fn((eventName) => {
          return EMPTY;
        }),
        stream: jest.fn((eventName) => {
          return EMPTY;
        }),
        options: {},
        send: jest.fn((eventName, data) => {
          return EMPTY;
        }),
        sendStream: jest.fn((eventName, data) => {
          return EMPTY;
        }),
        hasSubscriptions() {
          return false;
        },
      };

      const action = signalRActions.versionDrawingsStartSignalRHub({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
      tick(500);
      versionDrawingsSignalREffects.startHub$.subscribe((action) => {
        expect(hub.start).toHaveBeenCalled();
      });
      startSubject.next();
    }));

    it('should return versionDrawingsSignalrError if an error.', fakeAsync(() => {
      const startSubject = new Subject<void>();
      const errorSubject = new Subject<Error | undefined>();
      const hub: ISignalRHub = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        stop$: EMPTY,
        connectionId: '123',
        error$: errorSubject.asObservable(),
        start: () => {
          return startSubject.asObservable();
        },
        stop: () => {
          return of();
        },
        on: jest.fn((eventName) => {
          return EMPTY;
        }),
        stream: jest.fn((eventName) => {
          return EMPTY;
        }),
        options: {},
        send: jest.fn((eventName, data) => {
          return EMPTY;
        }),
        sendStream: jest.fn((eventName, data) => {
          return EMPTY;
        }),
        hasSubscriptions() {
          return false;
        },
      };

      const action = signalRActions.versionDrawingsStartSignalRHub({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
      tick(500);
      versionDrawingsSignalREffects.startHub$.subscribe((action) => {
        expect(hub.start).toHaveBeenCalled();
      });
      errorSubject.next(new Error('error'));
    }));
  });

  describe('stopHub$', () => {
    it('should stop the hub.', fakeAsync(() => {
      const stopSubject = new Subject<void>();
      const hub: ISignalRHub = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        stop$: EMPTY,
        connectionId: '123',
        error$: EMPTY,
        start: () => {
          return of();
        },
        stop: () => {
          return stopSubject.asObservable();
        },
        on: jest.fn((eventName) => {
          return EMPTY;
        }),
        stream: jest.fn((eventName) => {
          return EMPTY;
        }),
        options: {},
        send: jest.fn((eventName, data) => {
          return EMPTY;
        }),
        sendStream: jest.fn((eventName, data) => {
          return EMPTY;
        }),
        hasSubscriptions() {
          return false;
        },
      };

      const action = signalRActions.versionDrawingsStopSignalRHub({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
      tick(500);
      versionDrawingsSignalREffects.stopHub$.subscribe((action) => {
        expect(hub.stop).toHaveBeenCalled();
      });
      stopSubject.next();
    }));

    it('should return versionDrawingsSignalrError if an error.', fakeAsync(() => {
      const stopSubject = new Subject<void>();
      const errorSubject = new Subject<Error | undefined>();
      const hub: ISignalRHub = {
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        stop$: EMPTY,
        connectionId: '123',
        error$: errorSubject.asObservable(),
        stop: () => {
          return stopSubject.asObservable();
        },
        start: () => {
          return of();
        },
        on: jest.fn((eventName) => {
          return EMPTY;
        }),
        stream: jest.fn((eventName) => {
          return EMPTY;
        }),
        options: {},
        send: jest.fn((eventName, data) => {
          return EMPTY;
        }),
        sendStream: jest.fn((eventName, data) => {
          return EMPTY;
        }),
        hasSubscriptions() {
          return false;
        },
      };

      const action = signalRActions.versionDrawingsStopSignalRHub({
        hubName: 'VersionDrawingsHub',
        url: 'http://versiondrawings.signalr',
      });

      jest.spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];

      actions$.next(
        signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
        })
      );
      tick(1000);

      versionDrawingsSignalREffects.stopHub$.subscribe((action) => {
        expect(hub.stop).toHaveBeenCalled();
      });
      stopSubject.next();
      errorSubject.next(new Error('error'));
    }));
  });
});
