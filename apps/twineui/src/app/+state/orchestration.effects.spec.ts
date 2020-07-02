import { Router } from "@angular/router";
import { TestBed, inject } from "@angular/core/testing";
import { OrchestrationEffects } from "./orchestration.effects";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable, empty, of } from "rxjs";
import { LoadDrawings } from "@hcworkspace/drawings";
import { hot, getTestScheduler } from "jasmine-marbles";
import { LogoutSuccess, CredentialService, AuthFacade } from "@hcworkspace/persist";
import { EstimateSelected } from '@hcworkspace/hcui/estimates/data-access';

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
});