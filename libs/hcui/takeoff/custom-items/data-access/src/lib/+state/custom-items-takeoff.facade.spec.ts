import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffFacade } from './custom-items-takeoff.facade';

describe('CustomItemsTakeoffFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [CustomItemsTakeoffFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(CustomItemsTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  describe('customItemSelected', () => {
    it('should dispatch the customItemSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const estimateLineItem = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.customItemSelected(estimateLineItem);

      expect(dispatchSpy).toHaveBeenCalledWith(
        CustomItemsTakeoffAction.customItemSelected({ content: estimateLineItem })
      );
    });
  });
});
