import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { HvacSpecificationsFacade } from '../..';
import * as HvacSpecificationsActions from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';
import { of, EMPTY } from 'rxjs';
import { Shop } from '@hcworkspace/shared/hvac/specifications/model';

describe('HvacSpecificationsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        HvacSpecificationsFacade,
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(HvacSpecificationsFacade);
    expect(subject).toBeTruthy();
  });

  it('should dispatch an action to initialize the shops', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    subject.initializeShops('DummyCompanyName');

    expect(mockStore.dispatch).toHaveBeenCalledWith(HvacSpecificationsActions.initializeShops('DummyCompanyName'));
  });

  it('should return the selected shop id', () => {
    const mockStore = TestBed.inject(Store);
    const selectedShopId = "DummyShopId";
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === hvacSpecificationsQuery.getSelectedShopId) {
        return of(selectedShopId);
      }
      return EMPTY;
    });

    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    const emits = [];
    subject.selectedShopId$.subscribe(result => emits.push(result));
    expect(emits[0]).toEqual(selectedShopId);
  });

  it('should return the shops', () => { //TODO to remove
    const mockStore = TestBed.inject(Store);
    const shops: Shop[] = [
      { "shopId": "shop1Id", "name": "Shop 1" },
      { "shopId": "shop2Id", "name": "Shop 2" },
    ];

    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === hvacSpecificationsQuery.getShops) {
        return of(shops);
      }
      return EMPTY;
    });

    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    const emits = [];
    subject.shops$.subscribe(result => emits.push(result));
    expect(emits[0]).toEqual(shops);
  });
});
