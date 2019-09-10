import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { CostLibraryItemService } from './costlibraryitem.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

xdescribe(CostLibraryItemService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule],
    providers: [{ provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
  }));

  it('should be created', () => {
    const service: CostLibraryItemService = TestBed.get(CostLibraryItemService);
    expect(service).toBeTruthy();
  });
});
