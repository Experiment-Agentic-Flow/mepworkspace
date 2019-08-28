import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { WbsService } from './wbs.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

describe(WbsService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule],
    providers: [{ provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
  }));

  it('should be created', () => {
    const service: WbsService = TestBed.get(WbsService);
    expect(service).toBeTruthy();
  });
});
