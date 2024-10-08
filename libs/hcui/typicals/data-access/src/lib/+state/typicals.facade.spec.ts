import { TypicalsFacade } from './typicals.facade';
import * as TypicalsActions from './typicals.actions';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { TypicalsState } from './typicals.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { typicalsQuery } from './typicals.selectors';
import { CreateTypicalRequest, TypicalDefinition, WbsTagForTypical } from '@hcworkspace/hcui/typicals/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('Typicals Facade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<TypicalsState>;

  const initialState: TypicalsState = {
    isTypicalSuccessfullyCreated: false,
    isTypicalSuccessfullyUpdated: false,
    itemsSuccesfullyAddedToTypical: false,
    isExistingTypical: undefined,
    isErrorOnTypical: undefined,
    typicalDefinition: {
      items: [] as EstimateLineItem[],
      tags: [] as WbsTagForTypical[],
      typicalHeaderName: 'typicalHeaderName',
      categoryId: 'categoryId',
      categoryName: 'categoryName',
    } as TypicalDefinition,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TypicalsFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<TypicalsState>;
  });

  it('createTypical() should dispatch createTypical action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(TypicalsFacade);

    const typicalData: CreateTypicalRequest = {
      estimateId: '111',
      name: 'typicalName',
      categoryId: '222',
      categoryName: 'categoryName',
      forestId: '333',
      typicalDefinitionIds: ['444'],
      wbsTagList: [],
    };
    subject.createTypical(typicalData);

    expect(storeMock.dispatch).toHaveBeenCalledWith(TypicalsActions.createTypical({ typicalData }));
  });

  it('isTypicalSuccessfullyCreated$ should return if the typical is created based on selector from store', () => {
    const expected = true;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === typicalsQuery.getIsTypicalSuccessfullyCreated) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TypicalsFacade);
    const emits = [];
    subject.isTypicalSuccessfullyCreated$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('resetTypical() should dispatch resetTypical action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(TypicalsFacade);

    subject.resetTypical();

    expect(storeMock.dispatch).toHaveBeenCalledWith(TypicalsActions.resetTypical());
  });

  it('isExistingTypical$ should return if typical exists based on selector from store', () => {
    const expected = true;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === typicalsQuery.getIsExistingTypical) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TypicalsFacade);
    const emits = [];
    subject.isExistingTypical$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('isExistingTypical() should dispatch checkIsExistingTypical action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(TypicalsFacade);

    const typicalData = { estimateId: '111', name: 'room1' };
    subject.isExistingTypical(typicalData);

    expect(storeMock.dispatch).toHaveBeenCalledWith(TypicalsActions.checkIsExistingTypical({ typicalData }));
  });

  it('editTypical() should dispatch editTypical action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(TypicalsFacade);

    const typicalData = { estimateId: '111', name: 'typicalName' };
    subject.editTypical(typicalData);

    expect(storeMock.dispatch).toHaveBeenCalledWith(TypicalsActions.editTypical({ typicalData }));
  });

  it('isTypicalSuccessfullyUpdated$ should return if the typical is updated based on selector from store', () => {
    const expected = true;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === typicalsQuery.getIsTypicalSuccessfullyUpdated) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TypicalsFacade);
    const emits = [];
    subject.isTypicalSuccessfullyUpdated$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('isErrorOnTypical$ should return if typical creation failed based on selector from store', () => {
    const expected = true;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === typicalsQuery.getIsErrorOnTypical) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TypicalsFacade);
    const emits = [];
    subject.isErrorOnTypical$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('itemsSuccesfullyAddedToTypical$ should return if the items are added successfully to a typical based on the selector from store', () => {
    const expected = true;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === typicalsQuery.getItemsSuccesfullyAddedToTypical) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TypicalsFacade);
    const emits = [];
    subject.itemsSuccesfullyAddedToTypical$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('addItemsToTypical() should dispatch addItemsToTypical action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(TypicalsFacade);

    const typicalInfo = { typicalHeaderId: '111', typicalDefinitionIds: ['1', '2'] };
    subject.addItemsToTypical(typicalInfo.typicalHeaderId, typicalInfo.typicalDefinitionIds);

    expect(storeMock.dispatch).toHaveBeenCalledWith(TypicalsActions.addItemsToTypical({ typicalInfo }));
  });

  it('getTypicalDefinition() should dispatch getTypicalDefinition action', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(TypicalsFacade);

    const estimateId = '111';
    const typicalHeaderId = '222';
    subject.getTypicalDefinition(estimateId, typicalHeaderId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TypicalsActions.getTypicalDefinition({ estimateId, typicalHeaderId })
    );
  });
});
