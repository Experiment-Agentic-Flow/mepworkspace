import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { HvacSpecificationsFacade } from '../..';
import { initializeShop } from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';
import { of, EMPTY } from 'rxjs';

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

    subject.initializeShop('DummyShopName');

    expect(mockStore.dispatch).toHaveBeenCalledWith(initializeShop({shopName : 'DummyShopName'}));
  });

  it('should return the selected shop id', () => {
    const mockStore = TestBed.inject(Store);
    const selectedShopId = 'DummyShopId';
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
});
