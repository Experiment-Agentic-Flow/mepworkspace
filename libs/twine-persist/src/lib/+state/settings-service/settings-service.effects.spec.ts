// import { TestBed, async } from '@angular/core/testing';

// import { Observable } from 'rxjs';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule } from '@ngrx/store';
// import { provideMockActions } from '@ngrx/effects/testing';

// import { NxModule, DataPersistence } from '@nrwl/angular';
// import { hot } from '@nrwl/angular/testing';

// import { SettingsServiceEffects } from './settings-service.effects';
// import { LoadSettingsService, SettingsServiceLoaded } from './settings-service.actions';

// describe('SettingsServiceEffects', () => {
//   let actions: Observable<any>;
//   let effects: SettingsServiceEffects;

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
//       providers: [SettingsServiceEffects, DataPersistence, provideMockActions(() => actions)]
//     });

//     effects = TestBed.get(SettingsServiceEffects);
//   });

//   describe('loadSettingsService$', () => {
//     it('should work', () => {
//       actions = hot('-a-|', { a: new LoadSettingsService() });
//       expect(effects.loadSettingsService$).toBeObservable(hot('-a-|', { a: new SettingsServiceLoaded([]) }));
//     });
//   });
// });
