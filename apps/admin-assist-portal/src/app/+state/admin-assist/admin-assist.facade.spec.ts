import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { EMPTY, ReplaySubject } from 'rxjs';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { AdminAssistFacade } from './admin-assist.facade';
import {
  LoadDistributorSummary,
  SearchDistributorBranches,
  ResetSearchResultsCache,
  LoadCompanyDetail,
  ResetSearchRequestCache,
  ExtractReport,
  FilterIntegratedDistributors,
} from './admin-assist.actions';
import { adminAssistQuery } from './admin-assist.selector';
import { provideMockActions } from '@ngrx/effects/testing';
import * as AdminAssistActions from './admin-assist.actions';

describe('AdminAssistFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject();

    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [AdminAssistFacade, { provide: Store, useValue: storeStub }, provideMockActions(() => actions$)],
    });
  });

  it(`should dispatch 'ResetSearchResultsCache' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.resetSearchResultsCache();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ResetSearchResultsCache());
  });

  it(`should dispatch 'ResetSearchRequestCache' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.resetSearchRequestCache();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ResetSearchRequestCache());
  });

  it(`should dispatch 'LoadCompanyDetail' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.getCompanyDetail('fake-company-id');
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadCompanyDetail('fake-company-id'));
  });

  it(`should dispatch 'LoadDistributorSummary' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.getDistributorSummary();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadDistributorSummary());
  });

  it(`should dispatch 'ExtractReport' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.extractReport(undefined);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ExtractReport(undefined));
  });

  it(`should dispatch 'FilterIntegratedDistributors' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.filterIntegratedDistributors(undefined);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new FilterIntegratedDistributors(undefined));
  });

  it(`should dispatch 'SearchDistributorBranches' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.searchDistributorBranches(undefined);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new SearchDistributorBranches(undefined));
  });

  it('should provide the companyDetail object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === adminAssistQuery.getCompanyDetail ? hot('a', { a: 'company detail' }) : hot('-')
      );

    const component = TestBed.inject(AdminAssistFacade);
    expect(component.companyDetail$).toBeObservable(hot('a', { a: 'company detail' }));
  });

  it('should provide the distributor summary object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === adminAssistQuery.getDistributorSummary ? hot('a', { a: 'distributor summary' }) : hot('-')
      );

    const component = TestBed.inject(AdminAssistFacade);
    expect(component.distributorSummary$).toBeObservable(hot('a', { a: 'distributor summary' }));
  });

  it('should provide the filtered integrated distributors object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === adminAssistQuery.getFilteredIntegratedDistributors
          ? hot('a', { a: 'filtered integrated distributors' })
          : hot('-')
      );

    const component = TestBed.inject(AdminAssistFacade);
    expect(component.filteredIntegratedDistributors$).toBeObservable(
      hot('a', { a: 'filtered integrated distributors' })
    );
  });

  it('should provide the company search request object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === adminAssistQuery.getCompanySearchRequest ? hot('a', { a: 'company search request' }) : hot('-')
      );

    const component = TestBed.inject(AdminAssistFacade);
    expect(component.companySearchRequest$).toBeObservable(hot('a', { a: 'company search request' }));
  });

  it('should provide the company search results object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === adminAssistQuery.getCompanySearchResults ? hot('a', { a: 'company search results' }) : hot('-')
      );

    const component = TestBed.inject(AdminAssistFacade);
    expect(component.companySearchResults$).toBeObservable(hot('a', { a: 'company search results' }));
  });

  it('should capture load company detail failure action', () => {
    const subject = TestBed.inject(AdminAssistFacade);
    const emits = [];
    subject.isLoadCompanyDetailFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new AdminAssistActions.LoadCompanyDetailFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new AdminAssistActions.LoadCompanyDetailFailure({ error: 'error' }));
  });

  it('should capture load distributor summary failure action', () => {
    const subject = TestBed.inject(AdminAssistFacade);
    const emits = [];
    subject.isLoadDistributorSummaryFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new AdminAssistActions.LoadDistributorSummaryFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new AdminAssistActions.LoadDistributorSummaryFailure({ error: 'error' }));
  });

  it('should capture search distributor branches failure action', () => {
    const subject = TestBed.inject(AdminAssistFacade);
    const emits = [];
    subject.isSearchDistributorBranchesFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new AdminAssistActions.SearchDistributorBranchesFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new AdminAssistActions.SearchDistributorBranchesFailure({ error: 'error' }));
  });

  it('should capture extract report failure action', () => {
    const subject = TestBed.inject(AdminAssistFacade);
    const emits = [];
    subject.isExtractReportFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new AdminAssistActions.ExtractReportFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new AdminAssistActions.ExtractReportFailure({ error: 'error' }));
  });
});
