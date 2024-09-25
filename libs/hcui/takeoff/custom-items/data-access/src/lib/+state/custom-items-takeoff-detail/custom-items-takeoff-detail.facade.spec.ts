import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CustomItemsTakeoffDetailFacade } from './custom-items-takeoff-detail.facade';
import * as CustomItemsTakeoffSelectors from '../custom-items-takeoff.selectors';
import { of } from 'rxjs';
import { CustomItemsTakeoffPartialState } from '../custom-items-takeoff.reducer';
import { Store } from '@ngrx/store';

describe('CustomItemsTakeoffDetailFacade', () => {
  let store: MockStore<CustomItemsTakeoffPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [CustomItemsTakeoffDetailFacade, provideMockStore({})],
    });

    store = TestBed.inject(Store) as MockStore<CustomItemsTakeoffPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('contentSize$ should return contentSize value', () => {
    const expected = '1x2x3';
    const getContentSizeSpy = jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === CustomItemsTakeoffSelectors.getContentSize) {
        return of(expected);
      }
    });
    const subject = TestBed.inject(CustomItemsTakeoffDetailFacade);

    const emits = [];
    subject.contentSize$.subscribe((contentSize) => emits.push(contentSize));

    expect(emits[0]).toEqual(expected);
    expect(getContentSizeSpy).toHaveBeenCalledWith(CustomItemsTakeoffSelectors.getContentSize);
  });
});
