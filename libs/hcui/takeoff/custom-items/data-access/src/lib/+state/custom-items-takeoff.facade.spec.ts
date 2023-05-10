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

  describe('takeoffContentSelected', () => {
    it('should dispatch the contentSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const content = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.takeoffContentSelected(content);

      expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.contentSelected({ content }));
    });
  });

  describe('createCustomItem', () => {
    it('should dispatch the createCustomItem action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const content = { catalog: Catalog.Custom, itemId: '' } as EstimateLineItem;
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.createCustomItem(content);

      expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.createCustomItem({ content }));
    });
  });
});
