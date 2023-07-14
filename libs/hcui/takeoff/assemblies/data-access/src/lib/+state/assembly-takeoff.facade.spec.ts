import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblySearchItemsFacade } from './assembly-search-items.facade';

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

  describe('takeoffContentSelected', () => {
    it('should dispatch the content selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.takeoffContentSelected('catalog', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyTakeoffAction.contentSelected({ catalog: 'catalog', itemId: 'item-id' })
      );
    });
  });

  describe('assemblyType$', () => {
    it('should provide the current assembly type from state', () => {
      const expectedAssemblyType = AssemblyType.LengthAndCount;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyType, expectedAssemblyType);

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      let actualAssemblyType;
      subject.assemblyType$.subscribe((assemblyType) => (actualAssemblyType = assemblyType));

      expect(actualAssemblyType).toEqual(expectedAssemblyType);
    });
  });

  describe('takeoffCommitted', () => {
    it('should dispatch the takeoff committed action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.takeoffCommitted();

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.takeoffCommitted());
    });
  });

  describe('countChanged', () => {
    it('should dispatch the assemblyCountChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.countChanged(123);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyCountChanged({ count: 123 }));
    });
  });

  describe('lengthChanged', () => {
    it('should dispatch the assemblyLengthChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.lengthChanged(111);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyLengthChanged({ length: 111 }));
    });
  });

  describe('typeChanged', () => {
    it('should dispatch the assemblyTypeChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.typeChanged(AssemblyType.Count);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyTypeChanged({ assemblyType: AssemblyType.Count }));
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
