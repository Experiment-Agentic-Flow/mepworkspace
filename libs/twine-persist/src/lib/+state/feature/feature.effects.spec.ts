// import { TestBed, async } from '@angular/core/testing';

// import { Observable, of } from 'rxjs';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule } from '@ngrx/store';
// import { provideMockActions } from '@ngrx/effects/testing';

// import { NxModule, DataPersistence } from '@nrwl/angular';
// import { hot } from '@nrwl/angular/testing';

// import { FeatureEffects } from './feature.effects';
// import { RequestFeatureFlags, FeatureFlagSuccess, FeatureFlagError } from './feature.actions';
// import { FeatureToggleData } from '../../feature/models/TwineFeatureToggleData';

// describe('FeatureEffects', () => {
//   let actions: Observable<any>;
//   let effects: FeatureEffects;

//   beforeEach(() => {
//     const mockRestFeatureService = jasmine.createSpyObj('RestFeatureService', ['requestFeatureFlags']);
//     mockRestFeatureService.requestFeatureFlags.and.returnValue(of({
//       Twine_System_Units: false,
//       Twine_System_Wbs: false,
//       Twine_System_General: false,
//       Twine_Estimate: false
//     }));

//     TestBed.configureTestingModule({
//       imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
//       providers: [
//         FeatureEffects, DataPersistence, provideMockActions(() => actions),
//         { provide: RestFeatureService, useValue: mockRestFeatureService },
//       ]
//     });

//     effects = TestBed.get(FeatureEffects);
//   });

//   describe('requestFeaturFlags$', () => {
//     it('should work', () => {
//       actions = hot('-a-|', { a: new RequestFeatureFlags() });
//       console.log(effects.);
//       expect(effects.requestFeaturFlags$).toBeObservable(
//         hot('-a-|', {
//           a: new FeatureFlagError()
//         })
//       );
//     });
//   });
// });
