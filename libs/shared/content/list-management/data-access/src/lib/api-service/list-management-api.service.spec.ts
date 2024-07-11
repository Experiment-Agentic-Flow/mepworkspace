import { TestBed } from '@angular/core/testing';
import { ListManagementCommand } from '@hcworkspace/shared/list-management/api';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ListManagementApiService } from './list-management-api.service';
import { getCustomData } from '../+state/list-item/content-list-item.selectors';

describe('ListManagementApiService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ListManagementApiService, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('customData$', () => {
    it('should provide the customData', () => {
      const storeMock = TestBed.inject(MockStore);
      const mockStateData = [{
        id: '242756',
        topazId: '04757',
        discountMultiplier: 2,
        netPrice: 36,
        customLabor: 1
      }]
      storeMock.overrideSelector(getCustomData, mockStateData);

      const subject = TestBed.inject(ListManagementApiService);
      let selectedCustomData;
      subject.customData$.subscribe((customData) => (selectedCustomData = customData));

      expect(selectedCustomData).toEqual(mockStateData);
    });
  });

  describe('loadCustomData', () => {
    it('should dispach the corect action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ListManagementApiService);
      const mockTopazIds = ['8428', '41516', '41648'];

      subject.loadCustomData(mockTopazIds);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ListManagementCommand.loadCustomData({ topazIds: mockTopazIds }));
    });
  });
});
