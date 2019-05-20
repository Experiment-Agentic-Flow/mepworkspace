import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { CostLibraryService } from './costlibrary.service';

describe(CostLibraryService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule]
  }));

  it('should be created', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    expect(service).toBeTruthy();
  });
});
