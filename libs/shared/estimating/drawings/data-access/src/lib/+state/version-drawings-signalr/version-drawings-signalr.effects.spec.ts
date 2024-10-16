import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule, createAction } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { EMPTY, EmptyError, Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { ISignalRHub } from 'ngrx-signalr-core';
import { ngrxSignalrEffects, VersionDrawingsSignalREffects } from './version-drawings-signalr.effects';
import * as signalRActions from './version-drawings-signalr.actions';
import { create } from 'domain';
import { start } from 'repl';


describe('VersionDrawingsSignalREffects ', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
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
      ],
    });
  });

  describe('createHub$', () => {
    it('should automatically create a new SignalR hub (then set hub state to `unstarted` by default.', () => {
      spyOn(ngrxSignalrEffects, 'createHub').and.callFake(() => {
        return {hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr'} as ISignalRHub
      });      
     
      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.createHub$.subscribe((action) => emits.push(action));

      actions$.next(signalRActions.versionDrawingsCreateSignalRHub({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          options: {},
          automaticReconnect: true,
          withHubProtocol: undefined         
        }),
      );

      expect(emits[0]).toEqual(signalRActions.versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' }));
      expect(ngrxSignalrEffects.createHub).toHaveBeenCalledWith('VersionDrawingsHub','http://versiondrawings.signalr', {}, true, undefined );
    });

    it('should fire a versionDrawingsSignalrError action if the hub wasnt created.', () => {
      spyOn(ngrxSignalrEffects, 'createHub').and.callFake(() => {
        return null;
      });      


      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.createHub$.subscribe((action) => emits.push(action));

      actions$.next(signalRActions.versionDrawingsCreateSignalRHub({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          options: {},
          automaticReconnect: true,
          withHubProtocol: undefined         
        }),
      );
   
      expect(emits[0]).toEqual(signalRActions.versionDrawingsSignalrError({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr', error: "Unable to create SignalR hub..." }));
      expect(ngrxSignalrEffects.createHub).toHaveBeenCalledWith('VersionDrawingsHub','http://versiondrawings.signalr', {}, true, undefined );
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
      }

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((action) => {
        expect(action).toEqual(
          signalRActions.versionDrawingsSignalrConnected({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr', connectionId: '123' })
        );
      });
    
      actions$.next(signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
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
      }

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((action) => {
        expect(action).toEqual(
          signalRActions.versionDrawingsSignalrDisconnected({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' })
        );
      });
    
      actions$.next(signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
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
      }

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((action) => {
        expect(action).toEqual(
          signalRActions.versionDrawingsSignalrReconnecting({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' })
        );
      });
    
      actions$.next(signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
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
      }

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((action) => {
        expect(action).toEqual(
          signalRActions.versionDrawingsSignalrReconnected({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' })
        );
      });
    
      actions$.next(signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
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
      }

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((action) => {
        expect(action).toEqual(null);
      });
    
      actions$.next(signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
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
      }

      const action = signalRActions.versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((action) => {
        expect(action).toEqual(signalRActions.versionDrawingsSignalrError({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr', error: 'error' }));
      });
    
      actions$.next(signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
      );    
    });
  });

  describe('startHub$', () => {
    it('should start the hub.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub', 
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        connectionId: '123',
        error$: of('error'),
        start: () => {EMPTY},
      }

      spyOn(hub, 'start');

      const action = signalRActions.versionDrawingsStartSignalRHub({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.startHub$.subscribe((action) => {
        expect(hub.start).toHaveBeenCalled();
      });
    
      actions$.next(signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
      );    
    });

    it('should return versionDrawingsSignalrError if an error.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub', 
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        connectionId: '123',
        error$: EMPTY,
        start: () => {EMPTY},
        stop: () => { throwError('error') },
      }

      const action = signalRActions.versionDrawingsStartSignalRHub({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);

      versionDrawingsSignalREffects.startHub$.subscribe((action) => {
        expect(action).toEqual(<any>{ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr', type:"@ngrx/signalr/hubNotFound" });
      });
    
      actions$.next(signalRActions.versionDrawingsStopSignalRHub({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
      );    
    });
  });

  describe('stopHub$', () => {
    it('should stop the hub.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub', 
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        connectionId: '123',
        error$: of('error'),
        start: () => {EMPTY},
        stop: () => {EMPTY},
      }

      spyOn(hub, 'stop');

      const action = signalRActions.versionDrawingsStopSignalRHub({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.stopHub$.subscribe((action) => {
        expect(hub.stop).toHaveBeenCalled();
      });
    
      actions$.next(signalRActions.versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
      );    
    });

    it('should return versionDrawingsSignalrError if an error.', () => {
      const hub: any = {
        hubName: 'VersionDrawingsHub', 
        url: 'http://versiondrawings.signalr',
        start$: EMPTY,
        state$: EMPTY,
        connectionId: '123',
        error$: EMPTY,
        start: () => {EMPTY},
        stop: () => { throwError('error') },
      }

      spyOn(hub, 'stop');

      const action = signalRActions.versionDrawingsStopSignalRHub({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' });

      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ action, hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);

      versionDrawingsSignalREffects.stopHub$.subscribe((action) => {
        expect(action).toEqual(<any>{ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr', type:"@ngrx/signalr/hubNotFound" });
      });
    
      actions$.next(signalRActions.versionDrawingsStopSignalRHub({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
      );    
    });
  });

});
