import { Router } from "@angular/router";
import { TestBed, inject } from "@angular/core/testing";
import { OrchestrationEffects } from "./orchestration.effects";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable } from "rxjs";
import { LoadDrawings } from "@hcworkspace/drawings";
import { hot, getTestScheduler } from "jasmine-marbles";
import { EstimateSelected } from "@hcworkspace/persist";

describe('Orchestration effects', () => {

  let subject: OrchestrationEffects;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {

    const router: Router = <any>{ navigate() { } };

    TestBed.configureTestingModule({
      
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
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
    
    subject.navigateToDrawings$.subscribe();
  
    getTestScheduler().flush();

    expect(routerSpy).toHaveBeenCalledWith(['drawings'], { fragment: '_' });
  }); 
});