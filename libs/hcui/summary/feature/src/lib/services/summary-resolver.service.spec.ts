import { TestBed } from '@angular/core/testing';
import { SummaryResolverService } from './summary-resolver.service';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of, Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { SummaryFacade, SummaryLoaded, SummaryLoadError } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { LogsFacade } from '@hcworkspace/logger';
import { ToastService } from '@hcworkspace/utils-common';
import { StateService } from '../application-services/state.service';

describe('Summary Resolver Service', () => {
  let subject: SummaryResolverService;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const summaryFacadeStub: SummaryFacade = <any>{
      loadSummary() {},
      summaryLoaded$: EMPTY
    };
    const storeStub = {
      dispatch() {}
    };
    const translocoServiceStub = {
      translate() {}
    };
    const logsFacadeStub = {
      saveLog() {}
    };
    const toastServiceStub = {
      error() {}
    };
    const stateServiceStub = {
      isFeatureNewSummary$: EMPTY
    };

    TestBed.configureTestingModule({
      providers: [
        SummaryResolverService,
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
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
    summaryFacade.summaryLoaded$ = of(true);

    subject.resolve(<any>{}, <any>{}).subscribe(() => {}, () => {});

    actions$.next(new SummaryLoaded(<any>{}));

    expect(summaryFacadeSpy).toHaveBeenCalled();
  });

  it('should save the log if featureNewSummary$ is false and there is an error loading the summary', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const logsFacade = TestBed.inject(LogsFacade);
    const stateService = TestBed.inject(StateService);
    spyOn(logsFacade, 'saveLog');
    spyOn(translocoService, 'translate')
      .withArgs('summary.loadSummary')
      .and.returnValue('loadSummary');
    stateService.isFeatureNewSummary$ = of(false);

    subject.resolve(<any>{}, <any>{}).subscribe(() => {}, () => {});

    actions$.next(new SummaryLoadError(Error('error')));

    expect(logsFacade.saveLog).toHaveBeenCalledWith('loadSummary', 'error');
  });

  it('should show error toaster if featureNewSummary$ is true and there is an error loading the summary', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(ToastService);
    const stateService = TestBed.inject(StateService);
    spyOn(toastService, 'error');
    spyOn(translocoService, 'translate')
      .withArgs('newSummary.loadSummaryError')
      .and.returnValue('loadSummaryError');
    stateService.isFeatureNewSummary$ = of(true);

    subject.resolve(<any>{}, <any>{}).subscribe(() => {}, () => {});

    actions$.next(new SummaryLoadError(Error('error')));

    expect(toastService.error).toHaveBeenCalledWith('loadSummaryError');
  });
});
