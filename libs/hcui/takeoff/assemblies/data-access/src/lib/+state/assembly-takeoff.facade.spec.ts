import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';

describe('AssemblyTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyTakeoffFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  describe('takeoffAssemblyContent', () => {
    it('should dispatch the takeoffAssemblyContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.takeoffAssemblyContent('catalog', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyTakeoffAction.takeoffAssemblyContent({ catalog: 'catalog', itemId: 'item-id' })
      );
    });
  });
});
