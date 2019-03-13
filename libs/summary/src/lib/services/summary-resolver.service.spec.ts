import { TestBed } from '@angular/core/testing';
import { SummaryResolverService } from './summary-resolver.service';
import { SummaryFacade, SummaryLoaded, SummaryLoadError } from '@hcworkspace/summary';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, getTestScheduler, cold } from 'jasmine-marbles';
import { Observable, of, throwError, empty } from 'rxjs';
import { Store } from '@ngrx/store';

describe('Priced Items Resolver Service', () => {

  let subject: SummaryResolverService;
  let actions$: Observable<any> = <any>{ };

  beforeEach(() => {

    const summaryFacade: SummaryFacade = <any>{ loadSummary() { }, get summaryLoaded$() { return; }  };
    const storeStub = {
      dispatch() {}
    }

    TestBed.configureTestingModule({
      
      providers: [
        SummaryResolverService,
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(SummaryResolverService);
  });

  it('should be created', () => {
    
    expect(subject).toBeTruthy();
  });

  it('should load the summary',()=>{

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'loadSummary');
    actions$ = hot('a', { a: new SummaryLoaded(<any>{}) });

    spyOnProperty(summaryFacade, 'sumamryLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(summaryFacadeSpy).toHaveBeenCalled();
  
  });

  it('should emit an error if there is an error loading the summary', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'loadSummary');

    actions$ = hot('a', { a: new SummaryLoadError(Error('error')) });

    spyOnProperty(summaryFacade, 'summaryLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('#', null, new SummaryLoadError(Error('error')));

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(summaryFacadeSpy).toHaveBeenCalled();

  });
  
});