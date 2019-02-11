import { Router } from "@angular/router";
import { TestBed, inject } from "@angular/core/testing";
import { OrchestrationEffects } from "./orchestration.effects";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable, empty, of } from "rxjs";
import { LoadDrawings } from "@hcworkspace/drawings";
import { hot, getTestScheduler } from "jasmine-marbles";
import { EstimateSelected, LogoutSuccess, CredentialService, AuthFacade } from "@hcworkspace/persist";

describe('Orchestration effects', () => {

  let subject: OrchestrationEffects;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {

    const router: Router = <any>{ 
      navigate() { } 
    };
    const credentialsService = {
      get logoutUrl() { return ''; }
    }
    const authFacadeStub = {
      get isAuthenticated$() { return of(false); }
    }

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CredentialService, useFactory: () => credentialsService },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(OrchestrationEffects);
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  it('should redirect to drawings when the EstimateSelected action is dispatched', () => {

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    const estimateSelected: EstimateSelected = new EstimateSelected('id');
    actions$ = hot('a', { a: estimateSelected });
    
    expect(subject.navigateToDrawings$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['drawings'],{ state: { from : 'estimates'} });
  }); 

  it('should redirect to the logout page when LogoutSuccess action is dispatched', (done) => {

    const authFacadeStub = TestBed.get(AuthFacade);

    // TODO: This fake is not called, only the initial stub value is being passed
    spyOnProperty(authFacadeStub, 'isAuthenticated$').and.callFake(()=> {
      return of(false);
    });

    const credentialsServiceStub = TestBed.get(CredentialService);
    spyOnProperty(credentialsServiceStub, 'logoutUrl').and.returnValue('logout-url')

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    
    actions$ = hot('a', { a: new LogoutSuccess() });
    
    subject.loggedOut$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['externalRedirect', { externalUrl: 'logout-url' }]);
      done();
    });
    getTestScheduler().flush();    
  }); 
});