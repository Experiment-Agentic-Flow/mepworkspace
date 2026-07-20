import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { EMPTY } from 'rxjs';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { ToastMessageFacade } from './toast-message.facade';
import { ResetToastMessageConfig, ShowToastMessage } from './toast-message.actions';
import { toastMessageQuery } from './toast-message.selector';

describe('ToastMessageFacade', () => {
  beforeEach(() => {
    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [ToastMessageFacade, { provide: Store, useValue: storeStub }],
    });
  });

  it(`should dispatch 'ShowToastMessage' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(ToastMessageFacade);
    component.showToastMessage(undefined);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ShowToastMessage(undefined));
  });

  it(`should dispatch 'ResetToastMessageConfig' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(ToastMessageFacade);
    component.resetToastMessageConfig();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ResetToastMessageConfig());
  });

  it('should provide the toastMessage object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === toastMessageQuery.getToastMessage ? hot('a', { a: true }) : hot('-')
      );

    const component = TestBed.inject(ToastMessageFacade);
    expect(component.toastMessage$).toBeObservable(hot('a', { a: true }));
  });
});
