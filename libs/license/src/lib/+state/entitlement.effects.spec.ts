// import { TestBed, async } from '@angular/core/testing';

// import { Observable ,  of } from 'rxjs';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule } from '@ngrx/store';
// import { provideMockActions } from '@ngrx/effects/testing';

// import { NxModule } from '@nrwl/nx';
// import { DataPersistence } from '@nrwl/nx';
// import { hot } from '@nrwl/nx/testing';

// import { EntitlementEffects } from './entitlement.effects';
// import { LoadEntitlement, EntitlementLoaded } from './entitlement.actions';
// import { RestLicenseService } from '@hcworkspace/persist';

// describe('EntitlementEffects', () => {
//   let actions: Observable<any>;
//   let effects: EntitlementEffects;

//   beforeEach(() => {
//     const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['getEntitlements']);
//     mockRestLicenseService.getEntitlements.and.returnValue( of( [] ) );

//     TestBed.configureTestingModule({
//       imports: [
//         NxModule.forRoot(),
//         StoreModule.forRoot({}),
//         EffectsModule.forRoot([])
//       ],
//       providers: [
//         EntitlementEffects,
//         DataPersistence,
//         {provide: RestLicenseService, useValue: mockRestLicenseService},
//         provideMockActions(() => actions)
//       ]
//     });

//     effects = TestBed.get(EntitlementEffects);
//   });

//   describe('loadEntitlement$', () => {
//     it('should work', () => {
//       actions = hot('-a-|', { a: new LoadEntitlement('a') });
//       expect(effects.loadEntitlement$).toBeObservable(
//         hot('-a-|', { a: new EntitlementLoaded([]) })
//       );
//     });
//   });
// });
