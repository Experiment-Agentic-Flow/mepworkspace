import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { EMPTY, ReplaySubject } from 'rxjs';
import { SharedFacade } from './shared.facade';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { OnCancel, OnSubmit, ResetModal, ShowModal } from './shared.actions';
import { sharedQuery } from './shared.selector';
import { InfoModal } from '../models/info-modal.model';
import * as SharedActions from './shared.actions';
import { provideMockActions } from '@ngrx/effects/testing';

describe('SharedFacade', () => {
  let actions$: ReplaySubject<any>;
  let infoModal = {
    id: 'test-id',
    primaryBtnText: 'Test Primary',
    secondaryBtnText: 'Test Secondary',
    title: 'Test Title',
    subtitle: 'Test Subtitle',
    width: '500',
    useEvents: true,
  } as InfoModal;

  beforeEach(() => {
    actions$ = new ReplaySubject();

    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [SharedFacade, { provide: Store, useValue: storeStub }, provideMockActions(() => actions$)],
    });
  });

  it(`should dispatch 'ShowModal' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(SharedFacade);
    component.showModal(infoModal);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ShowModal(infoModal));
  });

  it(`should dispatch 'onSubmit' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(SharedFacade);
    component.onSubmit();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new OnSubmit());
  });

  it(`should dispatch 'onCancel' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(SharedFacade);
    component.onCancel();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new OnCancel());
  });

  it(`should dispatch 'resetModal' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(SharedFacade);
    component.resetModal();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ResetModal());
  });

  it('should provide the infoModal object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === sharedQuery.getInfoModal ? hot('a', { a: infoModal }) : hot('-')
      );

    const component = TestBed.inject(SharedFacade);
    expect(component.infoModal$).toBeObservable(hot('a', { a: infoModal }));
  });

  it('should capture onSubmit action', () => {
    const subject = TestBed.inject(SharedFacade);
    const emits = [] as any[];

    subject.onSubmit$.subscribe((success) => emits.push(success));

    actions$.next(new SharedActions.OnSubmit());

    expect(emits[0]).toEqual(new SharedActions.OnSubmit());
  });

  it('should capture onCancel action', () => {
    const subject = TestBed.inject(SharedFacade);
    const emits = [] as any[];

    subject.onCancel$.subscribe((success) => emits.push(success));

    actions$.next(new SharedActions.OnCancel());

    expect(emits[0]).toEqual(new SharedActions.OnCancel());
  });
});
