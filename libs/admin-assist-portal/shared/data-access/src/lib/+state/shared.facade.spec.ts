import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { EMPTY } from "rxjs";
import { SharedFacade } from "./shared.facade";
import { getTestScheduler, hot } from 'jasmine-marbles';
import { HideModal, ShowModal } from "./shared.actions";
import { sharedQuery } from "./shared.selector";

describe('SharedFacade', () => {
  beforeEach(() => {
    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [SharedFacade, { provide: Store, useValue: storeStub }],
    });
  });

  it(`should dispatch 'ShowModal' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(SharedFacade);
    component.showModal();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ShowModal());
  });

  it(`should dispatch 'HideModal' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(SharedFacade);
    component.hideModal();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new HideModal());
  });

  it('should provide the showModal value from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === sharedQuery.getShowModal ? hot('a', { a: true }) : hot('-')
      );

    const component = TestBed.inject(SharedFacade);
    expect(component.showModal$).toBeObservable(hot('a', { a: true }));
  });
});