import { TestBed } from '@angular/core/testing';
import { DataPersistence } from '@nrwl/nx';
import { Observable, throwError, of } from 'rxjs';
import { AuthEffects } from './auth.effects';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/nx';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from '@nrwl/nx/testing';
import { CredentialService } from '../../../authenticate/services/credential.service';
import { Logout } from '../actions/actions';


describe('Auth Effects', ()=> {
    let actions$: Observable<any>;
    let effects: AuthEffects;

    beforeEach( () => {

        // const credentialService = jasmine.createSpyObj('CredentialService', 'logout')
        const credentialService = <any> {
            logout(uuid: string) {}
        };

        TestBed.configureTestingModule({
            imports: [
              HttpClientTestingModule,
              NxModule.forRoot(),
              StoreModule.forRoot({}),
              EffectsModule.forRoot([])
            ],
            providers: [
                AuthEffects,
                DataPersistence,
              { provide: CredentialService, useFactory: () => credentialService },
              provideMockActions(() => actions$)
            ]
          });
          effects = TestBed.get(AuthEffects);
    });


    describe('log out', () => {
        it('should log out', () => {
            const action = new Logout('abc');
            actions$ = hot('-a', { a: action });
            const credServiceStub = TestBed.get(CredentialService);
            const spy = spyOn(credServiceStub, 'logout').and.callFake(  () => of(true));
            const result = effects.authLogout$;
            // expect(spy).toHaveBeenCalled();
    
        })
    });
    

});


