import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { EMPTY } from "rxjs";
import { getTestScheduler, hot } from 'jasmine-marbles';
import { LoginOrchestrationFacade } from "./login-orchestration.facade";
import { LoadUserProfile } from "./login-orchestration.actions";
import { loginOrchestrationQuery } from "./login-orchestration.selector";

describe('LoginOrchestrationFacade', () => {
  beforeEach(() => {
    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [LoginOrchestrationFacade, { provide: Store, useValue: storeStub }],
    });
  });

  it(`should dispatch 'LoadUserProfile' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(LoginOrchestrationFacade);
    component.getUserProfile();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadUserProfile());
  });

  it('should provide the user profile object from the stored session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === loginOrchestrationQuery.getUserProfile ? hot('a', { a: 'user profile' }) : hot('-')
      );

    const component = TestBed.inject(LoginOrchestrationFacade);
    expect(component.userProfile$).toBeObservable(hot('a', { a: 'user profile' }));
  });

  it('should provide the isInternalUser value from the stored session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === loginOrchestrationQuery.getIsInternalUser ? hot('a', { a: true }) : hot('-')
      );

    const component = TestBed.inject(LoginOrchestrationFacade);
    expect(component.isInternalUser$).toBeObservable(hot('a', { a: true }));
  });
});