import { DirectCost } from './../models/direct-cost';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import * as DirectCostsActions from './direct-costs.actions';
import { directCostsQuery } from './direct-costs.selectors';
import { DirectCostsFacade } from './direct-costs.facade';
import { Status } from '../models/status';
import { Category } from '../models/category';

describe('DirectCostsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DirectCostsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DirectCostsFacade);
    expect(subject).toBeTruthy();
  });

  describe('isPanelOpened$', () => {
    it('should return the toggle status of the Direct Costs side panel', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === directCostsQuery.getIsPanelOpened) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(DirectCostsFacade);

      const emits = [];
      subject.isPanelOpened$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(true);
    });
  });

  describe('directCostsLoaded$', () => {
    it('should return the direct cost list', () => {
      const mockStore = TestBed.inject(Store);
      const directCosts: DirectCost[] = [
        {
          id: '111',
          status: Status.Approved,
          category: Category.GeneralExpenses,
          description: 'Description of the Direct Cost  1',
          creationDate: new Date('2021-01-25T06:28:18.000Z'),
          approvedDate: new Date('2021-01-25T08:28:18.000Z'),
          quantity: 1,
          cost: 2,
          total: 2,
          contractId: 'contractId1',
        },
      ];

      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === directCostsQuery.getDirectCostsLoaded) {
          return of(directCosts);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(DirectCostsFacade);

      const emits = [];
      subject.directCostsLoaded$.subscribe((result) => emits.push(result));
      expect(emits.length).toEqual(directCosts.length);
    });
  });

  describe('directCostsLoadedStatus$', () => {
    it('should return the direct costs status if the Direct Costs list is loaded', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === directCostsQuery.getDirectCostsLoadedStatus) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(DirectCostsFacade);

      const emits = [];
      subject.directCostsLoadedStatus$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(true);
    });
  });

  describe('togglePanel', () => {
    it('should dispatch an action to toggle the Direct Costs side panel', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DirectCostsFacade);

      subject.togglePanel(true);

      expect(mockStore.dispatch).toHaveBeenCalledWith(DirectCostsActions.togglePanel({ opened: true }));
    });
  });

  describe('loadDirectCosts', () => {
    it('should dispatch an action to load Direct Costs', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DirectCostsFacade);

      subject.loadDirectCosts('contractId');

      expect(mockStore.dispatch).toHaveBeenCalledWith(DirectCostsActions.loadDirectCosts({ contractId: 'contractId' }));
    });
  });

  describe('saveDirectCost', () => {
    it('should dispatch an action to save Direct Cost', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DirectCostsFacade);
      const directCost: DirectCost = {
        id: '111',
        status: Status.Approved,
        category: Category.GeneralExpenses,
        description: 'Description of the Direct Cost  1',
        creationDate: new Date('2021-01-25T06:28:18.000Z'),
        approvedDate: new Date('2021-01-25T08:28:18.000Z'),
        quantity: 1,
        cost: 2,
        total: 2,
        contractId: 'contractId1',
      };
      subject.saveDirectCost(directCost);

      expect(mockStore.dispatch).toHaveBeenCalledWith(DirectCostsActions.saveDirectCost({ directCost: directCost }));
    });
  });

  describe('calculateTotalCost', () => {
    it('should dispatch an action to calculate total cost', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DirectCostsFacade);

      subject.calculateTotalCost(5, 2);

      expect(mockStore.dispatch).toHaveBeenCalledWith(DirectCostsActions.calculateTotalCost({ quantity: 5, cost: 2 }));
    });
  });

  describe('resetTotalCost', () => {
    it('should dispatch an action to reset total cost', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DirectCostsFacade);

      subject.resetTotalCost();

      expect(mockStore.dispatch).toHaveBeenCalledWith(DirectCostsActions.resetTotalCost());
    });
  });
});
