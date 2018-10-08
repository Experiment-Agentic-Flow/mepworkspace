import { TestBed, inject } from '@angular/core/testing';

import { TicksheetService } from './ticksheet.service';

describe('TicksheetService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TicksheetService]
    });
  });

  it('should be created', inject([TicksheetService], (service: TicksheetService) => {
    expect(service).toBeTruthy();
  }));
});
