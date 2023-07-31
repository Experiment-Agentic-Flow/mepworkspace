import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as AssemblyTakeoffAction from '../assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import { AssemblyTakeoffDetailFacade } from './assembly-takeoff-detail.facade';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblySearchItemsFacade } from '../assembly-search-items.facade';

describe('AssemblyTakeoffDetailFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyTakeoffDetailFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffDetailFacade);
    expect(subject).toBeTruthy();
  });

  describe('assemblyType$', () => {
    it('should provide the current assembly type from state', () => {
      const expectedAssemblyType = AssemblyType.LengthAndCount;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyType, expectedAssemblyType);

      const subject = TestBed.inject(AssemblyTakeoffDetailFacade);
      let actualAssemblyType;
      subject.assemblyType$.subscribe((assemblyType) => (actualAssemblyType = assemblyType));

      expect(actualAssemblyType).toEqual(expectedAssemblyType);
    });
  });

  describe('countChanged', () => {
    it('should dispatch the assemblyCountChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffDetailFacade);
      subject.countChanged(123);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyCountChanged({ count: 123 }));
    });
  });

  describe('lengthChanged', () => {
    it('should dispatch the assemblyLengthChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffDetailFacade);
      subject.lengthChanged(111);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyLengthChanged({ length: 111 }));
    });
  });

  describe('addAssemblyComponentItem', () => {
    it('should dispatch the assemblyLibraryItemAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblySearchItemsFacade);
      subject.assemblyLibraryItemAdded('abc', 'cat');

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyLibraryItemAdded({itemId: 'abc', catalog:'cat'}));
    });
  });
});
