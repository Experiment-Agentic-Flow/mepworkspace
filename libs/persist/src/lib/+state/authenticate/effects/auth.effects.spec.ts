import { TestBed } from '@angular/core/testing';
import { DataPersistence } from '@nrwl/nx';
import { Observable, of, EMPTY } from 'rxjs';
import { AuthEffects } from './auth.effects';
import { EffectsModule } from '@ngrx/effects';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/nx';
import { provideMockActions } from '@ngrx/effects/testing';
import { CredentialService } from '../../../authenticate/services/credential.service';
import { Logout, GetSession, SessionAcquired, AuthenticateMcaaToken } from '../actions/actions';
import { McaaAuthService } from 'libs/authenticate/src/lib/services/mcaa-auth.service';
import { CookieService } from 'ngx-cookie-service';
import { FeatureFlagSuccess } from '../../license/license.actions';
import { LicenseFacade } from '../../license/license.facade';

describe('Auth Effects', () => {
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
        },
        mcaaAuthDetails: {
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
          }

    }>;

    const cookieStub = {
        get() {return null},
        set() {return null}
      };

    const cookieServiceMock = jasmine.createSpyObj('CookieService',
        [
            'get'
        ]
    );

    const mockMcaaAuthService = jasmine.createSpyObj('McaaAuthService',
        [
            'isTokenValid'
        ]
    );

    


    const mockLicenseFacade = jasmine.createSpyObj('LicenseFacade',
    [
        'featureMCAALabor$'
    ]
);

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


    beforeEach(() => {

        const credentialService = <any>{
            logout(uuid: string) { },
            isSessionValid(token) { }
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
                { provide: McaaAuthService, useValue: mockMcaaAuthService },
                { provide: CookieService, useValue: {} },
                { provide: LicenseFacade, useValue: {} },      
                provideMockActions(() => actions$)
            ]
        });
        
    });

    describe('authLogout$ (AuthActionTypes.LOG_OUT action)', () => {

        it('should log out', () => {
            actions$ = of(new Logout('payload'));
            const credServiceStub = TestBed.get(CredentialService);
            const logoutSpy = spyOn(credServiceStub, 'logout').and.callFake(() => of(true));
            const emissions = [];
            
            const authEffects = TestBed.get(AuthEffects);
            authEffects.authLogout$.subscribe((x) => {
                emissions.push(x);
            });

            expect(logoutSpy).toHaveBeenCalled();

        });
    });

    describe('getSession$ (AuthActionTypes.GetSession action)', () => {
        it('should get a sessions', () => {
            actions$ = of(new GetSession());
            const credServiceStub = TestBed.get(CredentialService);
            const isSessionValidSpy = spyOn(credServiceStub, 'isSessionValid').and.callFake((x) => of(true));
            const emissions = [];

            const authEffects = TestBed.get(AuthEffects);
            authEffects.getSession$.subscribe((x => { emissions.push }));

            expect(isSessionValidSpy).toHaveBeenCalled();
        });

    });

    describe('gainSight$ (AuthActionTypes.SessionAcquired action)', () => {
        it('should call gainsight', () => {
            actions$ = of(new SessionAcquired());
            const emissions = [];
            
            const authEffects = TestBed.get(AuthEffects);
            authEffects.gainSight$.subscribe((x => { emissions.push }));
        });
    });
    
    describe('featureFlagsSet$ (FeatureFlagSuccess action)', () => {
        it('should call the MCAAAuthService if has the MCAA feature flag is set to true and there is an existing MCAA cookie', () => {

            const cookieService = TestBed.get(CookieService);
            mockMcaaAuthService.isTokenValid.and.returnValue(of(true));

            const mcaaDetailsAsString = JSON.stringify({
                mcaaToken: "PASSED",
                mcaaLinkDate: null,
                mcaaTokenExpired: false
            });

            console.log(mcaaDetailsAsString);

            cookieService.get = () => {
                return mcaaDetailsAsString;
            }

            cookieService.set = () => {
               
            }
            const licenseFacade = TestBed.get(LicenseFacade);
            licenseFacade.featureMCAALabor$ = of(true);
         
            actions$ = of(new FeatureFlagSuccess(['']));
            const emissions = [];
            const authEffects = TestBed.get(AuthEffects);
            const setMcaaAuthCookieSpy = spyOn(authEffects, 'setMcaaAuthCookie');
            authEffects.featureFlagsSet$.subscribe(x => { 
                console.log(x);
                emissions.push(x);
               
            });

            expect(setMcaaAuthCookieSpy).toHaveBeenCalled();
           
        });

        it('should NOT call the MCAAAuthService if has the MCAA feature flag is set to false and there is an existing MCAA cookie', () => {
            
            const cookieService = TestBed.get(CookieService);
            mockMcaaAuthService.isTokenValid.and.returnValue(of(true));

            const mcaaDetailsAsString = JSON.stringify({
                mcaaToken: "PASSED",
                mcaaLinkDate: null,
                mcaaTokenExpired: false
            });

            console.log(mcaaDetailsAsString);

            cookieService.get = () => {
                return mcaaDetailsAsString;
            }

            cookieService.set = () => {
               
            }
            const licenseFacade = TestBed.get(LicenseFacade);
            licenseFacade.featureMCAALabor$ = of(false);
         
            actions$ = of(new FeatureFlagSuccess(['']));
            const emissions = [];
            const authEffects = TestBed.get(AuthEffects);
            const setMcaaAuthCookieSpy = spyOn(authEffects, 'setMcaaAuthCookie');
            authEffects.featureFlagsSet$.subscribe(x => { 
                console.log(x);
                emissions.push(x);
               
            });

            expect(setMcaaAuthCookieSpy).not.toHaveBeenCalled();
           
        });
    });

    describe('authenticateMcaaToken$ (AuthenticateMcaaToken action)', () => {
        it('should call setMcaaAuthCookie if mcaa token is valid', () => {
            const authEffects = TestBed.get(AuthEffects);
            const setMcaaAuthCookieSpy = spyOn(authEffects, 'setMcaaAuthCookie');

            mockMcaaAuthService.isTokenValid.and.returnValue(of(true));

            const mcaaDetails = {
                mcaaToken: "zzzzzzzzzzzz",
                mcaaLinkDate: null,
                mcaaTokenExpired: false
            };
            actions$ = of(new AuthenticateMcaaToken(mcaaDetails, true, mcaaDetails));

            const emissions = [];
            authEffects.authenticateMcaaToken$.subscribe((x => { emissions.push }));

            expect(setMcaaAuthCookieSpy).toHaveBeenCalled();
        });
    });
});