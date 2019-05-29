import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { CostLibraryItemService } from './costlibraryitem.service';

xdescribe(CostLibraryItemService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule]
  }));

  it('should be created', () => {
    const service: CostLibraryItemService = TestBed.get(CostLibraryItemService);
    expect(service).toBeTruthy();
  });
});
