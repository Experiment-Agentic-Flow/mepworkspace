import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { CostLibraryService } from './costlibrary.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

describe(CostLibraryService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule],
    providers: [{ provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
  }));

  it('should be created', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    expect(service).toBeTruthy();
  });
});
