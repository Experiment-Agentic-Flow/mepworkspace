import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { EMPTY, ReplaySubject } from "rxjs";
import { getTestScheduler, hot } from 'jasmine-marbles';
import { AdminAssistFacade } from "./admin-assist.facade";
import { LoadDistributorsSummary } from "./admin-assist.actions";
import { adminAssistQuery } from "./admin-assist.selector";
import { provideMockActions } from "@ngrx/effects/testing";
import * as AdminAssistActions from "./admin-assist.actions";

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

  it(`should dispatch 'LoadDistributorsSummary' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.getDistributorsSummary();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadDistributorsSummary());
  });

  it('should provide the distributors summary object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === adminAssistQuery.getDistributorsSummary ? hot('a', { a: 'distributors summary' }) : hot('-')
      );

    const component = TestBed.inject(AdminAssistFacade);
    expect(component.distributorsSummary$).toBeObservable(hot('a', { a: 'distributors summary' }));
  });

  it('should capture initialize session failure action', () => {
    const subject = TestBed.inject(AdminAssistFacade);
    const emits = [];
    subject.isLoadDistributorsSummaryFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new AdminAssistActions.LoadDistributorsSummaryFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new AdminAssistActions.LoadDistributorsSummaryFailure({ error: 'error' }));
  });
});