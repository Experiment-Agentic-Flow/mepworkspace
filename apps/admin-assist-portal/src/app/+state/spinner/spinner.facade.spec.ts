import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { EMPTY, ReplaySubject } from "rxjs";
import { getTestScheduler, hot } from 'jasmine-marbles';
import { AdminAssistFacade } from "./spinner.facade";
import { provideMockActions } from "@ngrx/effects/testing";
import { HideSpinner, ShowSpinner } from "./spinner.actions";
import { spinnerQuery } from "./spinner.selector";

describe('SpinnerFacade', () => {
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

  it(`should dispatch 'ShowSpinner' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.showSpinner();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ShowSpinner());
  });

  it(`should dispatch 'HideSpinner' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(AdminAssistFacade);
    component.hideSpinner();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new HideSpinner());
  });

  it('should provide the showSpinner value from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === spinnerQuery.getShowSpinner ? hot('a', { a: true }) : hot('-')
      );

    const component = TestBed.inject(AdminAssistFacade);
    expect(component.showSpinner$).toBeObservable(hot('a', { a: true }));
  });
});