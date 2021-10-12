// import { TestBed, async } from '@angular/core/testing';

// import { Observable } from 'rxjs';

// import { provideMockActions } from '@ngrx/effects/testing';
// import { provideMockStore } from '@ngrx/store/testing';

// import { NxModule, DataPersistence } from '@nrwl/angular';
// import { hot } from '@nrwl/angular/testing';

// import { ApplicationSettingsEffects } from './application-settings.effects';
// import * as ApplicationSettingsActions from './application-settings.actions';

// describe('ApplicationSettingsEffects', () => {
//   let actions: Observable<any>;
//   let effects: ApplicationSettingsEffects;

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [NxModule.forRoot()],
//       providers: [ApplicationSettingsEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
//     });

//     effects = TestBed.get(ApplicationSettingsEffects);
//   });

//   describe('loadApplicationSettings$', () => {
//     it('should work', () => {
//       actions = hot('-a-|', { a: ApplicationSettingsActions.loadApplicationSettings() });

//       const expected = hot('-a-|', {
//         a: ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: [] }),
//       });

//       expect(effects.loadApplicationSettings$).toBeObservable(expected);
//     });
//   });
// });
