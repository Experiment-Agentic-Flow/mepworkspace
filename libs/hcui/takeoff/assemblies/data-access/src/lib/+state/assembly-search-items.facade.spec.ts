import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';
import { AssemblyItemsFacade, AssemblySearchItemsFacade, AssemblyTakeoffAction } from '../..';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('AssemblySearchItemsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblySearchItemsFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblySearchItemsFacade);
    expect(subject).toBeTruthy();
  });

  describe('assemblyFavoriteItemAdded', () => {
    it('should dispatch the assemblyFavoriteItemAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblySearchItemsFacade);
      subject.assemblyFavoriteItemAdded('abc', 'cat');

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyFavoriteItemAdded({itemId: 'abc', catalog: 'cat'}));
    });
  });

  describe('assemblyCustomItemAdded', () => {
    it('should dispatch the assemblyCustomItemAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblySearchItemsFacade);
      subject.assemblyCustomItemAdded(<any>{id: 'abc', catalog: 'cat'});

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyCustomItemAdded({item: <any>{id: 'abc', catalog: 'cat'}}));
    });
  });
  describe('assemblyLibraryItemAdded', () => {
    it('should dispatch the assemblyLibraryItemAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblySearchItemsFacade);
      subject.assemblyLibraryItemAdded('abc', 'cat');

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyLibraryItemAdded({itemId: 'abc', catalog: 'cat'}));
    });
  });
});
