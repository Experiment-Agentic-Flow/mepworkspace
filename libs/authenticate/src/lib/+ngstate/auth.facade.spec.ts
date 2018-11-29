// import { AuthFacade } from '@hcworkspace/authenticate';
// import { NgModule } from "@angular/core";
// import { StoreModule, Store } from "@ngrx/store";
// import { EffectsModule } from "@ngrx/effects";
// import { authreducer, initialState, AuthState } from "./reducers/auth.reducer";
// import { AuthEffects } from "./effects/auth.effects";
// import { NxModule } from '@nrwl/nx';
// import { TestBed } from '@angular/core/testing';
// import { readFirst } from '@nrwl/nx/testing';

// interface TestSchema {
//     auth: AuthState;
//   }

// describe('AuthFacade', () => {
//     let facade: AuthFacade;
//     let store: Store<TestSchema>;


//     // let createAuth;
  
//     beforeEach(() => {
//     //   createAuth = (id: string, systemName = ''): AuthState => ({
//     //     id: '123',
//     //     systemName: 'cookies',
//     //     systemColor: 'black',
//     //     materialJointList: null,
//     //     createdDate: null,
//     //     modifiedDate: null,
//     //     estimateid: '123',
//     //     update: false
//     //   });
//     });
  

// fdescribe('used in NgModule', () => {
//     let storeStub: Store<{auth: AuthState}>;
//     beforeEach( () => {

//         storeStub = <any>{
//             select(selector: (state) => any) {
//                 return selector({ auth: { token: { roles: ['theron-admin'] } } });
//             }
//         };

//         @NgModule( {
//             imports: [
//                 StoreModule.forFeature('auth', authreducer, { initialState: initialState }),
//                 EffectsModule.forFeature([AuthEffects])
      
//             ],
//             providers: [
//                 AuthFacade,
//                 {provide: Store, useFactory: () => storeStub}
//             ]
//         })
//         class CustomFeatureModule {}

//         @NgModule({
//           imports: [
//             NxModule.forRoot(),
//             StoreModule.forRoot({}),
//             EffectsModule.forRoot([]),
//             CustomFeatureModule
//           ]
//         })
//         class RootModule {}
//         TestBed.configureTestingModule({ imports: [RootModule] });
  
//         store = TestBed.get(Store);
//         facade = TestBed.get(AuthFacade);
//       });  
//     })

//     it('should confirm the user is a trimble admin', async done => {

//         let isAdmin = await readFirst(facade.isTrimbleAdmin$);
//         expect(isAdmin).toBe(false);


//         isAdmin = await readFirst(facade.isTrimbleAdmin$);
//         expect(isAdmin).toBe(true);

//         expect(false).toBe(true);

//         done();
//     })
// })

import { AuthFacade } from "./auth.facade";
import { readFirst } from "@nrwl/nx/testing";

fdescribe('AuthFacade', () => {
    describe('userId$', () => {
        xit('Should return the userId from auth state', () => {
            let storeStub = {
                select(selector: (state) => any) {
                    return selector({ auth: { token: { uuid: 'user-id-aaa' } } });
                }
            };

            let subject = new AuthFacade(<any>storeStub);
            subject.userId$.subscribe(v => expect(v).toBe('user-id-aaa'));
        });

        it('should confirm the user is a trimble admin', async done => {
            try {
                const storeStub = {
                    select(selector: (state) => any) {
                        return selector( { auth: { token: { roles: ['theron-admin']  }}});
                    }
                }
                const subject = new AuthFacade(<any>storeStub);

                const isAdmin = await readFirst(subject.isTrimbleAdmin$);
                expect(isAdmin).toBe(true);

                done();
            } catch (err) {
                done.fail(err);
            }



            // subject.isTrimbleAdmin$.subscribe(v => expect(v).toBe(true));
        })
    });
})