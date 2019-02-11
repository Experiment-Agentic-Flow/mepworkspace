import { TestBed, inject } from '@angular/core/testing';

import { ItemService } from './item.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ItemService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [ItemService, {provide: PersistConfigService, useValue: {}}]
    });
  });

//   it('should be created', inject([ItemService], (service: ItemService) => {
//     expect(service).toBeTruthy();
//   }));
});
