import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { DistributorManagementFacade } from './distributor-management.facade';
import * as DistributorManagementActions from './distributor-management.actions';
import { initialState, DistributorManagementPartialState } from './distributor-management.reducer';
import { Store } from '@ngrx/store';
import { Distributor } from '../models/distributor';
import { EMPTY, of } from 'rxjs';
import { myDistributorsQuery } from './distributor-management.selectors';

describe('DistributorManagementFacade', () => {
  let store: MockStore<DistributorManagementPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        DistributorManagementFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<DistributorManagementPartialState>;
  });

  it('myDistributors$ should return the MyDistributors loaded', () => {
    const dummyDistributors: Distributor[] = <any>[
      {
        distributorId: '1',
        distributorName: 'Distributor one',
      },
      {
        distributorId: '2',
        distributorName: 'Distributor two',
      },
    ];

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === myDistributorsQuery.getMyDistributors) {
        return of(dummyDistributors);
      }
      return EMPTY;
    });

    const facade = new DistributorManagementFacade(store);
    let myDistributors = [];
    facade.myDistributors$.subscribe((distributors) => (myDistributors = distributors));

    expect(myDistributors).toEqual(dummyDistributors);
  });

  it('loadMyDistributors should dispatch a loadMyDistributors action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(DistributorManagementFacade);
    subject.loadMyDistributors();

    expect(storeMock.dispatch).toHaveBeenCalledWith(DistributorManagementActions.loadMyDistributors());
  });
});
