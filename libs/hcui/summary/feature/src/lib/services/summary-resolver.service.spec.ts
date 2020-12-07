import { TestBed } from '@angular/core/testing';
import { SummaryResolverService } from './summary-resolver.service';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { SummaryFacade, SummaryLoaded, SummaryLoadError } from '@hcworkspace/hcui/summary/data-access';

describe('Summary Resolver Service', () => {
  let subject: SummaryResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const summaryFacade: SummaryFacade = <any>{ loadSummary() { }, get summaryLoaded$() { return; } };
    const storeStub = {
      dispatch() { }
    }

    TestBed.configureTestingModule({
      providers: [
        SummaryResolverService,
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.inject(SummaryResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load the summary', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'loadSummary');
    actions$ = hot('a', { a: new SummaryLoaded(<any>{}) });

    spyOnProperty(summaryFacade, 'summaryLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));

    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(summaryFacadeSpy).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading the summary', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'loadSummary');

    actions$ = hot('a', { a: new SummaryLoadError(Error('error')) });

    spyOnProperty(summaryFacade, 'summaryLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));

    const expected$ = hot('#', null, new SummaryLoadError(Error('error')));

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(summaryFacadeSpy).toHaveBeenCalled();
  });
});
