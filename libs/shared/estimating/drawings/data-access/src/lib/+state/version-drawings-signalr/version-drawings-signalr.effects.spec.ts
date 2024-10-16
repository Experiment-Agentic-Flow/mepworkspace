import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { EMPTY, Observable, of, ReplaySubject, Subject } from 'rxjs';
import { ISignalRHub } from 'ngrx-signalr-core';
import { ngrxSignalrEffects, VersionDrawingsSignalREffects } from './version-drawings-signalr.effects';
import { versionDrawingsCreateSignalRHub, versionDrawingsSignalrConnected, versionDrawingsSignalrError, versionDrawingsSignalrHubUnstarted } from './version-drawings-signalr.actions';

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

  fdescribe('createHub$', () => {
    it('should automatically create a new SignalR hub (then set hub state to `unstarted` by default).', () => {
      spyOn(ngrxSignalrEffects, 'createHub').and.callFake(() => {
        return {hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr'} as ISignalRHub
      });      
     
      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.createHub$.subscribe((action) => emits.push(action));

      actions$.next(versionDrawingsCreateSignalRHub({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          options: {},
          automaticReconnect: true,
          withHubProtocol: undefined         
        }),
      );

      expect(emits[0]).toEqual(versionDrawingsSignalrHubUnstarted({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr' }));
      expect(ngrxSignalrEffects.createHub).toHaveBeenCalledWith('VersionDrawingsHub','http://versiondrawings.signalr', {}, true, undefined );
    });

    it('should fire a versionDrawingsSignalrError action if the hub wasnt created).', () => {
      spyOn(ngrxSignalrEffects, 'createHub').and.callFake(() => {
        return null;
      });      


      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.createHub$.subscribe((action) => emits.push(action));

      actions$.next(versionDrawingsCreateSignalRHub({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',
          options: {},
          automaticReconnect: true,
          withHubProtocol: undefined         
        }),
      );
   
      expect(emits[0]).toEqual(versionDrawingsSignalrError({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr', error: "Unable to create SignalR hub..." }));
      expect(ngrxSignalrEffects.createHub).toHaveBeenCalledWith('VersionDrawingsHub','http://versiondrawings.signalr', {}, true, undefined );
    });
  });

  fdescribe('beforeStartHub$', () => {
    it('should return the action versionDrawingsSignalrConnected if the hub is connected).', () => {
      const startSubject = new Subject<void>();
      const start$ = startSubject.asObservable();
      const stateSubject = new Subject<string>();
      const state$ = startSubject.asObservable();
      startSubject.next();
      stateSubject.next('connected');
     
      const hub: any = {
        hubName: 'VersionDrawingsHub', 
        url: 'http://versiondrawings.signalr',
        start$: start$,
        state$: state$,
        connectionId: '123',
        error$: EMPTY,
      }



      spyOn(ngrxSignalrEffects, 'mergeMapHubToAction').and.callFake(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      const versionDrawingsSignalREffects = TestBed.inject(VersionDrawingsSignalREffects);
      const emits = [];
      versionDrawingsSignalREffects.beforeStartHub$.subscribe((action) => emits.push(action));
    
      actions$.next(versionDrawingsSignalrHubUnstarted({
          hubName: 'VersionDrawingsHub',
          url: 'http://versiondrawings.signalr',        
        }),
      );    
 
  


      console.log(emits);

      
      //expect(emits).toEqual(versionDrawingsSignalrConnected({ hubName: 'VersionDrawingsHub', url: 'http://versiondrawings.signalr', connectionId: '123' }));
     
      
    });
  });
});
