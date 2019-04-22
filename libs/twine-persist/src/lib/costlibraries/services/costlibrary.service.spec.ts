import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { CostlibraryService } from './costlibrary.service';

describe(CostlibraryService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule]
  }));

  it('should be created', () => {
    const service: CostlibraryService = TestBed.get(CostlibraryService);
    expect(service).toBeTruthy();
  });
});
