import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { EMPTY } from "rxjs";
import { getTestScheduler, hot } from 'jasmine-marbles';
import { SpinnerFacade } from "./spinner.facade";
import { HideSpinner, ShowSpinner } from "./spinner.actions";
import { spinnerQuery } from "./spinner.selector";

describe('SpinnerFacade', () => {  
  beforeEach(() => {
    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [SpinnerFacade, { provide: Store, useValue: storeStub }],
    });
  });

  it(`should dispatch 'ShowSpinner' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(SpinnerFacade);
    component.showSpinner();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ShowSpinner());
  });

  it(`should dispatch 'HideSpinner' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(SpinnerFacade);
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

    const component = TestBed.inject(SpinnerFacade);
    expect(component.showSpinner$).toBeObservable(hot('a', { a: true }));
  });
});