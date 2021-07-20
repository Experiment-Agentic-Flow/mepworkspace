import { TestBed } from '@angular/core/testing';
import { ItemManagerDataAccessStateService } from './item-manager-data-access-state.service';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

describe('ItemManagerDataAccessStateService', () => {
  const luckinsServiceStub = {
    getItemDetails(itemId){}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ItemManagerDataAccessStateService,
        { provide: LuckinsSearchService, useFactory: () => luckinsServiceStub }
      
      ],
    });
  });

  describe('getLuckinsItemDetails', () => {
    it(`should call getItemDetails on the luckins search service`, () => {
      const subject = TestBed.inject(ItemManagerDataAccessStateService);
      const luckinsStub = TestBed.inject(LuckinsSearchService);
      const luckinsSpy = spyOn(luckinsStub, 'getItemDetails');

      subject.getLuckinsItemDetails("test");
      
      expect(luckinsSpy).toHaveBeenCalledWith("test");
    });
  }); 
});  
