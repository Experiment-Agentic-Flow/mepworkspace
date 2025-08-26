import { TestBed } from '@angular/core/testing';
import { CustomItemsTakeoffFacade } from '../+state/custom-items-takeoff.facade';
import { MockService } from 'ng-mocks';
import { CustomItemsTakeoffApiService } from './custom-items-takeoff-api.service';

describe('CustomItemsTakeoffApiService', () => {
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;

  beforeEach(() => {
    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade, {
      loadCustomItems: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        CustomItemsTakeoffApiService,
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
      ],
    });
  });

  describe('loadCustomItems', () => {
    it('should call the facade loadCustomItems method', () => {
      const api = TestBed.inject(CustomItemsTakeoffApiService);
      api.loadCustomItems();
      expect(customItemsTakeoffFacade.loadCustomItems).toHaveBeenCalled();
    });
  });
});
