import { TestBed } from '@angular/core/testing';
import { DataPersistence } from '@nrwl/nx';
import { Observable, throwError, of } from 'rxjs';
import { AuthEffects } from './auth.effects';
import { EffectsModule } from '@ngrx/effects';
// import { StoreModule } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/nx';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from '@nrwl/nx/testing';
import { CredentialService } from '../../../authenticate/services/credential.service';
import { Logout, GetSession, SessionAcquired } from '../actions/actions';


describe('Auth Effects', ()=> {
    let actions$: Observable<any>;
    let effects: AuthEffects;
    let store: MockStore<{ 
        auth: {
            token: {
                uuid: 'abc',
                email: 'email',
                name: 'name'
            }
        },
        license: {
            productSku: 'sku'
        },
        customer: {
            accountId: '123',
            accountName: 'accname',
            sku: 'sku'
        }
    }>;

    const initialState = { 
        auth: {
            token: {
                uuid: 'abc',
                email: 'email',
                name: 'name'
            }
        },
        license: {
            productSku: 'sku'
        },
        customer: {
            accountId: '123',
            accountName: 'accname',
            sku: 'sku'
        }
    }


    beforeEach( () => {

        const credentialService = <any> {
            logout(uuid: string) {},
            isSessionValid(token) {}
        };

        TestBed.configureTestingModule({
            imports: [
              HttpClientTestingModule,
              NxModule.forRoot(),
            //   StoreModule.forRoot({}),
              EffectsModule.forRoot([])
            ],
            providers: [
                AuthEffects,
                DataPersistence,
                provideMockStore({ initialState }),
              { provide: CredentialService, useFactory: () => credentialService },
              provideMockActions(() => actions$)
            ]
          });
          effects = TestBed.get(AuthEffects);
    });

    describe('auth effects', () => {

        it('should log out', () => {
            actions$ = of(new Logout('payload'));
            const credServiceStub = TestBed.get(CredentialService);
            const spy = spyOn(credServiceStub, 'logout').and.callFake(  () => of(true));
            const emissions = [];
            effects.authLogout$.subscribe( (x => {emissions.push} ));
            expect(spy).toHaveBeenCalled();
    
        });


        it('should get a sessions', () => {
            actions$ = of(new GetSession());
            const credServiceStub = TestBed.get(CredentialService);
            const spy = spyOn(credServiceStub, 'isSessionValid').and.callFake(  (x) => of(true));
            const emissions = [];
            effects.getSession$.subscribe( (x => {emissions.push} ));

            expect(spy).toHaveBeenCalled();
        });

        it('should call gainsigith', () => {
            actions$ = of(new SessionAcquired());
            const emissions = [];
            effects.gainSight$.subscribe( (x => {emissions.push} ) );
        });

    });

    

});


