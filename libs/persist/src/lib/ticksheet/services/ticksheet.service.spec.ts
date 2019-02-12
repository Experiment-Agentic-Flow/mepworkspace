import { TestBed, inject } from '@angular/core/testing';

import { TicksheetService } from './ticksheet.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('TicksheetService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TicksheetService, {provide: PersistConfigService, useValue: {}}]
    });
  });

//   it('should be created', inject([TicksheetService], (service: TicksheetService) => {
//     expect(service).toBeTruthy();
//   }));
 });
