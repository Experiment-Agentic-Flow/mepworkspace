import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as AssemblyTakeoffAction from '../assembly-takeoff.actions';
import { AssemblyTakeoffPanelFacade } from './assembly-takeoff-panel.facade';

describe('AssemblyTakeoffPanelFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyTakeoffPanelFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('takeoffCommitted', () => {
    it('should dispatch the takeoff committed action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffPanelFacade);
      subject.takeoffCommitted();

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.takeoffCommitted());
    });
  });

});
